import type { SimRecording } from '../types';
import { toWav16kMono } from '../lib/wav';

// Evaluation of simulation recordings (FAZ 0c). Step 1: verbatim transcript + Azure
// pronunciation scores, through /api/transcribe.
//
// Cost rules (CLAUDE.md, 2026-12-19): a recording is sent at most once. The result is kept
// on the device per recording, a second tap while a request runs joins that request, and
// nothing is retried automatically.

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

export type EvalErrorCode =
  | 'no-code' | 'bad-code' | 'not-configured' | 'too-large' | 'too-long' | 'too-short'
  | 'bad-audio' | 'convert' | 'busy' | 'quota' | 'timeout' | 'network' | 'server';

export class EvalError extends Error {
  constructor(readonly code: EvalErrorCode, detail?: string) {
    super(detail ?? code);
  }
}

const MAX_SEC = 130; // same limit as the server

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

// ── Results kept on the device ───────────────────────────────────────────────

const DB_NAME = 'nt2-eval';
const STORE = 'transcripts';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'recordingId' });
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
}

export async function cachedTranscript(recordingId: string): Promise<TranscriptResult | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(recordingId);
    req.onsuccess = () => resolve((req.result as StoredTranscript | undefined)?.result ?? null);
    req.onerror = () => reject(req.error);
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

// ── Transcription ────────────────────────────────────────────────────────────

const SERVER_ERRORS: EvalErrorCode[] = [
  'bad-code', 'not-configured', 'too-large', 'too-long', 'too-short', 'bad-audio', 'busy', 'quota', 'timeout',
];

const inFlight = new Map<string, Promise<TranscriptResult>>();

export function transcribeRecording(rec: SimRecording): Promise<TranscriptResult> {
  const running = inFlight.get(rec.id);
  if (running) return running;
  const job = (async () => {
    const cached = await cachedTranscript(rec.id).catch(() => null);
    if (cached) return cached;

    const code = getAccessCode();
    if (!code) throw new EvalError('no-code');

    let wav: Blob;
    try {
      const converted = await toWav16kMono(rec.blob);
      if (converted.durationSec > MAX_SEC) throw new EvalError('too-long');
      wav = converted.wav;
    } catch (e) {
      throw e instanceof EvalError ? e : new EvalError('convert', String(e));
    }

    let res: Response;
    try {
      res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'content-type': 'audio/wav', 'x-access-code': code },
        body: wav,
      });
    } catch (e) {
      throw new EvalError('network', String(e));
    }
    const body = (await res.json().catch(() => null)) as (TranscriptResult & { error?: string; message?: string }) | null;
    if (!res.ok || !body) {
      const code = SERVER_ERRORS.find((c) => c === body?.error) ?? 'server';
      throw new EvalError(code, body?.message ?? `HTTP ${res.status}`);
    }
    await storeTranscript(rec.id, body).catch((e) => console.error('[evalService] storing the transcript failed', e));
    return body;
  })().finally(() => inFlight.delete(rec.id));
  inFlight.set(rec.id, job);
  return job;
}
