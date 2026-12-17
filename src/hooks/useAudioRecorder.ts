import { useState, useRef, useCallback } from 'react';

export type RecordingState = 'idle' | 'recording' | 'stopped';

export interface RecordingResult {
  blob: Blob;
  durationMs: number;
}

interface UseAudioRecorder {
  recordingState: RecordingState;
  audioUrl: string | null;
  error: string | null;
  /** Acquire the mic stream. Call directly from a user gesture (iOS Safari). */
  prepare: () => Promise<boolean>;
  start: () => Promise<boolean>;
  /** Stops the recording; resolves with the audio once the recorder has finished (null if nothing was recording). */
  stop: () => Promise<RecordingResult | null>;
  /** Clears the result; a recording still running is stopped and thrown away. */
  reset: () => void;
  cleanup: () => void;
}

// One recording: its own chunks and flags, so a stopped recorder that finishes late
// cannot mix into the next one.
interface Session {
  recorder: MediaRecorder;
  chunks: Blob[];
  startedAt: number;
  discard: boolean;
  resolveStop: ((r: RecordingResult | null) => void) | null;
}

export function useAudioRecorder(): UseAudioRecorder {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sessionRef = useRef<Session | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);

  const acquireStream = async (): Promise<MediaStream> => {
    const existing = streamRef.current;
    if (existing && existing.getAudioTracks().some((t) => t.readyState === 'live')) {
      return existing;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw Object.assign(new Error('getUserMedia unavailable'), { name: 'Unsupported' });
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    return stream;
  };

  const fail = (e: unknown) => {
    const name = e instanceof Error ? e.name : 'Unknown';
    console.error('[useAudioRecorder]', e);
    setError(name);
    setRecordingState('idle');
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    return false;
  };

  // Stops a running recorder without keeping its audio.
  const discardRunning = () => {
    const session = sessionRef.current;
    if (session?.recorder.state === 'recording') {
      session.discard = true;
      session.recorder.stop();
    }
  };

  const prepare = useCallback(async (): Promise<boolean> => {
    setError(null);
    try {
      await acquireStream();
      return true;
    } catch (e) {
      return fail(e);
    }
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    setError(null);
    setAudioUrl(null);
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }

    try {
      if (typeof MediaRecorder === 'undefined') {
        throw Object.assign(new Error('MediaRecorder unavailable'), { name: 'Unsupported' });
      }
      const stream = await acquireStream();
      const recorder = new MediaRecorder(stream);
      const session: Session = { recorder, chunks: [], startedAt: 0, discard: false, resolveStop: null };
      sessionRef.current = session;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) session.chunks.push(e.data);
      };

      recorder.onstop = () => {
        const durationMs = Math.round(performance.now() - session.startedAt);
        stream.getTracks().forEach((t) => t.stop());
        if (streamRef.current === stream) streamRef.current = null;
        const resolve = session.resolveStop;
        session.resolveStop = null;
        if (session.discard) {
          resolve?.(null);
          return;
        }
        // Use the browser's real format (iOS Safari records audio/mp4, not webm)
        const type = recorder.mimeType || session.chunks[0]?.type || 'audio/mp4';
        const blob = new Blob(session.chunks, { type });
        if (sessionRef.current === session) {
          const url = URL.createObjectURL(blob);
          urlRef.current = url;
          setAudioUrl(url);
        }
        resolve?.({ blob, durationMs });
      };

      recorder.start();
      session.startedAt = performance.now();
      setRecordingState('recording');
      return true;
    } catch (e) {
      return fail(e);
    }
  }, []);

  const stop = useCallback((): Promise<RecordingResult | null> => {
    const session = sessionRef.current;
    if (session?.recorder.state !== 'recording') return Promise.resolve(null);
    return new Promise((resolve) => {
      session.resolveStop = resolve;
      session.recorder.stop();
      setRecordingState('stopped');
    });
  }, []);

  const reset = useCallback(() => {
    if (sessionRef.current?.recorder.state === 'recording') {
      discardRunning();
    } else {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setAudioUrl(null);
    setRecordingState('idle');
    setError(null);
  }, []);

  const cleanup = useCallback(() => {
    discardRunning();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setAudioUrl(null);
    setRecordingState('idle');
    setError(null);
  }, []);

  return { recordingState, audioUrl, error, prepare, start, stop, reset, cleanup };
}
