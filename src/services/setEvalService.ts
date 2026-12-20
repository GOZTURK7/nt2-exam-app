import type { ExamSimTask, SetEvalResult, SetEvalTask, SimDeel, SimRecording, SimSet } from '../types';
import { vaardigheidsscoreTable } from '../data/b2-spreken-scoring';
import { RUBRIC_VERSION } from '../../api/_lib/rubricVersion';
import { latestSimRecordings } from './simRecordingService';
import {
  DEFAULT_SCORE_MODEL,
  EvalError,
  cachedScores,
  isCurrentRubric,
  listSetResults,
  scoreRecording,
  storeSetResult,
  transcribeRecording,
  transcriptFlagged,
  type EvalErrorCode,
  type ScoreResult,
} from './evalService';

// Evaluation of a whole set (FAZ 0c): each task's newest recording is transcribed and scored
// by the default model, then the set total is turned into an estimated vaardigheidsscore.
//
// - Transcriptions run one at a time: Azure's free tier takes one request at a time. While a
//   task is being scored, the next one is already being transcribed.
// - Anything already on the device is not sent again; a run that stops halfway (locked
//   screen, network) picks up where it stopped when it is started again.
// - The run lives in this module, not in a screen, so leaving the screen does not stop it and
//   coming back shows its progress.

/** Nominal maximum per task: Deel 1 = inhoud + woord- en zinsvorming + woordkeus. */
export const DEEL_MAX: Record<SimDeel, number> = { 'Deel 1': 3, 'Deel 2': 13, 'Deel 3': 16 };

/** These stop the whole run: every next task would fail the same way. */
const FATAL: EvalErrorCode[] = ['no-code', 'bad-code', 'not-configured', 'quota', 'llm-auth', 'llm-error'];
const MAX_PARALLEL_SCORES = 2;

/** Faults of the recording itself: sending it again fails the same way; the task has to be recorded again. */
const RECORDING_FAULTS: EvalErrorCode[] = ['convert', 'too-short', 'too-long', 'too-large', 'bad-audio'];

/** Whether the task failed because of its recording, so only a new recording can fix it. */
export function needsNewRecording(t: SetEvalTask): boolean {
  return t.status === 'error' && RECORDING_FAULTS.includes(t.errorCode as EvalErrorCode);
}

const asEvalError = (e: unknown) => (e instanceof EvalError ? e : new EvalError('server', String(e)));

function taskFromScore(t: ExamSimTask, rec: SimRecording, s: ScoreResult): SetEvalTask {
  const max = DEEL_MAX[t.deel];
  return {
    taskId: t.id,
    deel: t.deel,
    status: 'scored',
    max,
    recordingId: rec.id,
    total: s.total,
    fullyAssessed: s.criteria.every((c) => c.score !== null),
    criteria: s.criteria.map((c) => ({ key: c.key, score: c.score, max: c.max, provisional: c.provisional })),
    outdated: !isCurrentRubric(s),
  };
}

/** Adds up the tasks; the table is used only when the whole set is scored and assessed. */
export function summarize(setKey: string, tasks: SetEvalTask[], createdAt = Date.now()): SetEvalResult {
  const scored = tasks.filter((t) => t.status === 'scored');
  const total = scored.reduce((s, t) => s + (t.total ?? 0), 0);
  const fullMax = tasks.reduce((s, t) => s + t.max, 0);
  const complete = scored.length === tasks.length && scored.every((t) => t.fullyAssessed);
  return {
    id: `${setKey}|${createdAt}`,
    setKey,
    createdAt,
    rubricVersion: RUBRIC_VERSION,
    tasks,
    scored: scored.length,
    total,
    max: scored.reduce((s, t) => s + t.max, 0),
    fullMax,
    complete,
    // The table is for a set of 132 points; other sets get no estimate.
    vaardigheidsscore: complete && fullMax === vaardigheidsscoreTable.length - 1 ? vaardigheidsscoreTable[total] ?? null : null,
  };
}

/** A projection needs at least this share of the set's points evaluated (88 of 132). */
export const MIN_PROJECTED_SHARE = 2 / 3;

