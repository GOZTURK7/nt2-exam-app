import type { SimSet } from '../types';
// Explicit .ts extensions so the media scripts (plain Node) can import this file too.
import { b2SprekenSimSets } from './b2-spreken-sim.ts';
import { examYears } from './b2-spreken-exam-tasks.ts';

// All B2 spreken simulation sets, in display order: Staatsexamens (newest first),
// then Oefenexamens, then Training. Single source of truth for the app and the scripts.
export const b2SprekenSets: SimSet[] = [
  ...[...examYears]
    .sort((a, b) => b.year - a.year)
    .map((y): SimSet => ({ key: `examen-${y.year}`, kind: 'examen', title: `Examen ${y.year}`, tasks: y.tasks })),
  ...b2SprekenSimSets.filter((s) => s.kind === 'oefenexamen'),
  ...b2SprekenSimSets.filter((s) => s.kind === 'training'),
];
