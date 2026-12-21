// Vercel Function: rubric score for one transcribed recording (FAZ 0c, step 2).
//
// Cost rules (CLAUDE.md, 2026-12-19): the access code is checked before anything else; the
// task data lives on the server, so a request only names a task id; every Claude call has a
// fixed max_tokens and the SDK's automatic retries are off. Logs carry the code holder's
// name, the task, the model and the token counts, never the transcript.
//
// Claude scores the content and language criteria. uitspraak and tempo come from the audio:
// Azure's pronunciation score and the word timestamps, through provisional thresholds that
// the calibration will set.
import Anthropic from '@anthropic-ai/sdk';
import { codeHolder, fail, isAdmin, readText, reply } from './_lib/access.js';
import { TASKS, type ServerTask } from './_lib/tasks.js';
import {
  CLAUDE_CRITERIA,
  RUBRIC_VERSION,
  SYSTEM_PROMPT,
  outputSchema,
  userMessage,
  type ClaudeCriterion,
  type Timing,
} from './_lib/rubric.js';

/** Price per million tokens in USD, for the cost shown to the user (approximate). */
const MODELS = {
  opus: { id: 'claude-opus-5-5', fallbacks: true, price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 } },
  sonnet: { id: 'claude-sonnet-5-5', fallbacks: true, price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 } },
  haiku: { id: 'claude-haiku-5-5', fallbacks: false, price: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 } },
} as const;
type ModelKey = keyof typeof MODELS;

/**
 * Haiku is the default (2026-12-19: in the first tests its scores matched Opus and Sonnet at
 * a tenth of the cost or less). Opus and Sonnet only for the holders named in
 * EVAL_PREMIUM_HOLDERS ("gokhan,ayse"); unset = nobody, so a shared code cannot run them.
 */
const DEFAULT_MODEL: ModelKey = 'haiku';

function mayUse(model: ModelKey, holder: string): boolean {
  return model === DEFAULT_MODEL || isAdmin(holder);
}

const MAX_TOKENS = 8000; // thinking + answer; worst case on Opus ≈ $0.16 per call
const MAX_BODY = 64_000;
const MAX_TEXT = 6000;
const MAX_WORDS = 1200;
const MIN_WORDS = 3; // fewer: precondition 0 without calling Claude
const UNSURE_ACC = 40; // Azure word accuracy below this: listed to Claude as a possible recognition error
const MAX_UNSURE = 30;
const PAUSE_SEC = 0.6; // a longer gap between two words is shown to Claude as "…"

// Provisional thresholds, to be set by calibration (CLAUDE.md, FAZ 0c).
const UITSPRAAK_BANDS: [minPronScore: number, points: number][] = [[80, 3], [70, 2], [60, 1]];
const TEMPO_MIN_WPM = 60;
const FULL_TIME_MARGIN_SEC = 3;

/**
 * What Claude reads: the recognised words without the punctuation and capitals Azure adds, with
 * "…" for a pause. Azure ends a sentence at a pause ("en er is ook. Een groot raam"), and the
 * model then took the two halves for broken sentences; a listener hears no full stops either.
 * The words are Azure's lexical form, so numbers are words ("vier stoelen", not "4 stoelen").
 * Falls back to the display text when a word is missing (an older app).
 */
function spokenText(words: ScoreRequest['words'], displayText: string): string {
  if (words.length === 0 || words.some((w) => !w.w)) return displayText;
  const sorted = [...words].sort((a, b) => a.start - b.start);
  return sorted
    .map((w, i) => (i > 0 && w.start - sorted[i - 1].end > PAUSE_SEC ? `… ${w.w}` : w.w))
    .join(' ');
}

// ── Request ──────────────────────────────────────────────────────────────────

