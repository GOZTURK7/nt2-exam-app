// Scoring the writing exam (B2 Schrijven): one call per written task to /api/score-writing,
// all of a handed-in attempt with one tap (user decision 2026-12-28). Same cost rules as the
// speaking evaluation: the same answer is scored once per model and instruction version, a run
// in progress is not started twice, no automatic retry, at most 4 calls at a time, a fatal error
// (code, key, credit) stops the run. Empty answers score 0 without a call.
import { SCHRIJF_RUBRIC_VERSION } from '../../api/_lib/schrijfRubricVersion';
import { schrijfVaardigheidsTable } from '../data/b2-schrijven-scoring';
import { CRITERION_ORDER, SCHRIJF_CRITERIA, kindOfType, type SchrijfCriterionKey } from '../lib/schrijfCriteria';
import { useSchrijfEvalStore, type SchrijfExamResult, type SchrijfScore, type SchrijfTaskResult } from '../store/useSchrijfEvalStore';
import type { SchrijfAttempt } from '../store/useSchrijvenStore';
import type { SchrijfSet } from '../types';
import { DEFAULT_SCORE_MODEL, EvalError, post, type EvalErrorCode, type ScoreModel } from './evalService';

const FATAL: EvalErrorCode[] = ['no-code', 'bad-code', 'not-configured', 'llm-auth', 'llm-error', 'model-not-allowed'];
// 4, not 2 as in speaking: the wait after hand-in halves (user decision 2026-12-28). A call the
// API turns away as busy (per-minute limit) counts as a failed task and goes again on the next tap.
const MAX_PARALLEL = 4;

/** A short, stable hash of the answer (cyrb53), so the cache key does not hold the whole text. */
function hashText(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export const scoreKey = (taskId: string, model: ScoreModel, text: string) => `${taskId}|${model}|${hashText(text)}`;

export const isCurrentSchrijf = (s: SchrijfScore) => s.rubricVersion === SCHRIJF_RUBRIC_VERSION;

export const resultId = (setKey: string, attemptStartedAt: number) => `${setKey}|${attemptStartedAt}`;

/** Requests still running, so a second tap joins the first instead of sending again. */
const inFlight = new Map<string, Promise<SchrijfScore>>();

/** Scores one answer. Nothing is stored here; the exam run stores what it gets. */
export function scoreWriting(taskId: string, text: string, model: ScoreModel, lang: 'tr' | 'en', test = false): Promise<SchrijfScore> {
  const key = `${scoreKey(taskId, model, text)}|${lang}|${test}`;
  const running = inFlight.get(key);
  if (running) return running;
  const job = post<SchrijfScore>('/api/score-writing', JSON.stringify({ taskId, model, lang, text, test }), 'application/json')
    .finally(() => inFlight.delete(key));
  inFlight.set(key, job);
  return job;
}

export interface WakeLockLike { release(): Promise<void> }

/** Keeps the phone screen on during a run, where the browser allows it. */
export async function keepScreenOn(): Promise<WakeLockLike | null> {
  const wl = (navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<WakeLockLike> } }).wakeLock;
  return wl ? wl.request('screen').catch(() => null) : null;
}

/** What a run would do now for each task: reuse a stored score, count an empty answer, or send. */
function plan(set: SchrijfSet, answers: Record<string, string>, rescoreOutdated: boolean): SchrijfTaskResult[] {
  const { scores } = useSchrijfEvalStore.getState();
  return set.tasks.map((t) => {
    const text = answers[t.id] ?? '';
    if (!text.trim()) return { taskId: t.id, status: 'empty' };
    const cached = scores[scoreKey(t.id, DEFAULT_SCORE_MODEL, text)];
    if (cached && (isCurrentSchrijf(cached) || !rescoreOutdated)) return { taskId: t.id, status: 'scored', score: cached };
    return { taskId: t.id, status: 'not-evaluated' };
  });
}

/** Tasks a tap would still send: no score yet, an error last time, or (admin) an old score. */
export function writingTasksToDo(set: SchrijfSet, answers: Record<string, string>, rescoreOutdated = false): number {
  return plan(set, answers, rescoreOutdated).filter((t) => t.status === 'not-evaluated').length;
}

/**
 * Scores every written task of a handed-in attempt that has no score yet. Only the admin sends
 * answers scored under older instructions again (`rescoreOutdated`; user decision 2026-12-21 for
 * speaking, kept here). The result row is stored after every task, so a closed app loses nothing.
 */
