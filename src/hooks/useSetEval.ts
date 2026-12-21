import { useCallback, useEffect, useState } from 'react';
import type { SetEvalResult, SimSet } from '../types';
import { listSetResults, type EvalError } from '../services/evalService';
import { currentSetResult, startSetEval, subscribeSetEval, type SetEvalState } from '../services/setEvalService';

export interface SetEval {
  /** The set as it stands: from the running evaluation, otherwise from the device. */
  result: SetEvalResult | null;
  running: boolean;
  currentTaskId: string | null;
  /** Tasks the running evaluation sends, and how many are finished. */
  planned: number;
  finished: number;
  error: EvalError | null;
  /** The set's earlier evaluations on this device, oldest first. */
  history: SetEvalResult[];
  /** Reads the set again from the device (after a new recording or a single-task score). */
  refresh: () => void;
  /** `rescoreOutdated`: admin only, also score again what older instructions scored. */
  start: (lang: 'tr' | 'en', rescoreOutdated?: boolean) => void;
}

/**
 * Tasks that failed in the last run are not on the device (only scores are), so the device
 * would show them as not evaluated yet. Carry the failure over while the recording is the same.
 */
function withRunErrors(device: SetEvalResult | null, run: SetEvalResult | null): SetEvalResult | null {
  if (!device || !run || run.setKey !== device.setKey) return device;
  const failed = new Map(run.tasks.filter((t) => t.status === 'error').map((t) => [t.recordingId, t]));
  if (failed.size === 0) return device;
  return {
    ...device,
    tasks: device.tasks.map((t) => (t.status === 'not-evaluated' && failed.has(t.recordingId) ? failed.get(t.recordingId)! : t)),
  };
}

/** Follows the evaluation of one set; a run keeps going when the screen is left. */
export function useSetEval(set: SimSet | null): SetEval {
  const [state, setState] = useState<SetEvalState | null>(null);
  const [known, setKnown] = useState<SetEvalResult | null>(null);
  const [history, setHistory] = useState<{ key: string; items: SetEvalResult[] } | null>(null);
  const key = set?.key ?? null;

  const refresh = useCallback(() => {
    if (!set) return;
    currentSetResult(set)
      .then((r) => setKnown((prev) => (r.setKey === set.key ? r : prev)))
      .catch((e) => console.error('[useSetEval] reading the set failed', e));
    listSetResults(set.key)
      .then((items) => setHistory({ key: set.key, items }))
      .catch((e) => console.error('[useSetEval] reading the history failed', e));
  }, [set]);

  useEffect(() => {
    setKnown(null);
    setState(null);
    setHistory(null);
    if (!key) return;
    return subscribeSetEval(key, setState);
  }, [key]);

  // When a run ends (and on first load), read the set from the device.
  const running = state?.running ?? false;
  useEffect(() => { if (!running) refresh(); }, [running, refresh]);

  const start = useCallback((lang: 'tr' | 'en', rescoreOutdated = false) => { if (set) startSetEval(set, lang, rescoreOutdated); }, [set]);

  const deviceResult = known?.setKey === key ? known : null;
  return {
    result: running ? state?.result ?? deviceResult : withRunErrors(deviceResult, state?.result ?? null),
    running,
    currentTaskId: state?.currentTaskId ?? null,
    planned: state?.planned ?? 0,
    finished: state?.finished ?? 0,
    error: state?.error ?? null,
    history: history?.key === key ? history.items : [],
    refresh,
    start,
  };
}