interface ScoreRequest {
  taskId: string;
  model: ModelKey;
  lang: 'tr' | 'en';
  text: string;
  words: { start: number; end: number; w?: string }[];
  unsureWords: string[];
  pronunciation: number | null;
  /** A case from the admin test set (fixed text, no recording): only marked in the log. */
  test: boolean;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function parseRequest(raw: string): ScoreRequest | string {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return 'not JSON';
  }
  if (!body || typeof body !== 'object') return 'not an object';
  const { taskId, model, lang, text, words, pronunciation, test } = body;
  // hasOwn, not `in`: "toString" is `in` every object.
  if (typeof taskId !== 'string' || !Object.hasOwn(TASKS, taskId)) return 'unknown task';
  if (typeof model !== 'string' || !Object.hasOwn(MODELS, model)) return 'unknown model';
  if (lang !== 'tr' && lang !== 'en') return 'unknown language';
  if (typeof text !== 'string' || text.length > MAX_TEXT) return 'text missing or too long';
  if (!Array.isArray(words) || words.length > MAX_WORDS) return 'words missing or too many';
  const cleanWords: ScoreRequest['words'] = [];
  const unsureWords: string[] = [];
  for (const w of words as unknown[]) {
    const ww = w as { start?: unknown; end?: unknown; w?: unknown; acc?: unknown };
    if (!w || !isNum(ww.start) || !isNum(ww.end)) return 'bad word timing';
    cleanWords.push({ start: ww.start, end: ww.end, w: typeof ww.w === 'string' && ww.w.length <= 40 ? ww.w : undefined });
    // Optional: the word and Azure's accuracy, for the list of possible recognition errors.
    if (typeof ww.w === 'string' && ww.w.length <= 40 && isNum(ww.acc) && ww.acc < UNSURE_ACC && unsureWords.length < MAX_UNSURE) {
      unsureWords.push(ww.w);
    }
  }
  if (pronunciation !== null && !isNum(pronunciation)) return 'bad pronunciation score';
  return { taskId, model: model as ModelKey, lang, text, words: cleanWords, unsureWords, pronunciation, test: test === true };
}

// ── Measures from the audio ──────────────────────────────────────────────────

const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;

function timingOf(words: ScoreRequest['words'], speakSeconds: number): Timing {
  if (words.length === 0) return { speakSeconds, lastWordEnd: 0, usedFullTime: false, wordCount: 0, wordsPerMinute: 0 };
  const first = Math.min(...words.map((w) => w.start));
  const last = Math.max(...words.map((w) => w.end));
  const span = last - first;
  return {
    speakSeconds,
    lastWordEnd: round(last),
    usedFullTime: last >= speakSeconds - FULL_TIME_MARGIN_SEC,
    wordCount: words.length,
    wordsPerMinute: span > 0 ? Math.round((words.length / span) * 60) : 0,
  };
}

interface Criterion {
  key: ClaudeCriterion | 'uitspraak' | 'tempo';
  score: number | null; // null = not assessed
  max: number;
  reason: string;
  source: 'claude' | 'azure' | 'timing';
  provisional?: boolean;
}

function audioCriteria(pron: number | null, timing: Timing, lang: 'tr' | 'en'): Criterion[] {
  const tr = lang === 'tr';
  const uitspraak: Criterion =
    pron === null
      ? { key: 'uitspraak', score: null, max: 3, source: 'azure', reason: tr ? 'Telaffuz puanı yok; değerlendirilmedi.' : 'No pronunciation score; not assessed.' }
      : {
          key: 'uitspraak',
          score: UITSPRAAK_BANDS.find(([min]) => pron >= min)?.[1] ?? 0,
          max: 3,
          source: 'azure',
          provisional: true,
          reason: tr
            ? `Azure telaffuz puanı ${Math.round(pron)}/100 (geçici eşikler: 80+ → 3, 70+ → 2, 60+ → 1).`
            : `Azure pronunciation score ${Math.round(pron)}/100 (provisional thresholds: 80+ → 3, 70+ → 2, 60+ → 1).`,
        };
  const tempo: Criterion = {
    key: 'tempo',
    score: timing.wordsPerMinute >= TEMPO_MIN_WPM ? 1 : 0,
    max: 1,
    source: 'timing',
    provisional: true,
    reason: tr
      ? `Dakikada ${timing.wordsPerMinute} kelime (geçici eşik: ${TEMPO_MIN_WPM} ve üstü yeterli).`
      : `${timing.wordsPerMinute} words per minute (provisional threshold: ${TEMPO_MIN_WPM} or more is enough).`,
  };
  return [uitspraak, tempo];
}