export function startSchrijfEval(set: SchrijfSet, attempt: SchrijfAttempt, lang: 'tr' | 'en', rescoreOutdated = false): void {
  const store = useSchrijfEvalStore.getState();
  if (store.runs[set.key]?.running || !attempt.finishedAt) return;
  const id = resultId(set.key, attempt.startedAt);
  const answers = { ...attempt.answers };
  const tasks = plan(set, answers, rescoreOutdated);
  const todo = tasks.map((t, i) => (t.status === 'not-evaluated' ? i : -1)).filter((i) => i >= 0);
  const prev = store.results.find((r) => r.id === id);
  const now = Date.now();
  const save = () =>
    useSchrijfEvalStore.getState().putResult({
      id, setKey: set.key, attemptStartedAt: attempt.startedAt, handedInAt: attempt.finishedAt!,
      usedMs: attempt.usedMs, timeUp: !!attempt.timeUp, createdAt: prev?.createdAt ?? now, updatedAt: Date.now(),
      answers, tasks: [...tasks],
    });
  store.setRun(set.key, { running: true, planned: todo.length, finished: 0, error: null });
  save();

  (async () => {
    const lock = await keepScreenOn();
    const stop: { error: EvalErrorCode | null } = { error: null };
    const busy = new Set<Promise<void>>();
    let finished = 0;
    try {
      for (const i of todo) {
        while (busy.size >= MAX_PARALLEL) await Promise.race(busy);
        if (stop.error) break;
        const t = set.tasks[i];
        const text = answers[t.id];
        const job: Promise<void> = scoreWriting(t.id, text, DEFAULT_SCORE_MODEL, lang)
          .then((s) => {
            useSchrijfEvalStore.getState().putScore(scoreKey(t.id, DEFAULT_SCORE_MODEL, text), s);
            tasks[i] = { taskId: t.id, status: 'scored', score: s };
          })
          .catch((e: unknown) => {
            const code = e instanceof EvalError ? e.code : 'server';
            if (FATAL.includes(code)) stop.error ??= code;
            tasks[i] = { taskId: t.id, status: 'error', errorCode: code };
          })
          .finally(() => {
            busy.delete(job);
            finished++;
            save();
            useSchrijfEvalStore.getState().setRun(set.key, { finished });
          });
        busy.add(job);
      }
      await Promise.all(busy);
    } finally {
      lock?.release().catch(() => undefined);
      useSchrijfEvalStore.getState().setRun(set.key, { running: false, error: stop.error });
    }
  })();
}

// ── Task practice: one task at a time ────────────────────────────────────────

/** The run key of a practice task in useSchrijfEvalStore.runs (apart from the exam runs). */
export const practiceRunKey = (taskId: string) => `oefenen|${taskId}`;

/** The stored score of a practice answer (the shared cache: an exam answer with the same text counts too). */
export const practiceScore = (taskId: string, text: string): SchrijfScore | undefined =>
  useSchrijfEvalStore.getState().scores[scoreKey(taskId, DEFAULT_SCORE_MODEL, text)];

/**
 * Scores one handed-in practice answer with the default model, on a tap. The same cost rules as
 * the exam: an answer with a score is not sent again (only the admin sends an answer scored
 * under older instructions again), a call in progress is not started twice, no automatic retry.
 * The score is stored here, not in the screen, so leaving the screen loses nothing.
 */
export function scorePracticeTask(taskId: string, text: string, lang: 'tr' | 'en', rescoreOutdated = false): void {
  const store = useSchrijfEvalStore.getState();
  const runKey = practiceRunKey(taskId);
  if (store.runs[runKey]?.running || !text.trim()) return;
  const key = scoreKey(taskId, DEFAULT_SCORE_MODEL, text);
  const cached = store.scores[key];
  if (cached && (isCurrentSchrijf(cached) || !rescoreOutdated)) return;
  store.setRun(runKey, { running: true, planned: 1, finished: 0, error: null });
  scoreWriting(taskId, text, DEFAULT_SCORE_MODEL, lang)
    .then((s) => {
      useSchrijfEvalStore.getState().putScore(key, s);
      useSchrijfEvalStore.getState().setRun(runKey, { running: false, finished: 1, error: null });
    })
    .catch((e: unknown) => {
      const code = e instanceof EvalError ? e.code : 'server';
      useSchrijfEvalStore.getState().setRun(runKey, { running: false, error: code });
    });
}

// ── Totals ───────────────────────────────────────────────────────────────────

export interface SchrijfSummary {
  total: number;
  max: number;
  scored: number;
  empty: number;
  failed: number;
  notEvaluated: number;
  /** Tasks that count as 0 because they have no score (failed or not sent), as in the exam. */
  zeroed: number;
  /** The estimated vaardigheidsscore; null while no task has been scored. */
  estimate: number | null;
  outdated: number;
}

