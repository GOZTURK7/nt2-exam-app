// Vercel Function: verbatim transcript + pronunciation scores for one recording (FAZ 0c, step 1).
//
// Cost rules (CLAUDE.md, 2026-12-19): the access code is checked before anything else is
// read or sent anywhere, so a request without a valid code costs nothing. Keys come only
// from Vercel environment variables and never leave this function. Logs carry the code
// holder's name and the audio length, never the code, the key or the transcript.
import { createHash, timingSafeEqual } from 'node:crypto';
import {
  AudioConfig,
  AudioInputStream,
  AudioStreamFormat,
  CancellationErrorCode,
  CancellationReason,
  OutputFormat,
  ProfanityOption,
  PronunciationAssessmentConfig,
  PronunciationAssessmentGradingSystem,
  PronunciationAssessmentGranularity,
  PropertyId,
  ResultReason,
  SpeechConfig,
  SpeechRecognizer,
} from 'microsoft-cognitiveservices-speech-sdk';

const SAMPLE_RATE = 16000;
const BYTES_PER_SEC = SAMPLE_RATE * 2; // 16-bit mono
const MIN_SEC = 1;
const MAX_SEC = 130; // longest task speaks 120 s
const MAX_BYTES = 4_200_000; // 130 s of audio + header; Vercel's own limit is 4.5 MB
const TIMEOUT_MS = 240_000; // below the function's 300 s limit
const PUSH_CHUNK = 32_000;

// ── Responses ────────────────────────────────────────────────────────────────

function reply(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

const fail = (status: number, error: string, message?: string) => reply(status, { error, message });

// ── Access code ──────────────────────────────────────────────────────────────

const digest = (s: string) => createHash('sha256').update(s).digest();

/**
 * EVAL_ACCESS_CODES = "name:code,name:code". Returns the holder's name, null for a wrong
 * code, or undefined when the variable is missing. Compares every entry in constant time.
 */
function codeHolder(given: string): string | null | undefined {
  const raw = process.env.EVAL_ACCESS_CODES;
  if (!raw) return undefined;
  const givenHash = digest(given);
  let holder: string | null = null;
  for (const entry of raw.split(',')) {
    const sep = entry.indexOf(':');
    if (sep < 1) continue;
    const name = entry.slice(0, sep).trim();
    const code = entry.slice(sep + 1).trim();
    if (code.length < 16) continue; // ignore half-typed entries rather than accept weak codes
    if (timingSafeEqual(givenHash, digest(code))) holder = name;
  }
  return holder;
}

// ── Body + WAV checks ────────────────────────────────────────────────────────

/** Reads the body, giving up as soon as it passes `limit` bytes. */
async function readBody(request: Request, limit: number): Promise<Uint8Array | null> {
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.byteLength;
  }
  return out;
}

const tag = (b: Uint8Array, at: number) => String.fromCharCode(b[at], b[at + 1], b[at + 2], b[at + 3]);

/** The PCM samples of a 16 kHz mono 16-bit WAV file, or null if the file is anything else. */
function pcmOf(wav: Uint8Array): Uint8Array | null {
  if (wav.byteLength < 44 || tag(wav, 0) !== 'RIFF' || tag(wav, 8) !== 'WAVE') return null;
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  let fmtOk = false;
  let at = 12;
  while (at + 8 <= wav.byteLength) {
    const id = tag(wav, at);
    const size = view.getUint32(at + 4, true);
    const body = at + 8;
    if (id === 'fmt ') {
      if (size < 16 || body + 16 > wav.byteLength) return null;
      fmtOk =
        view.getUint16(body, true) === 1 && // PCM
        view.getUint16(body + 2, true) === 1 && // mono
        view.getUint32(body + 4, true) === SAMPLE_RATE &&
        view.getUint16(body + 14, true) === 16;
      if (!fmtOk) return null;
    } else if (id === 'data') {
      if (!fmtOk) return null;
      const end = Math.min(wav.byteLength, body + size);
      return wav.subarray(body, end - ((end - body) % 2));
    }
    at = body + size + (size % 2);
  }
  return null;
}