export interface ScoreEstimate {
  /** Estimated vaardigheidsscore: 500 is the B2 pass mark. */
  score: number;
  /** The 132-point total it stands for. */
  total: number;
  /** Estimated from part of the set: the tasks not evaluated count at the same rate. */
  projected: boolean;
}

/**
 * The estimated vaardigheidsscore of a set result, or null: when pronunciation was not measured
 * for a scored task, or when less than two thirds of the set is evaluated. Computed from the
 * stored tasks, so it works for results stored before this existed.
 */
export function estimatedScore(r: SetEvalResult): ScoreEstimate | null {
  const full = vaardigheidsscoreTable.length - 1;
  if (r.fullMax !== full || r.scored === 0) return null;
  if (!r.tasks.every((t) => t.status !== 'scored' || t.fullyAssessed)) return null;
  if (r.scored === r.tasks.length) return { score: vaardigheidsscoreTable[r.total], total: r.total, projected: false };
  if (r.max < full * MIN_PROJECTED_SHARE) return null;
  const total = Math.min(full, Math.round((r.total / r.max) * full));
  return { score: vaardigheidsscoreTable[total], total, projected: true };
}

/** Why a result has no estimate: pronunciation not measured, or too little evaluated. */
export function noEstimateReason(r: SetEvalResult): 'pronunciation' | 'too-few' | null {
  if (estimatedScore(r)) return null;
  return r.tasks.some((t) => t.status === 'scored' && !t.fullyAssessed) ? 'pronunciation' : 'too-few';
}

/** What the device already knows about a task's newest recording; no network. */
async function knownTask(t: ExamSimTask, rec: SimRecording | undefined): Promise<SetEvalTask> {
  const base = { taskId: t.id, deel: t.deel, max: DEEL_MAX[t.deel] };
  if (!rec) return { ...base, status: 'no-recording' };
  if (await transcriptFlagged(rec.id).catch(() => false)) return { ...base, status: 'flagged', recordingId: rec.id };
  const s = (await cachedScores(rec.id).catch(() => ({}) as Partial<Record<string, ScoreResult>>))[DEFAULT_SCORE_MODEL];
  return s ? taskFromScore(t, rec, s) : { ...base, status: 'not-evaluated', recordingId: rec.id };
}

/**
 * Every task as the device knows it. A recording that failed because of the recording itself
 * (in the last stored result, or in `also`) stays failed: sending it again would fail the same way.
 */
async function knownTasks(set: SimSet, recs: Record<string, SimRecording>, also?: SetEvalResult | null): Promise<SetEvalTask[]> {
  const last = (await listSetResults(set.key).catch(() => [])).at(-1);
  const faulty = new Map([...(last?.tasks ?? []), ...(also?.tasks ?? [])].filter(needsNewRecording).map((t) => [t.recordingId, t]));
  return Promise.all(set.tasks.map(async (t) => {
    const k = await knownTask(t, recs[t.id]);
    return k.status === 'not-evaluated' && faulty.has(k.recordingId) ? faulty.get(k.recordingId)! : k;
  }));
}

/** The set as it stands on the device now: the newest recording of each task and its score. */
export async function currentSetResult(set: SimSet): Promise<SetEvalResult> {
  const recs = await latestSimRecordings(set.key);
  return summarize(set.key, await knownTasks(set, recs));
}

/** Earlier set evaluations kept on the device, oldest first. */
export const setHistory = listSetResults;

/** Whether every task scored in the earlier result still has the same recording now. */
function sameAttempt(prev: SetEvalResult, next: SetEvalResult): boolean {
  const now = new Map(next.tasks.map((t) => [t.taskId, t.recordingId]));
  return prev.tasks.every((t) => t.status !== 'scored' || now.get(t.taskId) === t.recordingId);
}

// ── The run ──────────────────────────────────────────────────────────────────

export interface SetEvalState {
  running: boolean;
  result: SetEvalResult | null;
  /** The task being transcribed now. */
  currentTaskId: string | null;
  /** Tasks this run sends, and how many of them are finished (scored or failed). */
  planned: number;
  finished: number;
  /** The error that stopped the run, if one did. */
  error: EvalError | null;
}

type Listener = (s: SetEvalState) => void;
const states = new Map<string, SetEvalState>();
const listeners = new Map<string, Set<Listener>>();

const idle: SetEvalState = { running: false, result: null, currentTaskId: null, planned: 0, finished: 0, error: null };

