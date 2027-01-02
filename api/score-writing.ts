// Vercel Function: rubric score for one written answer (B2 Schrijven).
//
// Same cost rules as api/score.ts (CLAUDE.md, 2026-12-19): the access code is checked before
// anything else; the task data lives on the server, so a request only names a task id and carries
// the answer; every Claude call has a fixed max_tokens and the SDK's automatic retries are off.
// An empty answer scores 0 without a call (the exam's rule: an unanswered task gets 0).
// Logs carry the code holder's name, the task, the model and the token counts, never the answer.
//
// The answer goes to Claude exactly as typed: spelling, capitals, punctuation and paragraphs are
// what spelling and tekstverzorging judge (docs/schrijven-rubric.md §10).
import Anthropic from '@anthropic-ai/sdk';
import { codeHolder, fail, isAdmin, readText, reply } from './_lib/access.js';
import { SCHRIJF_TASKS, type ServerSchrijfTask } from './_lib/schrijfTasks.js';
import {
  ADEQ_CAP,
  SCHRIJF_CRITERIA,
  SCHRIJF_RUBRIC_VERSION,
  SCHRIJF_SYSTEM_PROMPT,
  kindOf,
  schrijfLanguageNote,
  schrijfOutputSchema,
  schrijfUserMessage,
  type SchrijfCriterion,
} from './_lib/schrijfRubric.js';
import { wrongLanguage } from './_lib/schrijfLang.js';

/** Price per million tokens in USD, for the cost shown to the admin (approximate). Same as score.ts. */
const MODELS = {
  opus: { id: 'claude-opus-5-5', fallbacks: true, price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 } },
  sonnet: { id: 'claude-sonnet-5-5', fallbacks: true, price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 } },
  haiku: { id: 'claude-haiku-5-5', fallbacks: false, price: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 } },
} as const;
type ModelKey = keyof typeof MODELS;

/** Haiku for everyone; Opus and Sonnet only for the holders in EVAL_PREMIUM_HOLDERS (see score.ts). */
const DEFAULT_MODEL: ModelKey = 'haiku';
const mayUse = (model: ModelKey, holder: string) => model === DEFAULT_MODEL || isAdmin(holder);

const MAX_TOKENS = 8000; // thinking + answer; worst case on Opus ≈ $0.16 per call
const MAX_BODY = 32_000;
/** Longest answer accepted: sentence tasks need a line or two, texts may be longer than asked. */
const MAX_CHARS = { zin: 1500, kort: 6000, middel: 8000 } as const;

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
/** Claude quotes the sentence tasks with the inline <answer> tag at times; the learner must not see it. */
const untag = (s: string) => s.replace(/<\/?answer[^>]*>/g, '').trim();
const short = (s: string) => (s.length > 80 ? `${s.slice(0, 77)}…` : s);

/**
 * Words a main clause cannot have straight after a sentence-opening adverb ("Daarom", "Toch"):
 * a subject pronoun, "er" or an article means the subject came first, so the inversion is missing.
 * A finite verb never has these forms ("zijn" is left out on purpose).
 */
