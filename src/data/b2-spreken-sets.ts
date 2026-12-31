import type { SimSet } from '../types';
// Explicit .ts extensions so the media scripts (plain Node) can import this file too.
import { b2SprekenSimSets } from './b2-spreken-sim.ts';
import { examYears } from './b2-spreken-exam-tasks.ts';

// Proefexamen number per exam year. Fixed for good: progress lives under the key, and a new set
// takes the next free number (CLAUDE.md, 2026-12-31). Oefenexamen 1 and 2 are Proefexamen 6 and 7.
const NUMBER_BY_YEAR: Record<number, number> = { 2025: 1, 2024: 2, 2023: 3, 2022: 4, 2021: 5 };

// Full exams shown in the exam picker, in display order (by number). Single source of truth for
// the app and the media scripts.
export const b2SprekenSets: SimSet[] = [
  ...examYears.map((y): SimSet => {
    const nr = NUMBER_BY_YEAR[y.year];
    if (!nr) throw new Error(`No Proefexamen number for ${y.year}`);
    return { key: `examen-${y.year}`, kind: 'examen', title: `Proefexamen ${nr}`, basedOnYear: y.year, tasks: y.tasks };
  }),
  ...b2SprekenSimSets.filter((s) => s.kind === 'oefenexamen'),
].sort((a, b) => Number(a.title.replace(/\D/g, '')) - Number(b.title.replace(/\D/g, '')));

// Single-part practice sets (Training Deel 3: 6 extra Deel 3 tasks in the exam format). Not in
// the exam picker: only complete exams belong there. Their tasks join the matching tasks of all
// exams in the practice per Deel (deelPractice.ts, CLAUDE.md FAZ 0d).
export const b2SprekenTrainingSets: SimSet[] = b2SprekenSimSets.filter((s) => s.kind === 'training');
