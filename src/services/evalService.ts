import type { SetEvalResult, SimRecording } from '../types';
import { toWav16kMono } from '../lib/wav';
import { RUBRIC_VERSION } from '../../api/_lib/rubricVersion';

// Evaluation of simulation recordings (FAZ 0c).
// Step 1: verbatim transcript + Azure pronunciation scores, through /api/transcribe.
// Step 2: rubric score of that transcript by Claude, through /api/score.
//
// Cost rules (CLAUDE.md, 2026-12-19): a recording is sent at most once. The result is kept
// on the device per recording (a score per recording and model), a second tap while a
// request runs joins that request, and nothing is retried automatically. A score can be asked
// again only after the scoring instructions changed (RUBRIC_VERSION), once per version, by a tap,
// and only by the admin (user decision 2026-12-21).

export interface TranscriptWord {
  w: string;
  start: number; // seconds from the start of the recording
  end: number;
  acc: number | null; // Azure accuracy 0–100
  err: string | null; // Azure error type, e.g. 'None', 'Mispronunciation'
}

export interface TranscriptResult {
  text: string;
  lexical: string;
  audioSec: number;
  speechSec: number;
  wordCount: number;
  wordsPerMinute: number | null;
  scores: { accuracy: number | null; fluency: number | null; pronunciation: number | null };
  words: TranscriptWord[];
  segments: number;
  service: string;
}

/**
 * Which Claude model scores. Haiku is the default (2026-12-19: same scores as Opus and Sonnet
 * in the first tests, at a fraction of the cost); the server allows Opus and Sonnet only for
 * the code holders in EVAL_PREMIUM_HOLDERS, for calibration. Cheapest first.
 */
export type ScoreModel = 'opus' | 'sonnet' | 'haiku';
export const SCORE_MODELS: ScoreModel[] = ['haiku', 'sonnet', 'opus'];
export const DEFAULT_SCORE_MODEL: ScoreModel = 'haiku';

export interface ScoreCriterion {
  key: 'inhoud' | 'woordZinsvorming' | 'woordkeus' | 'woordenschat' | 'coherentie' | 'uitspraak' | 'tempo';
  score: number | null; // null = not assessed
  max: number;
  reason: string;
  source: 'claude' | 'azure' | 'timing';
  provisional?: boolean;
}

export interface ScoreResult {
  taskId: string;
  deel: 'Deel 1' | 'Deel 2' | 'Deel 3';
  template: string;
  model: ScoreModel;
  lang: 'tr' | 'en';
  precondition: 0 | 1;
  criteria: ScoreCriterion[];
  total: number;
  max: number;
  elements: { element: string; present: boolean; note: string }[];
  errors: { fragment: string; correction: string; category: '1' | '2' | 'woordkeus' }[];
  sentences: string | null;
  feedback: string;
  timing: { speakSeconds: number; lastWordEnd: number; usedFullTime: boolean; wordCount: number; wordsPerMinute: number };
  scoringApproved: boolean;
  rubricVersion?: string; // missing on scores from before 2026-12-19.2
  unsureWords?: string[]; // words Azure was least sure of, passed to Claude as possible misrecognitions
  servedBy: string | null;
  usage: { inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number; costUsd: number } | null;
  createdAt: number;
}

export type EvalErrorCode =
  | 'no-code' | 'bad-code' | 'not-configured' | 'too-large' | 'too-long' | 'too-short'
  | 'bad-audio' | 'convert' | 'busy' | 'quota' | 'timeout' | 'network' | 'server'
  | 'bad-request' | 'llm-auth' | 'llm-error' | 'refused' | 'output-cut' | 'bad-output' | 'model-not-allowed';

export class EvalError extends Error {
  constructor(readonly code: EvalErrorCode, detail?: string) {
    super(detail ?? code);
  }
}

const MIN_SEC = 1;   // same limits as the server: a shorter or longer recording is not sent
const MAX_SEC = 130;

// ── Access code ──────────────────────────────────────────────────────────────

const CODE_KEY = 'nt2-eval-code';