const SUBJECT_FIRST = new Set(['ik', 'jij', 'je', 'u', 'hij', 'zij', 'ze', 'het', 'we', 'wij', 'jullie', 'men', 'er', 'de', 'een']);
const firstWord = (s: string) => (s.trim().replace(/^[^\p{L}]+/u, '').split(/[^\p{L}']+/u)[0] ?? '').toLowerCase();
const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;

// ── Request ──────────────────────────────────────────────────────────────────

interface WriteRequest {
  taskId: string;
  model: ModelKey;
  lang: 'tr' | 'en';
  text: string;
  /** A case from the admin test set: only marked in the log. */
  test: boolean;
}

function parseRequest(raw: string): WriteRequest | string {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return 'not JSON';
  }
  if (!body || typeof body !== 'object') return 'not an object';
  const { taskId, model, lang, text, test } = body;
  // hasOwn, not `in`: "toString" is `in` every object.
  if (typeof taskId !== 'string' || !Object.hasOwn(SCHRIJF_TASKS, taskId)) return 'unknown task';
  if (typeof model !== 'string' || !Object.hasOwn(MODELS, model)) return 'unknown model';
  if (lang !== 'tr' && lang !== 'en') return 'unknown language';
  if (typeof text !== 'string') return 'text missing';
  if (text.length > MAX_CHARS[kindOf(SCHRIJF_TASKS[taskId])]) return 'text too long';
  return { taskId, model: model as ModelKey, lang, text, test: test === true };
}

// ── Claude ───────────────────────────────────────────────────────────────────

type Done = 'yes' | 'partly' | 'no';
type ErrorKind = 'grammatica' | 'spelling' | 'woordgebruik' | 'interpunctie' | 'genus';

type VerbPlace = 'first' | 'second' | 'closing-group' | 'elsewhere' | 'none';
const PLACES: VerbPlace[] = ['first', 'second', 'closing-group', 'elsewhere', 'none'];

/** One clause of a sentence task, as Claude reads it: the evidence for the verb rules. */
interface Clause {
  text: string;
  subordinate: boolean;
  subject: string;
  finiteVerb: string;
  verbPlace: VerbPlace;
  agrees: boolean;
  tenseFits: boolean;
}

interface ClaudeAnswer {
  parts: { part: string; done: Done; note: string }[];
  /** Sentence tasks only. */
  context?: { after: string; found: boolean; note: string };
  /** Sentence tasks only. */
  clauses?: Clause[];
  construction: { asked: 'bijzin' | 'inversie' | 'te-infinitief' | 'none'; used: boolean; note: string };
  misread: boolean;
  copied: string[];
  errors: { fragment: string; correction: string; kind: ErrorKind }[];
  criteria: Partial<Record<SchrijfCriterion, { score: number; reason: string }>>;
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

const DONE: Done[] = ['yes', 'partly', 'no'];

function validAnswer(a: unknown, task: ServerSchrijfTask): a is ClaudeAnswer {
  const x = a as ClaudeAnswer;
  if (!x || typeof x.feedback !== 'string' || typeof x.misread !== 'boolean') return false;
  if (!Array.isArray(x.parts) || !Array.isArray(x.errors) || !Array.isArray(x.copied) || !x.criteria || !x.construction) return false;
  if (!x.parts.every((p) => p && DONE.includes(p.done))) return false;
  if (x.context !== undefined && (!x.context || typeof x.context.after !== 'string' || typeof x.context.found !== 'boolean' || typeof x.context.note !== 'string')) return false;
  if (x.clauses !== undefined) {
    if (!Array.isArray(x.clauses)) return false;
    const ok = (c: Clause) =>
      c && typeof c.text === 'string' && typeof c.subordinate === 'boolean' && typeof c.subject === 'string' &&
      typeof c.finiteVerb === 'string' && PLACES.includes(c.verbPlace) && typeof c.agrees === 'boolean' &&
      typeof c.tenseFits === 'boolean';
    if (!x.clauses.every(ok)) return false;
  }
  return SCHRIJF_CRITERIA[kindOf(task)].every(({ key, max }) => {
    const c = x.criteria[key];
    return c && Number.isInteger(c.score) && c.score >= 0 && c.score <= max && typeof c.reason === 'string';
  });
}

async function askClaude(task: ServerSchrijfTask, req: WriteRequest, apiKey: string) {
  const model = MODELS[req.model];
  const kind = kindOf(task);
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: 240_000 });
  const stream = client.beta.messages.stream({
    model: model.id,
    max_tokens: MAX_TOKENS,
    // Refusal fallback: if a safety classifier declines, the API re-runs the request on its
    // recommended model in the same call. Not offered for Haiku.
    ...(model.fallbacks ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
    system: [
      { type: 'text', text: SCHRIJF_SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
      { type: 'text', text: schrijfLanguageNote(req.lang) },
    ],
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: schrijfOutputSchema(kind, req.lang) } },
    messages: [{ role: 'user', content: schrijfUserMessage(task, req.text, countWords(req.text), req.lang) }],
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

// ── The official model's fixed rules, applied to Claude's own evidence ──────────

interface Criterion {
  key: SchrijfCriterion;
  score: number;
  max: number;
  reason: string;
}

/**
 * Applies the rules of the common model that follow from Claude's own findings, so a score
 * cannot contradict its evidence (docs/schrijven-rubric.md §2–§5):
 * - adequaatheid 0 → every other criterion 0;
 * - a sentence task without the construction it asks for → grammatica 0; an inversion task whose
 *   answer starts with a subject pronoun or an article (no inversion, whatever Claude wrote) → 0;
 * - a sentence task whose answer, by Claude's own evidence, does not do (a piece of) the function
 *   asked and leaves a pointing word after it without its referent → adequaatheid 0 (§3: a
 *   creative answer that fits keeps 1);
 * - a sentence task with a verb error in Claude's own clause check (finite verb not in the
 *   closing group of a subordinate clause, an ending that does not fit the subject, a tense that
 *   does not fit) → grammatica 0 (§3: word order always right, one grammar error gives 0; §9 4b);
 * - a text task with a part missing or only partly done → adequaatheid at most 2 (task 8) / 3 (9, 10);
 * - a text task read differently from what was meant → adequaatheid at most 2 / 4.
 * Each change is named in `adjusted` and in the criterion's reason.
 */
function applyRules(task: ServerSchrijfTask, a: ClaudeAnswer, text: string, tr: boolean): { criteria: Criterion[]; adjusted: string[] } {
  const kind = kindOf(task);
  const adjusted: string[] = [];
  const criteria: Criterion[] = SCHRIJF_CRITERIA[kind].map(({ key, max }) => ({
    key, max, score: a.criteria[key]!.score, reason: a.criteria[key]!.reason,
  }));
  const get = (k: SchrijfCriterion) => criteria.find((c) => c.key === k)!;
  const lower = (c: Criterion, to: number, rule: string, note: string) => {
    if (c.score <= to) return;
    c.score = to;
    c.reason = `${c.reason} ${note}`.trim();
    adjusted.push(rule);
  };

  const adeq = get('adequaatheid');
  if (kind === 'zin') {
    const asked = task.scoring.constructie;
    if (asked && !a.construction.used) {
      lower(get('grammatica'), 0, 'construction-missing',
        tr ? `(İstenen yapı (${asked}) yok: dilbilgisi 0.)` : `(The construction asked (${asked}) is missing: grammar 0.)`);
    }
    // Official model: 1 = the function is performed; an answer that does something else but fits
    // the situation also gets 1. So 0 needs both: the function (or a piece of it) is not there,
    // and a word after the answer points to something the answer does not give (Claude's own
    // evidence; talimat 2027-01-02.3).
    if (a.context && !a.context.found && a.parts.some((p) => p.done === 'no')) {
      const after = short(untag(a.context.after));
      lower(adeq, 0, 'no-function',
        tr ? `(Cevap istenen işi yapmıyor ve sonraki metindeki "${after}" cevapta bir şeye bağlanmıyor: 0.)`
          : `(The answer does not do what was asked, and "${after}" after it points to nothing in it: 0.)`);
    }
    const gram = get('grammatica');
    // The gap follows straight after the adverb that asks for the inversion, so the answer must
    // start with the finite verb. A check that needs no judgement: Haiku once wrote the clause
    // "Daarna we gaan …" down as "Daarna gaan we …" and missed it (talimat 2027-01-02.2).
    const w = firstWord(text);
    if (asked === 'inversie' && /\p{L}$/u.test((task.before ?? '').trim()) && SUBJECT_FIRST.has(w)) {
      lower(gram, 0, 'inversion-missing',
        tr ? `(Bu kelimeden sonra önce çekimli fiil gelir, cevap "${w}" ile başlıyor: devrik cümle yok, dilbilgisi 0.)`
          : `(After this word the finite verb comes first; the answer starts with "${w}": no inversion, grammar 0.)`);
    }
    for (const c of a.clauses ?? []) {
      if (!c.finiteVerb.trim()) continue;
      const clause = short(untag(c.text));
      if (c.subordinate && c.verbPlace !== 'closing-group') {
        lower(gram, 0, 'word-order',
          tr ? `(Yan cümlede çekimli fiil sondaki fiil grubunda değil: "${clause}": dilbilgisi 0.)`
            : `(In the subordinate clause the finite verb is not in the closing verb group: "${clause}": grammar 0.)`);
      }
      // "ik" never takes a form in -dt ("ik wordt", "ik vindt"): a check that needs no judgement.
      if (!c.agrees || (/^ik$/i.test(c.subject.trim()) && /dt$/i.test(c.finiteVerb.trim()))) {
        lower(gram, 0, 'verb-form',
          tr ? `(Fiilin sonu öznesine uymuyor: "${clause}": dilbilgisi 0.)` : `(The verb ending does not fit its subject: "${clause}": grammar 0.)`);
      }
      if (!c.tenseFits) {
        lower(gram, 0, 'tense',
          tr ? `(Fiilin zamanı cümlenin söylediği zamana uymuyor: "${clause}": dilbilgisi 0.)`
            : `(The tense does not fit the time the sentence names: "${clause}": grammar 0.)`);
      }
    }
  } else {
    const cap = ADEQ_CAP[kind];
    if (a.parts.some((p) => p.done !== 'yes')) {
      lower(adeq, cap.partial, 'partial',
        tr ? `(Görevin bir kısmı eksik: en çok ${cap.partial}.)` : `(Part of the task is missing: at most ${cap.partial}.)`);
    }
    if (a.misread) {
      lower(adeq, cap.misread, 'misread',
        tr ? `(Görev farklı yorumlanmış: en çok ${cap.misread}.)` : `(The task was read differently: at most ${cap.misread}.)`);
    }
  }
  if (adeq.score === 0) {
    for (const c of criteria) {
      if (c.key !== 'adequaatheid') lower(c, 0, 'not-an-answer', tr ? '(Görevin cevabı olarak tanınmıyor: 0.)' : '(Not recognisable as an answer: 0.)');
    }
  }
  return { criteria, adjusted: [...new Set(adjusted)] };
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

  const task = SCHRIJF_TASKS[req.taskId];
  const kind = kindOf(task);
  const tr = req.lang === 'tr';
  const words = countWords(req.text);
  const base = {
    taskId: req.taskId,
    kind,
    model: req.model,
    lang: req.lang,
    words,
    scoringApproved: task.scoringApproved,
    rubricVersion: SCHRIJF_RUBRIC_VERSION,
    createdAt: Date.now(),
  };
  const log = (outcome: string, extra: Record<string, unknown> = {}) =>
    console.log(
      JSON.stringify({
        fn: 'score-writing', holder, taskId: req.taskId, model: req.model, rubric: SCHRIJF_RUBRIC_VERSION,
        words, ms: Date.now() - started, outcome, ...(req.test ? { test: true } : {}), ...extra,
      }),
    );

  // 3. Empty answer: 0, no Claude call.
  if (!req.text.trim()) {
    const reason = tr ? 'Cevap yok: 0 puan.' : 'No answer: 0 points.';
    const criteria = SCHRIJF_CRITERIA[kind].map(({ key, max }) => ({ key, score: 0, max, reason }));
    log('empty');
    return reply(200, {
      ...base, empty: true, criteria, total: 0, max: criteria.reduce((s, c) => s + c.max, 0),
      parts: [], construction: null, misread: false, copied: [], errors: [], adjusted: [],
      feedback: reason, servedBy: null, usage: null,
    });
  }

  // 4. Claude.
  try {
    const { answer, usage, servedBy } = await askClaude(task, req, apiKey);
    const { criteria, adjusted } = applyRules(task, answer, req.text, tr);
    const langWrong = wrongLanguage(answer.feedback, criteria.map((c) => c.reason), req.lang);
    log('ok', { ...usage, ...(adjusted.length ? { adjusted } : {}), ...(langWrong ? { wrongLanguage: true } : {}) });
    return reply(200, {
      ...base,
      empty: false,
      criteria,
      total: criteria.reduce((s, c) => s + c.score, 0),
      max: criteria.reduce((s, c) => s + c.max, 0),
      parts: answer.parts.map((p) => ({ ...p, note: untag(p.note) })),
      construction: answer.construction,
      ...(kind === 'zin' ? {
        clauses: (answer.clauses ?? []).map((c) => ({ ...c, text: untag(c.text) })),
        ...(answer.context ? { context: { after: untag(answer.context.after), found: answer.context.found, note: untag(answer.context.note) } } : {}),
      } : {}),
      misread: answer.misread,
      copied: answer.copied.slice(0, 5).map(untag),
      errors: answer.errors.slice(0, 10).map((e) => ({ ...e, fragment: untag(e.fragment), correction: untag(e.correction) })),
      adjusted,
      feedback: answer.feedback,
      wrongLanguage: langWrong,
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