// ── Azure Speech ─────────────────────────────────────────────────────────────

class SpeechFailure extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    detail?: string,
  ) {
    super(detail ?? code);
  }
}

function failureFor(code: CancellationErrorCode, detail: string): SpeechFailure {
  switch (code) {
    case CancellationErrorCode.AuthenticationFailure:
      return new SpeechFailure('speech-auth', 503, detail);
    case CancellationErrorCode.TooManyRequests:
      return new SpeechFailure('busy', 429, detail);
    case CancellationErrorCode.Forbidden:
      return new SpeechFailure('quota', 429, detail);
    case CancellationErrorCode.ServiceTimeout:
      return new SpeechFailure('timeout', 504, detail);
    case CancellationErrorCode.ConnectionFailure:
      return new SpeechFailure('speech-connection', 502, detail);
    default:
      return new SpeechFailure('speech-error', 502, detail);
  }
}

interface AzureWord {
  Word?: string;
  Offset?: number; // 100 ns ticks
  Duration?: number;
  PronunciationAssessment?: { AccuracyScore?: number; ErrorType?: string };
}
interface AzureSegment {
  Duration?: number;
  NBest?: {
    Lexical?: string;
    Display?: string;
    PronunciationAssessment?: { AccuracyScore?: number; FluencyScore?: number; PronScore?: number };
    Words?: AzureWord[];
  }[];
}

/** Continuous recognition (the short-audio REST API stops at 30 s; Deel 3 speaks 120 s). */
function recognize(pcm: Uint8Array, key: string, region: string): Promise<AzureSegment[]> {
  return new Promise((resolve, reject) => {
    const speechConfig = SpeechConfig.fromSubscription(key, region);
    speechConfig.speechRecognitionLanguage = 'nl-NL';
    speechConfig.outputFormat = OutputFormat.Detailed;
    speechConfig.requestWordLevelTimestamps();
    speechConfig.setProfanity(ProfanityOption.Raw);

    const stream = AudioInputStream.createPushStream(AudioStreamFormat.getWaveFormatPCM(SAMPLE_RATE, 16, 1));
    for (let i = 0; i < pcm.byteLength; i += PUSH_CHUNK) {
      stream.write(pcm.slice(i, i + PUSH_CHUNK).buffer);
    }
    stream.close();

    const recognizer = new SpeechRecognizer(speechConfig, AudioConfig.fromStreamInput(stream));
    // Unscripted assessment: empty reference text, no miscue detection.
    new PronunciationAssessmentConfig(
      '',
      PronunciationAssessmentGradingSystem.HundredMark,
      PronunciationAssessmentGranularity.Word,
      false,
    ).applyTo(recognizer);

    const segments: AzureSegment[] = [];
    let settled = false;
    const finish = (err?: SpeechFailure) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const done = () => {
        recognizer.close();
        if (err) reject(err);
        else resolve(segments);
      };
      recognizer.stopContinuousRecognitionAsync(done, done);
    };
    const timer = setTimeout(() => finish(new SpeechFailure('timeout', 504)), TIMEOUT_MS);

    recognizer.recognized = (_s, e) => {
      if (e.result.reason !== ResultReason.RecognizedSpeech) return;
      const json = e.result.properties.getProperty(PropertyId.SpeechServiceResponse_JsonResult);
      if (!json) return;
      try {
        segments.push(JSON.parse(json) as AzureSegment);
      } catch {
        // skip a malformed segment rather than lose the rest
      }
    };
    recognizer.canceled = (_s, e) => {
      if (e.reason === CancellationReason.EndOfStream) finish();
      else finish(failureFor(e.errorCode, e.errorDetails));
    };
    recognizer.sessionStopped = () => finish();
    recognizer.startContinuousRecognitionAsync(undefined, (e) => finish(new SpeechFailure('speech-error', 502, e)));
  });
}

// ── Result ───────────────────────────────────────────────────────────────────

const TICKS_PER_SEC = 10_000_000;
const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;