// ── Claude ───────────────────────────────────────────────────────────────────

interface ClaudeAnswer {
  precondition: 0 | 1;
  elements: { element: string; present: boolean; note: string }[];
  errors: { fragment: string; correction: string; category: '1' | '2' | 'woordkeus' }[];
  sentences: 'meer dan 2' | 'hooguit 2';
  criteria: Record<ClaudeCriterion, { score: number; reason: string }>;
  feedback: string;
}

class ScoreFailure extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    detail?: string,
  ) {
    super(detail ?? code);
  }
}

function failureOf(e: unknown): ScoreFailure {
  if (e instanceof ScoreFailure) return e;
  const detail = e instanceof Error ? e.message : String(e);
  if (e instanceof Anthropic.AuthenticationError) return new ScoreFailure('llm-auth', 503, detail);
  if (e instanceof Anthropic.PermissionDeniedError) return new ScoreFailure('llm-auth', 503, detail);
  if (e instanceof Anthropic.RateLimitError) return new ScoreFailure('busy', 429, detail);
  if (e instanceof Anthropic.APIConnectionTimeoutError) return new ScoreFailure('timeout', 504, detail);
  if (e instanceof Anthropic.APIError && e.status === 529) return new ScoreFailure('busy', 503, detail);
  if (e instanceof Anthropic.APIError) return new ScoreFailure('llm-error', 502, detail); // e.g. credit used up
  return new ScoreFailure('llm-error', 502, detail);
}

function validAnswer(a: unknown, task: ServerTask): a is ClaudeAnswer {
  const x = a as ClaudeAnswer;
  if (!x || (x.precondition !== 0 && x.precondition !== 1) || typeof x.feedback !== 'string') return false;
  if (!Array.isArray(x.elements) || !Array.isArray(x.errors) || !x.criteria) return false;
  return CLAUDE_CRITERIA[task.deel].every(({ key, max }) => {
    const c = x.criteria[key];
    return c && Number.isInteger(c.score) && c.score >= 0 && c.score <= max && typeof c.reason === 'string';
  });
}

async function askClaude(task: ServerTask, req: ScoreRequest, timing: Timing, apiKey: string) {
  const model = MODELS[req.model];
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: 240_000 });
  const stream = client.beta.messages.stream({
    model: model.id,
    max_tokens: MAX_TOKENS,
    // Refusal fallback: if a safety classifier declines, the API re-runs the request on its
    // recommended model in the same call. Not offered for Haiku.
    ...(model.fallbacks ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: outputSchema(task.deel, req.lang) } },
    messages: [{ role: 'user', content: userMessage(task, timing, spokenText(req.words, req.text), req.lang, req.unsureWords) }],
  });
  const msg = await stream.finalMessage();

  const u = msg.usage;
  const usage = {
    inputTokens: u.input_tokens,
    outputTokens: u.output_tokens,
    cacheReadTokens: u.cache_read_input_tokens ?? 0,
    cacheWriteTokens: u.cache_creation_input_tokens ?? 0,
    costUsd: 0,
  };
  usage.costUsd = round(
    (usage.inputTokens * model.price.input +
      usage.outputTokens * model.price.output +
      usage.cacheReadTokens * model.price.cacheRead +
      usage.cacheWriteTokens * model.price.cacheWrite) /
      1_000_000,
    4,
  );

  if (msg.stop_reason === 'refusal') throw Object.assign(new ScoreFailure('refused', 502), { usage });
  if (msg.stop_reason === 'max_tokens') throw Object.assign(new ScoreFailure('output-cut', 502), { usage });
  const texts = msg.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text');
  let answer: unknown;
  try {
    answer = JSON.parse(texts[texts.length - 1]?.text ?? '');
  } catch {
    throw Object.assign(new ScoreFailure('bad-output', 502), { usage });
  }
  if (!validAnswer(answer, task)) throw Object.assign(new ScoreFailure('bad-output', 502), { usage });
  return { answer, usage, servedBy: msg.model };
}

