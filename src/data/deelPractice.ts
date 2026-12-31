import type { ExamSimTask, SimDeel, SimSet } from '../types';
import { b2SprekenSets, b2SprekenTrainingSets } from './b2-spreken-sets';
import { withMedia } from './simMedia';

// Practice per Deel (CLAUDE.md FAZ 0d): every task of one Deel from all full exams (for Deel 3
// also the Training Deel 3 set), one by one, in a shuffled order. The order is kept on the
// device (useProgressStore.practiceOrder) so the learner can continue where they stopped;
// "start again" shuffles anew.
// Recordings are saved under the practice key ('deel-1' …), apart from the exam sets, so
// practising never changes an exam's progress or its set evaluation.

export const PRACTICE_DEELS: SimDeel[] = ['Deel 1', 'Deel 2', 'Deel 3'];

/** 'Deel 1' → 'deel-1': progress, order and recordings of the practice. */
export const practiceKey = (deel: SimDeel): string => `deel-${deel.slice(-1)}`;

const POOL: Record<SimDeel, ExamSimTask[]> = { 'Deel 1': [], 'Deel 2': [], 'Deel 3': [] };
const SOURCE: Record<string, string> = {};
for (const set of [...b2SprekenSets, ...b2SprekenTrainingSets]) {
  set.tasks.forEach((t, i) => {
    SOURCE[t.id] = `${set.title} · ${i + 1}`;
    POOL[t.deel].push(withMedia(t));
  });
}

/** Where a task comes from, e.g. "Proefexamen 1 · 3" (set title and task number in the set). */
export const taskSource = (taskId: string): string => SOURCE[taskId] ?? '';

/** The tasks of a Deel in exam order (newest exam first, training sets last). */
export const practicePool = (deel: SimDeel): ExamSimTask[] => POOL[deel];

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * The practice set of a Deel. Uses the stored order when it still holds exactly the current
 * tasks; otherwise (first time, or the task data changed) a new shuffled order.
 */
export function practiceSet(deel: SimDeel, storedOrder?: string[]): SimSet {
  const pool = POOL[deel];
  const byId = new Map(pool.map((t) => [t.id, t]));
  const valid = !!storedOrder
    && storedOrder.length === pool.length
    && new Set(storedOrder).size === pool.length
    && storedOrder.every((id) => byId.has(id));
  const tasks = valid ? storedOrder.map((id) => byId.get(id)!) : shuffle(pool);
  return { key: practiceKey(deel), kind: 'training', title: `${deel} oefenen`, tasks };
}
