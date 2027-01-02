import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LezenSet } from '../types';
import { LEZEN_MAX, lezenVaardigheidsTable } from '../data/b2-lezen-scoring';

/**
 * Reading exams on the device (localStorage `nt2-lezen`): one attempt per set, and a result for
 * every attempt handed in. Scoring is done here, one point per right option (docs/lezen-rubric.md):
 * no server, no AI, no access code.
 * The timer counts only while the exam screen is open (`usedMs`), as in the writing exam: the app
 * lets a learner stop and come back, the real exam does not.
 */
export interface LezenAttempt {
  answers: Record<string, number>;   // questionId → chosen option (0 = A)
  usedMs: number;
  startedAt: number;
  finishedAt?: number;
  /** Finished because the time ran out. */
  timeUp?: boolean;
}

/** A handed-in attempt as it was: its answers and its score. Restarting a set keeps it. */
export interface LezenResult {
  id: string;                        // `${setKey}:${startedAt}`
  setKey: string;
  startedAt: number;
  handedInAt: number;
  usedMs: number;
  timeUp: boolean;
  answers: Record<string, number>;
  /** Right answers, of `total` questions. */
  correct: number;
  total: number;
}

interface LezenStore {
  attempts: Record<string, LezenAttempt>;
  results: LezenResult[];
  /** A new attempt: earlier answers are dropped (results stay). */
  start: (setKey: string) => void;
  choose: (setKey: string, questionId: string, option: number) => void;
  setUsed: (setKey: string, usedMs: number) => void;
  finish: (set: LezenSet, timeUp?: boolean) => void;
}

export const lezenResultId = (setKey: string, startedAt: number) => `${setKey}:${startedAt}`;

/** Right answers in these answers. An unanswered question is wrong, as in the exam. */
export function countCorrect(set: LezenSet, answers: Record<string, number>) {
  let n = 0;
  for (const t of set.texts) for (const q of t.questions) if (answers[q.id] === q.answer) n++;
  return n;
}

/** The estimated vaardigheidsscore of a number of right answers (common table, 36 questions). */
export const lezenEstimate = (correct: number) =>
  lezenVaardigheidsTable[Math.max(0, Math.min(LEZEN_MAX, correct))];

export const useLezenStore = create<LezenStore>()(
  persist(
    (set) => ({
      attempts: {},
      results: [],
      start: (setKey) => set((s) => ({
        attempts: { ...s.attempts, [setKey]: { answers: {}, usedMs: 0, startedAt: Date.now() } },
      })),
      choose: (setKey, questionId, option) => set((s) => {
        const a = s.attempts[setKey];
        if (!a || a.finishedAt) return s;
        return { attempts: { ...s.attempts, [setKey]: { ...a, answers: { ...a.answers, [questionId]: option } } } };
      }),
      setUsed: (setKey, usedMs) => set((s) => {
        const a = s.attempts[setKey];
        if (!a || a.finishedAt) return s;
        return { attempts: { ...s.attempts, [setKey]: { ...a, usedMs } } };
      }),
      finish: (lezenSet, timeUp = false) => set((s) => {
        const a = s.attempts[lezenSet.key];
        if (!a || a.finishedAt) return s;
        const handedInAt = Date.now();
        const total = lezenSet.texts.reduce((n, t) => n + t.questions.length, 0);
        const result: LezenResult = {
          id: lezenResultId(lezenSet.key, a.startedAt),
          setKey: lezenSet.key,
          startedAt: a.startedAt,
          handedInAt,
          usedMs: a.usedMs,
          timeUp,
          answers: { ...a.answers },
          correct: countCorrect(lezenSet, a.answers),
          total,
        };
        return {
          attempts: { ...s.attempts, [lezenSet.key]: { ...a, finishedAt: handedInAt, timeUp } },
          results: [...s.results.filter((r) => r.id !== result.id), result],
        };
      }),
    }),
    { name: 'nt2-lezen' },
  ),
);