function publish(setKey: string, patch: Partial<SetEvalState>) {
  const next = { ...(states.get(setKey) ?? idle), ...patch };
  states.set(setKey, next);
  listeners.get(setKey)?.forEach((fn) => fn(next));
}

/** Follows a set's run; the listener gets the current state at once. Returns the unsubscribe. */
export function subscribeSetEval(setKey: string, fn: Listener): () => void {
  let set = listeners.get(setKey);
  if (!set) listeners.set(setKey, (set = new Set()));
  set.add(fn);
  fn(states.get(setKey) ?? idle);
  return () => { set!.delete(fn); };
}

interface WakeLockLike { release(): Promise<void> }

/** Keeps the phone screen on during a run, where the browser allows it. */
async function keepScreenOn(): Promise<WakeLockLike | null> {
  const wl = (navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<WakeLockLike> } }).wakeLock;
  return wl ? wl.request('screen').catch(() => null) : null;
}

/**
 * Evaluates a set: every task whose newest recording has no current score is transcribed and
 * scored. Does nothing while a run of the same set is going. The result is kept in the history
 * when at least one task has a score.
 */
export function startSetEval(set: SimSet, lang: 'tr' | 'en'): void {
  if (states.get(set.key)?.running) return;
  publish(set.key, { running: true, currentTaskId: null, planned: 0, finished: 0, error: null });
  run(set, lang)
    .catch((e) => publish(set.key, { error: asEvalError(e) }))
    .finally(() => publish(set.key, { running: false, currentTaskId: null }));
}

async function run(set: SimSet, lang: 'tr' | 'en') {
  const lock = await keepScreenOn();
  try {
    const recs = await latestSimRecordings(set.key);
    // The last run's result is still in the state until this run publishes its own.
    const tasks = await knownTasks(set, recs, states.get(set.key)?.result);
    const needsWork = (i: number) => {
      const t = tasks[i];
      return recs[set.tasks[i].id] !== undefined && t.status !== 'flagged' && !needsNewRecording(t) && !(t.status === 'scored' && !t.outdated);
    };
    const planned = set.tasks.filter((_, i) => needsWork(i)).length;
    let finished = 0;
    const show = () => publish(set.key, { result: summarize(set.key, [...tasks]), planned, finished });
    show();

    // In an object, so the scoring callbacks can set it and the loop sees it.
    const stop: { error: EvalError | null } = { error: null };
    const fail = (i: number, e: unknown) => {
      const err = asEvalError(e);
      if (FATAL.includes(err.code)) stop.error ??= err;
      tasks[i] = { ...tasks[i], status: 'error', errorCode: err.code };
    };
    const taskDone = () => { finished++; show(); };
    const scoring = new Set<Promise<void>>();

    for (let i = 0; i < set.tasks.length && !stop.error; i++) {
      const t = set.tasks[i];
      const rec = recs[t.id];
      if (!rec || !needsWork(i)) continue;

      publish(set.key, { currentTaskId: t.id });
      let transcript;
      try {
        transcript = await transcribeRecording(rec);
      } catch (e) {
        fail(i, e);
        taskDone();
        continue;
      }
      while (scoring.size >= MAX_PARALLEL_SCORES) await Promise.race(scoring);
      if (stop.error) break;
      const job: Promise<void> = scoreRecording(rec, transcript, DEFAULT_SCORE_MODEL, lang)
        .then((s) => { tasks[i] = taskFromScore(t, rec, s); })
        .catch((e) => fail(i, e))
        .finally(() => { scoring.delete(job); taskDone(); });
      scoring.add(job);
    }
    await Promise.all(scoring);

    let result = summarize(set.key, tasks);
    if (result.scored > 0) {
      // A run that only fills in the same recordings (a retry, a halfway stop) updates the last
      // entry; a new recording of an already scored task starts a new one.
      const prev = (await listSetResults(set.key).catch(() => [])).at(-1);
      if (prev && sameAttempt(prev, result)) result = { ...result, id: prev.id };
      await storeSetResult(result).catch((e) => console.error('[setEval] storing the result failed', e));
    }
    publish(set.key, { result, error: stop.error });
  } finally {
    lock?.release().catch(() => undefined);
  }
}
