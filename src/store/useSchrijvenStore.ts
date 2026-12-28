import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * One writing exam attempt per set, kept on the device (localStorage `nt2-schrijven`).
 * The timer counts only while the exam screen is open (`usedMs`): leaving the screen pauses it.
 * The real exam has no pause; the app does, so a learner can stop and come back.
 */
export interface SchrijfAttempt {
  answers: Record<string, string>;   // taskId → text
  usedMs: number;
  startedAt: number;
  finishedAt?: number;
  /** Finished because the time ran out. */
  timeUp?: boolean;
}

interface SchrijvenStore {
  attempts: Record<string, SchrijfAttempt>;
  /** A new attempt: earlier answers are dropped. */
  start: (setKey: string) => void;
  /** A new attempt that starts with these answers (admin: ready-made answers for a test). */
  startWith: (setKey: string, answers: Record<string, string>) => void;
  setAnswer: (setKey: string, taskId: string, text: string) => void;
  setUsed: (setKey: string, usedMs: number) => void;
  finish: (setKey: string, timeUp?: boolean) => void;
}

export const useSchrijvenStore = create<SchrijvenStore>()(
  persist(
    (set) => ({
      attempts: {},
      start: (setKey) => set((s) => ({
        attempts: { ...s.attempts, [setKey]: { answers: {}, usedMs: 0, startedAt: Date.now() } },
      })),
      startWith: (setKey, answers) => set((s) => ({
        attempts: { ...s.attempts, [setKey]: { answers: { ...answers }, usedMs: 0, startedAt: Date.now() } },
      })),
      setAnswer: (setKey, taskId, text) => set((s) => {
        const a = s.attempts[setKey];
        if (!a || a.finishedAt) return s;
        return { attempts: { ...s.attempts, [setKey]: { ...a, answers: { ...a.answers, [taskId]: text } } } };
      }),
      setUsed: (setKey, usedMs) => set((s) => {
        const a = s.attempts[setKey];
        if (!a || a.finishedAt) return s;
        return { attempts: { ...s.attempts, [setKey]: { ...a, usedMs } } };
      }),
      finish: (setKey, timeUp = false) => set((s) => {
        const a = s.attempts[setKey];
        if (!a || a.finishedAt) return s;
        return { attempts: { ...s.attempts, [setKey]: { ...a, finishedAt: Date.now(), timeUp } } };
      }),
    }),
    { name: 'nt2-schrijven' },
  ),
);

/** Words as the exam counts them: anything between spaces. */
export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
