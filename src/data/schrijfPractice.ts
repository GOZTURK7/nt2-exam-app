import type { SchrijfTask, SchrijfTaskType } from '../types';
// Explicit .ts extensions so the scripts (plain Node) can import this file too.
import { b2SchrijvenOefenSet, b2SchrijvenSets } from './b2-schrijven-sets.ts';

// Writing task practice (user decision 2026-12-31, the counterpart of the speaking practice per
// Deel): every task of one type from all writing exams, plus the extra tasks, one by one in a
// shuffled order. No timer (the exam has one timer for all tasks, none per task) and no 500-scale
// estimate (that exists only for a full exam); each task is scored on its own, with a tap.
// Answers are kept apart from the exam attempts (useSchrijfOefenStore), so practising never
// changes an exam.

export const PRACTICE_TYPES: SchrijfTaskType[] = ['aanvullen', 'tussenvoegen', 'korte-tekst', 'middellange-tekst'];

export const PRACTICE_GROUP: Record<SchrijfTaskType, { nrs: string; tr: string; en: string }> = {
  aanvullen: { nrs: '1–4', tr: 'Cümle tamamlama', en: 'Finishing sentences' },
  tussenvoegen: { nrs: '5–7', tr: 'Araya cümle', en: 'Missing sentences' },
  'korte-tekst': { nrs: '8', tr: 'Kısa metin', en: 'Short text' },
  'middellange-tekst': { nrs: '9–10', tr: 'Metin', en: 'Longer text' },
};

const POOL: Record<SchrijfTaskType, SchrijfTask[]> = { aanvullen: [], tussenvoegen: [], 'korte-tekst': [], 'middellange-tekst': [] };
const SOURCE: Record<string, { set: string; nr: number } | null> = {};
for (const set of b2SchrijvenSets) {
  for (const t of set.tasks) {
    SOURCE[t.id] = { set: set.title, nr: t.nr };
    POOL[t.type].push(t);
  }
}
for (const t of b2SchrijvenOefenSet.tasks) {
  SOURCE[t.id] = null;
  POOL[t.type].push(t);
}

/** Where a task comes from: "Proefexamen 3 · 2", or "Ek görev" for an extra task. */
export const schrijfTaskSource = (taskId: string, lang: 'tr' | 'en'): string => {
  const s = SOURCE[taskId];
  if (s) return `${s.set} · ${s.nr}`;
  return lang === 'tr' ? 'Ek görev' : 'Extra task';
};

export const isExtraTask = (taskId: string) => SOURCE[taskId] === null;

/** The tasks of a type in exam order (Proefexamen 1 first, the extra tasks last). */
export const schrijfPracticePool = (type: SchrijfTaskType): SchrijfTask[] => POOL[type];

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A new shuffled order of a type's task ids. */
export const shuffledOrder = (type: SchrijfTaskType): string[] => shuffle(POOL[type].map((t) => t.id));

/**
 * The practice tasks of a type. Uses the stored order when it still holds exactly the current
 * tasks; otherwise (first time, or the task data changed) a new shuffled order.
 */
export function schrijfPracticeTasks(type: SchrijfTaskType, storedOrder?: string[]): SchrijfTask[] {
  const pool = POOL[type];
  const byId = new Map(pool.map((t) => [t.id, t]));
  const valid = !!storedOrder
    && storedOrder.length === pool.length
    && new Set(storedOrder).size === pool.length
    && storedOrder.every((id) => byId.has(id));
  return (valid ? storedOrder : shuffledOrder(type)).map((id) => byId.get(id)!);
}
