import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SchrijfTaskType } from '../types';

/**
 * The writing task practice on the device (localStorage `nt2-schrijven-oefenen`), apart from the
 * exam attempts (useSchrijvenStore). Scores are not kept here: they are in the shared score cache
 * (useSchrijfEvalStore.scores, key = task + model + text), so the same answer is never sent twice.
 * - `order`: the shuffled order of each type, kept so the learner continues where they stopped.
 * - `round`: when the current round of a type began ("shuffle and start again"). A task counts
 *   as done in this round when its newest handed-in answer is from after that moment.
 * - `tasks`: per task the answer being written (`draft`) and the handed-in answers, newest first.
 */
export interface PracticeAttempt { text: string; at: number }
export interface PracticeTaskState { draft?: string; attempts: PracticeAttempt[] }

/** Handed-in answers kept per task (as in speaking: the last 3 recordings per task). */
const KEEP = 3;

interface SchrijfOefenStore {
  order: Partial<Record<SchrijfTaskType, string[]>>;
  round: Partial<Record<SchrijfTaskType, number>>;
  tasks: Record<string, PracticeTaskState>;
  setOrder: (type: SchrijfTaskType, ids: string[]) => void;
  /** A new round: a new order, and every task is written again from an empty field. */
  newRound: (type: SchrijfTaskType, ids: string[]) => void;
  setDraft: (taskId: string, text: string) => void;
  /** Hands in the draft: it becomes the newest answer and can no longer change. */
  handIn: (taskId: string) => void;
  /** Writes the task again: an empty field; the handed-in answers stay. */
  rewrite: (taskId: string) => void;
}

export const useSchrijfOefenStore = create<SchrijfOefenStore>()(
  persist(
    (set) => ({
      order: {},
      round: {},
      tasks: {},
      setOrder: (type, ids) => set((s) => ({ order: { ...s.order, [type]: ids } })),
      newRound: (type, ids) => set((s) => {
        const tasks = { ...s.tasks };
        for (const id of ids) if (tasks[id]) tasks[id] = { ...tasks[id], draft: undefined };
        return { order: { ...s.order, [type]: ids }, round: { ...s.round, [type]: Date.now() }, tasks };
      }),
      setDraft: (taskId, text) => set((s) => {
        const t = s.tasks[taskId] ?? { attempts: [] };
        return { tasks: { ...s.tasks, [taskId]: { ...t, draft: text } } };
      }),
      handIn: (taskId) => set((s) => {
        const t = s.tasks[taskId];
        const text = t?.draft ?? '';
        if (!t || !text.trim()) return s;
        const attempts = [{ text, at: Date.now() }, ...t.attempts].slice(0, KEEP);
        return { tasks: { ...s.tasks, [taskId]: { attempts } } };
      }),
      rewrite: (taskId) => set((s) => {
        const t = s.tasks[taskId] ?? { attempts: [] };
        return { tasks: { ...s.tasks, [taskId]: { ...t, draft: '' } } };
      }),
    }),
    { name: 'nt2-schrijven-oefenen' },
  ),
);

/** The answer handed in during this round, or null while the task is still to be written. */
export function handedIn(t: PracticeTaskState | undefined, roundStart = 0): PracticeAttempt | null {
  if (!t || t.draft !== undefined) return null;
  const a = t.attempts[0];
  return a && a.at >= roundStart ? a : null;
}

/** Done in this round: an answer was handed in after the round began (also while rewriting). */
export const doneInRound = (t: PracticeTaskState | undefined, roundStart = 0) =>
  !!t?.attempts[0] && t.attempts[0].at >= roundStart;
