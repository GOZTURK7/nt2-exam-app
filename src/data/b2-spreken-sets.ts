import type { SimSet } from '../types';
// Explicit .ts extensions so the media scripts (plain Node) can import this file too.
import { b2SprekenSimSets } from './b2-spreken-sim.ts';
import { examYears } from './b2-spreken-exam-tasks.ts';

// Full exams shown in the exam picker, in display order: Staatsexamens (newest first),
// then Oefenexamens. Single source of truth for the app and the media scripts.
export const b2SprekenSets: SimSet[] = [
  ...[...examYears]
    .sort((a, b) => b.year - a.year)
    .map((y): SimSet => ({ key: `examen-${y.year}`, kind: 'examen', title: `Examen ${y.year}`, tasks: y.tasks })),
  ...b2SprekenSimSets.filter((s) => s.kind === 'oefenexamen'),
];

// Single-part practice sets (Training Deel 3: 6 extra Deel 3 tasks in the exam format). Not in
// the exam picker: only complete exams belong there. Their tasks join the matching tasks of all
// exams in the practice per Deel (deelPractice.ts, CLAUDE.md FAZ 0d).
export const b2SprekenTrainingSets: SimSet[] = b2SprekenSimSets.filter((s) => s.kind === 'training');