function weightedMean(pairs: [value: number | undefined, weight: number][]): number | null {
  let sum = 0;
  let weight = 0;
  for (const [v, w] of pairs) {
    if (typeof v !== 'number' || !Number.isFinite(v) || w <= 0) continue;
    sum += v * w;
    weight += w;
  }
  return weight > 0 ? round(sum / weight) : null;
}

function summarize(segments: AzureSegment[], audioSec: number) {
  const best = segments.map((s) => ({ seg: s, nb: s.NBest?.[0] })).filter((x) => x.nb);
  const words = best.flatMap(({ nb }) =>
    (nb!.Words ?? []).map((w) => {
      const start = (w.Offset ?? 0) / TICKS_PER_SEC;
      return {
        w: w.Word ?? '',
        start: round(start, 2),
        end: round(start + (w.Duration ?? 0) / TICKS_PER_SEC, 2),
        acc: typeof w.PronunciationAssessment?.AccuracyScore === 'number' ? round(w.PronunciationAssessment.AccuracyScore) : null,
        err: w.PronunciationAssessment?.ErrorType ?? null,
      };
    }),
  );
  const speechSec = words.length > 0 ? round(words[words.length - 1].end - words[0].start, 2) : 0;
  const byDuration = (pick: (pa: NonNullable<NonNullable<AzureSegment['NBest']>[number]['PronunciationAssessment']>) => number | undefined) =>
    weightedMean(best.map(({ seg, nb }) => [nb!.PronunciationAssessment ? pick(nb!.PronunciationAssessment) : undefined, seg.Duration ?? 0]));
  return {
    text: best.map(({ nb }) => nb!.Display ?? '').filter(Boolean).join(' '),
    lexical: best.map(({ nb }) => nb!.Lexical ?? '').filter(Boolean).join(' '),
    audioSec: round(audioSec, 2),
    speechSec,
    wordCount: words.length,
    wordsPerMinute: speechSec > 0 ? Math.round((words.length / speechSec) * 60) : null,
    scores: {
      accuracy: weightedMean(words.map((w) => [w.acc ?? undefined, 1])),
      fluency: byDuration((pa) => pa.FluencyScore),
      pronunciation: byDuration((pa) => pa.PronScore),
    },
    words,
    segments: best.length,
    service: 'azure-speech nl-NL',
  };
}

// ── Handler ──────────────────────────────────────────────────────────────────

export async function POST(request: Request): Promise<Response> {
  const started = Date.now();

  // 1. Access code, before reading the body or calling anything.
  const given = (request.headers.get('x-access-code') ?? '').trim();
  if (!given || given.length > 200) return fail(401, 'bad-code');
  const holder = codeHolder(given);
  if (holder === undefined) return fail(503, 'not-configured');
  if (holder === null) return fail(401, 'bad-code');

  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) return fail(503, 'not-configured');

  // 2. Size and format.
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BYTES) return fail(413, 'too-large');
  if (!(request.headers.get('content-type') ?? '').startsWith('audio/wav')) return fail(415, 'bad-audio');
  const body = await readBody(request, MAX_BYTES);
  if (!body) return fail(413, 'too-large');
  const pcm = pcmOf(body);
  if (!pcm) return fail(415, 'bad-audio');
  const audioSec = pcm.byteLength / BYTES_PER_SEC;
  if (audioSec < MIN_SEC) return fail(422, 'too-short');
  if (audioSec > MAX_SEC) return fail(413, 'too-long');

  // 3. Azure.
  const log = (outcome: string) =>
    console.log(JSON.stringify({ fn: 'transcribe', holder, audioSec: round(audioSec), ms: Date.now() - started, outcome }));
  try {
    const result = summarize(await recognize(pcm, key, region), audioSec);
    log('ok');
    return reply(200, result);
  } catch (e) {
    const f = e instanceof SpeechFailure ? e : new SpeechFailure('speech-error', 502, String(e));
    // Azure's error text names the problem (quota, region, auth); keep the key out of it.
    const detail = f.message.split(key).join('***').slice(0, 300);
    log(`${f.code}: ${detail}`);
    return fail(f.status, f.code, detail);
  }
}