export function getAccessCode(): string {
  try {
    return localStorage.getItem(CODE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setAccessCode(code: string) {
  try {
    if (code.trim()) localStorage.setItem(CODE_KEY, code.trim());
    else localStorage.removeItem(CODE_KEY);
  } catch {
    // private mode: the code then lasts for this page only
  }
}

/**
 * A personal link like https://…/#kod=XXXX stores the code and removes it from the address
 * bar. The part after # never reaches the server, so the code stays out of request logs.
 */
export function captureAccessCodeFromUrl() {
  const m = /(?:^#|&)kod=([^&]+)/.exec(window.location.hash);
  if (!m) return;
  setAccessCode(decodeURIComponent(m[1]));
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

// ── Who holds the code ───────────────────────────────────────────────────────

export interface AccessInfo {
  holder: string;
  /** May use the other models and the admin tools. The server checks this on every call too. */
  admin: boolean;
}

const accessChecks = new Map<string, Promise<AccessInfo>>();

/**
 * Asks the server whether the stored code is valid and whether its holder is an admin. Free (no
 * paid service behind it); asked once per code and page load. Rejects with EvalError.
 */
export function fetchAccess(): Promise<AccessInfo> {
  const code = getAccessCode();
  if (!code) return Promise.reject(new EvalError('no-code'));
  let check = accessChecks.get(code);
  if (!check) {
    check = (async () => {
      let res: Response;
      try {
        res = await fetch('/api/access', { headers: { 'x-access-code': code } });
      } catch (e) {
        throw new EvalError('network', String(e));
      }
      const data = (await res.json().catch(() => null)) as (AccessInfo & { error?: string }) | null;
      if (!res.ok || !data || typeof data.admin !== 'boolean') {
        throw new EvalError(data?.error === 'bad-code' ? 'bad-code' : 'server', `HTTP ${res.status}`);
      }
      return data;
    })();
    // A failed check (network, server) may be asked again; a wrong code stays wrong.
    check.catch((e: unknown) => {
      if (!(e instanceof EvalError && e.code === 'bad-code')) accessChecks.delete(code);
    });
    accessChecks.set(code, check);
  }
  return check;
}

// ── Results kept on the device ───────────────────────────────────────────────

const DB_NAME = 'nt2-eval';
const STORE = 'transcripts';
const SCORES = 'scores'; // key: `${recordingId}|${model}`
const SET_RESULTS = 'setResults'; // key: `${setKey}|${createdAt}`, one row per set evaluation
const BY_SET = 'bySet';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 3);
      req.onupgradeneeded = (e) => {
        if (e.oldVersion < 1) req.result.createObjectStore(STORE, { keyPath: 'recordingId' });
        if (e.oldVersion < 2) req.result.createObjectStore(SCORES, { keyPath: 'key' });
        if (e.oldVersion < 3) req.result.createObjectStore(SET_RESULTS, { keyPath: 'id' }).createIndex(BY_SET, 'setKey');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
  }
  return dbPromise;
}

interface StoredTranscript {
  recordingId: string;
  createdAt: number;
  result: TranscriptResult;
  /** The user marked the transcript as not what they said: its scores are not reliable. */
  flagged?: boolean;
}

async function storedTranscript(recordingId: string): Promise<StoredTranscript | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(recordingId);
    req.onsuccess = () => resolve((req.result as StoredTranscript | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function cachedTranscript(recordingId: string): Promise<TranscriptResult | null> {
  return (await storedTranscript(recordingId))?.result ?? null;
}

/** Whether the user marked this recording's transcript as wrong. */
export async function transcriptFlagged(recordingId: string): Promise<boolean> {
  return (await storedTranscript(recordingId))?.flagged === true;
}

/** Marks (or unmarks) a transcript as not what the user said. Stays on the device. */
export async function setTranscriptFlag(recordingId: string, flagged: boolean) {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const req = store.get(recordingId);
    req.onsuccess = () => {
      const row = req.result as StoredTranscript | undefined;
      if (row) store.put({ ...row, flagged } satisfies StoredTranscript);
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function storeTranscript(recordingId: string, result: TranscriptResult) {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put({ recordingId, createdAt: Date.now(), result } satisfies StoredTranscript);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// ── Set results (history) ────────────────────────────────────────────────────

/** Keeps one set evaluation. The numbers are copied, so it outlives its recordings. */
export async function storeSetResult(result: SetEvalResult) {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SET_RESULTS, 'readwrite');
    tx.objectStore(SET_RESULTS).put(result);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** Set evaluations on this device, oldest first: of one set, or of all sets. */
export async function listSetResults(setKey?: string): Promise<SetEvalResult[]> {
  const db = await openDB();
  const rows = await new Promise<SetEvalResult[]>((resolve, reject) => {
    const store = db.transaction(SET_RESULTS, 'readonly').objectStore(SET_RESULTS);
    const req = setKey === undefined ? store.getAll() : store.index(BY_SET).getAll(setKey);
    req.onsuccess = () => resolve(req.result as SetEvalResult[]);
    req.onerror = () => reject(req.error);
  });
  return rows.sort((a, b) => a.createdAt - b.createdAt);
}

// ── Transcription ────────────────────────────────────────────────────────────

const SERVER_ERRORS: EvalErrorCode[] = [
  'bad-code', 'not-configured', 'too-large', 'too-long', 'too-short', 'bad-audio', 'busy', 'quota', 'timeout',
  'bad-request', 'llm-auth', 'llm-error', 'refused', 'output-cut', 'bad-output', 'model-not-allowed',
];

/** POSTs to an evaluation function and turns every failure into an EvalError. */
export async function post<T>(path: string, body: BodyInit, contentType: string, headers: Record<string, string> = {}): Promise<T> {
  const code = getAccessCode();
  if (!code) throw new EvalError('no-code');
  let res: Response;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { ...headers, 'content-type': contentType, 'x-access-code': code },
      body,
    });
  } catch (e) {
    throw new EvalError('network', String(e));
  }
  const data = (await res.json().catch(() => null)) as (T & { error?: string; message?: string }) | null;
  if (!res.ok || !data) {
    const err = SERVER_ERRORS.find((c) => c === data?.error) ?? 'server';
    throw new EvalError(err, data?.message ?? `HTTP ${res.status}`);
  }
  return data;
}

/** Requests still running, so a second tap joins the first instead of sending again. */
const inFlight = new Map<string, Promise<unknown>>();

export function transcribeRecording(rec: SimRecording): Promise<TranscriptResult> {
  const running = inFlight.get(rec.id) as Promise<TranscriptResult> | undefined;
  if (running) return running;
  const job = (async () => {
    const cached = await cachedTranscript(rec.id).catch(() => null);
    if (cached) return cached;

    if (!getAccessCode()) throw new EvalError('no-code');

    let wav: Blob;
    try {
      const converted = await toWav16kMono(rec.blob);
      if (converted.durationSec < MIN_SEC) throw new EvalError('too-short');
      if (converted.durationSec > MAX_SEC) throw new EvalError('too-long');
      wav = converted.wav;
    } catch (e) {
      throw e instanceof EvalError ? e : new EvalError('convert', String(e));
    }

    // The task id lets the server give the recognizer the task's words (phrase list).
    const body = await post<TranscriptResult>('/api/transcribe', wav, 'audio/wav', { 'x-task-id': rec.taskId });
    await storeTranscript(rec.id, body).catch((e) => console.error('[evalService] storing the transcript failed', e));
    return body;
  })().finally(() => inFlight.delete(rec.id));
  inFlight.set(rec.id, job);
  return job;
}

// ── Rubric score ─────────────────────────────────────────────────────────────

/** Whether a score was made with the current scoring instructions. */
export function isCurrentRubric(r: ScoreResult): boolean {
  return r.rubricVersion === RUBRIC_VERSION;
}

/** Scores already on the device for a recording, by model. */
export async function cachedScores(recordingId: string): Promise<Partial<Record<ScoreModel, ScoreResult>>> {
  const db = await openDB();
  const range = IDBKeyRange.bound(`${recordingId}|`, `${recordingId}|\uffff`);
  const rows = await new Promise<{ result: ScoreResult }[]>((resolve, reject) => {
    const req = db.transaction(SCORES, 'readonly').objectStore(SCORES).getAll(range);
    req.onsuccess = () => resolve(req.result as { result: ScoreResult }[]);
    req.onerror = () => reject(req.error);
  });
  const out: Partial<Record<ScoreModel, ScoreResult>> = {};
  for (const { result } of rows) out[result.model] = result;
  return out;
}

async function storeScore(recordingId: string, result: ScoreResult) {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(SCORES, 'readwrite');
    tx.objectStore(SCORES).put({ key: `${recordingId}|${result.model}`, recordingId, result });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Scores a fixed text for the admin test set (no recording, nothing stored). The words carry
 * made-up timings that say whether the speaking time was used; pronunciation is not measured.
 */
export function scoreTestText(
  taskId: string,
  words: { w: string; start: number; end: number; acc: number }[],
  model: ScoreModel,
  lang: 'tr' | 'en',
): Promise<ScoreResult> {
  const body = JSON.stringify({
    taskId, model, lang, test: true,
    text: words.map((w) => w.w).join(' '),
    words,
    pronunciation: null,
  });
  return post<ScoreResult>('/api/score', body, 'application/json');
}

/** Scores a transcribed recording with one model; once per recording, model and rubric version. */
export function scoreRecording(
  rec: SimRecording,
  transcript: TranscriptResult,
  model: ScoreModel,
  lang: 'tr' | 'en',
): Promise<ScoreResult> {
  const key = `score:${rec.id}|${model}`;
  const running = inFlight.get(key) as Promise<ScoreResult> | undefined;
  if (running) return running;
  const job = (async () => {
    const cached = (await cachedScores(rec.id).catch(() => ({}) as Partial<Record<ScoreModel, ScoreResult>>))[model];
    if (cached && isCurrentRubric(cached)) return cached;
    const body = JSON.stringify({
      taskId: rec.taskId,
      model,
      lang,
      text: transcript.text,
      // The word and Azure's accuracy let the server point out likely recognition errors.
      words: transcript.words.map((w) => ({ w: w.w, start: w.start, end: w.end, acc: w.acc })),
      pronunciation: transcript.scores.pronunciation,
    });
    const result = await post<ScoreResult>('/api/score', body, 'application/json');
    await storeScore(rec.id, result).catch((e) => console.error('[evalService] storing the score failed', e));
    return result;
  })().finally(() => inFlight.delete(key));
  inFlight.set(key, job);
  return job;
}