// ── Handler ──────────────────────────────────────────────────────────────────

export async function POST(request: Request): Promise<Response> {
  const started = Date.now();

  // 1. Access code, before reading the body or calling anything.
  const holder = codeHolder(request);
  if (holder === undefined) return fail(503, 'not-configured');
  if (holder === null) return fail(401, 'bad-code');
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail(503, 'not-configured');

  // 2. Size and shape.
  if (Number(request.headers.get('content-length') ?? '0') > MAX_BODY) return fail(413, 'too-large');
  const raw = await readText(request, MAX_BODY);
  if (raw === null) return fail(413, 'too-large');
  const req = parseRequest(raw);
  if (typeof req === 'string') return fail(400, 'bad-request', req);
  if (!mayUse(req.model, holder)) return fail(403, 'model-not-allowed');

  const task = TASKS[req.taskId];
  const timing = timingOf(req.words, task.speakSeconds);
  const tr = req.lang === 'tr';
  const base = {
    taskId: req.taskId,
    deel: task.deel,
    template: task.scoring.template,
    model: req.model,
    lang: req.lang,
    timing,
    scoringApproved: task.scoringApproved,
    rubricVersion: RUBRIC_VERSION,
    unsureWords: req.unsureWords,
    createdAt: Date.now(),
  };
  const log = (outcome: string, extra: Record<string, unknown> = {}) =>
    console.log(
      JSON.stringify({
        fn: 'score', holder, taskId: req.taskId, model: req.model, rubric: RUBRIC_VERSION,
        ms: Date.now() - started, outcome, ...(req.test ? { test: true } : {}), ...extra,
      }),
    );

  // 3. Hardly any speech: precondition 0, no Claude call.
  const audio = task.deel === 'Deel 1' ? [] : audioCriteria(req.pronunciation, timing, req.lang);
  if (timing.wordCount < MIN_WORDS || !req.text.trim()) {
    const reason = tr ? 'Neredeyse hiç konuşma yok: ön koşul 0.' : 'Hardly any speech: precondition 0.';
    const criteria: Criterion[] = [
      ...CLAUDE_CRITERIA[task.deel].map(({ key, max }) => ({ key, score: 0, max, reason, source: 'claude' as const })),
      ...audio.map((c) => ({ ...c, score: c.score === null ? null : 0, reason })),
    ];
    log('no-speech');
    return reply(200, {
      ...base,
      precondition: 0,
      criteria,
      total: 0,
      max: criteria.reduce((s, c) => s + (c.score === null ? 0 : c.max), 0),
      elements: [],
      errors: [],
      sentences: null,
      feedback: reason,
      servedBy: null,
      usage: null,
    });
  }

  // 4. Claude.
  try {
    const { answer, usage, servedBy } = await askClaude(task, req, timing, apiKey);
    const passed = answer.precondition === 1;
    const criteria: Criterion[] = [
      ...CLAUDE_CRITERIA[task.deel].map(({ key, max }) => ({
        key,
        score: passed ? answer.criteria[key].score : 0,
        max,
        reason: answer.criteria[key].reason,
        source: 'claude' as const,
      })),
      ...audio.map((c) => (passed || c.score === null ? c : { ...c, score: 0 })),
    ];
    const counted = criteria.filter((c) => c.score !== null);
    log('ok', usage);
    return reply(200, {
      ...base,
      precondition: answer.precondition,
      criteria,
      total: counted.reduce((s, c) => s + (c.score ?? 0), 0),
      max: counted.reduce((s, c) => s + c.max, 0),
      elements: answer.elements,
      errors: answer.errors.slice(0, 8),
      sentences: answer.sentences,
      feedback: answer.feedback,
      servedBy,
      usage,
    });
  } catch (e) {
    const f = failureOf(e);
    const usage = (e as { usage?: unknown }).usage;
    const detail = f.message.split(apiKey).join('***').slice(0, 300);
    log(`${f.code}: ${detail}`, usage ? { usage } : {});
    return fail(f.status, f.code, detail);
  }
}