export function summarizeSchrijf(r: SchrijfExamResult): SchrijfSummary {
  const scoredTasks = r.tasks.filter((t) => t.status === 'scored' && t.score);
  const total = scoredTasks.reduce((s, t) => s + t.score!.total, 0);
  const count = (st: SchrijfTaskResult['status']) => r.tasks.filter((t) => t.status === st).length;
  const failed = count('error');
  const notEvaluated = count('not-evaluated');
  return {
    total,
    max: schrijfVaardigheidsTable.length - 1,
    scored: scoredTasks.length,
    empty: count('empty'),
    failed,
    notEvaluated,
    zeroed: failed + notEvaluated,
    estimate: scoredTasks.length > 0 ? schrijfVaardigheidsTable[Math.min(total, schrijfVaardigheidsTable.length - 1)] : null,
    outdated: scoredTasks.filter((t) => !isCurrentSchrijf(t.score!)).length,
  };
}

/**
 * Points per criterion over the whole exam (adequaatheid /20, grammatica /13, the rest /5). A task
 * without a score counts with 0 of its points, as in the exam.
 */
export function criterionTotals(set: SchrijfSet, r: SchrijfExamResult) {
  const out = new Map<SchrijfCriterionKey, { score: number; max: number }>();
  for (const k of CRITERION_ORDER) out.set(k, { score: 0, max: 0 });
  for (const t of set.tasks) {
    const res = r.tasks.find((x) => x.taskId === t.id);
    for (const c of SCHRIJF_CRITERIA[kindOfType(t.type)]) {
      const row = out.get(c.key)!;
      row.max += c.max;
      row.score += res?.score?.criteria.find((x) => x.key === c.key)?.score ?? 0;
    }
  }
  return CRITERION_ORDER.map((key) => ({ key, ...out.get(key)! }));
}

/**
 * One evaluated attempt as plain text, for the admin to paste into the chat (calibration): every
 * task's answer exactly as typed (JSON-quoted, so line breaks show as \n), the criteria with
 * their reasons, the parts, the errors and the server's rules. Reads only what is on the device.
 */
export function examReportText(set: SchrijfSet, r: SchrijfExamResult): string {
  const s = summarizeSchrijf(r);
  const lines = [
    `Schrijven ${set.title} · ingeleverd ${new Date(r.handedInAt).toISOString().slice(0, 16)} · ${s.total}/${s.max}` +
      `${s.estimate !== null ? ` ≈ ${s.estimate}` : ''} · ${Math.round(r.usedMs / 60_000)} min`,
  ];
  for (const t of set.tasks) {
    const res = r.tasks.find((x) => x.taskId === t.id);
    const sc = res?.score;
    lines.push('');
    lines.push(`## ${t.nr}. ${t.title}: ${sc ? `${sc.total}/${sc.max}` : (res?.status ?? 'not-evaluated')}` +
      (sc ? ` · ${sc.model} · ${sc.rubricVersion} · ${sc.words} woorden` : '') +
      (res?.errorCode ? ` · ${res.errorCode}` : ''));
    lines.push(`Antwoord: ${JSON.stringify(r.answers[t.id] ?? '')}`);
    if (!sc) continue;
    for (const c of sc.criteria) lines.push(`- ${c.key} ${c.score}/${c.max}: ${c.reason}`);
    if (sc.parts.length) lines.push(`Delen: ${sc.parts.map((p) => `[${p.done}] ${p.part}${p.note ? ` (${p.note})` : ''}`).join(' | ')}`);
    if (sc.context) lines.push(`Context: "${sc.context.after}" ${sc.context.found ? 'gevonden' : 'niet gevonden'}${sc.context.note ? ` (${sc.context.note})` : ''}`);
    if (sc.construction) lines.push(`Constructie: gevraagd ${sc.construction.asked}, gebruikt ${sc.construction.used}${sc.construction.note ? ` (${sc.construction.note})` : ''}`);
    if (sc.clauses?.length) lines.push(`Zinsdelen: ${sc.clauses.map((c) => `${c.text} [${c.subordinate ? 'bijzin' : 'hoofdzin'} · ${c.subject || '–'} + ${c.finiteVerb || '–'} · ${c.verbPlace}${c.agrees ? '' : ' · vorm ✗'}${c.tenseFits ? '' : ' · tijd ✗'}]`).join(' | ')}`);
    if (sc.misread) lines.push('Anders gelezen: ja');
    if (sc.copied.length) lines.push(`Gekopieerd: ${sc.copied.join(' | ')}`);
    if (sc.errors.length) lines.push(`Fouten: ${sc.errors.map((e) => `${e.fragment} → ${e.correction} (${e.kind})`).join(' | ')}`);
    if (sc.adjusted.length) lines.push(`Serverregels: ${sc.adjusted.join(', ')}`);
    if (sc.wrongLanguage) lines.push(`Taal: ✗ uitleg niet in ${sc.lang} (lijkt Nederlands)`);
    lines.push(`Feedback: ${sc.feedback}`);
  }
  return lines.join('\n');
}
