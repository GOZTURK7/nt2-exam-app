import { useState, useRef, useCallback } from 'react';

export type RecordingState = 'idle' | 'recording' | 'stopped';

interface UseAudioRecorder {
  recordingState: RecordingState;
  audioUrl: string | null;
  error: string | null;
  /** Acquire the mic stream. Call directly from a user gesture (iOS Safari). */
  prepare: () => Promise<boolean>;
  start: () => Promise<boolean>;
  stop: () => void;
  reset: () => void;
  cleanup: () => void;
}

export function useAudioRecorder(): UseAudioRecorder {
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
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
    chunksRef.current = [];

    try {
      if (typeof MediaRecorder === 'undefined') {
        throw Object.assign(new Error('MediaRecorder unavailable'), { name: 'Unsupported' });
      }
      const stream = await acquireStream();
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        // Use the browser's real format (iOS Safari records audio/mp4, not webm)
        const type = recorder.mimeType || chunksRef.current[0]?.type || 'audio/mp4';
        const blob = new Blob(chunksRef.current, { type });
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        if (streamRef.current === stream) streamRef.current = null;
      };

      recorder.start();
      setRecordingState('recording');
      return true;
    } catch (e) {
      return fail(e);
    }
  }, []);

  const stop = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      setRecordingState('stopped');
    }
  }, []);

  const reset = useCallback(() => {
    if (mediaRecorderRef.current?.state !== 'recording') {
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
