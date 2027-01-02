import type { SchrijfSet } from '../types';
// Explicit .ts extensions so the media scripts (plain Node) can import this file too.
import { schrijvenExamen2025 } from './b2-schrijven-examen-2025.ts';
import { schrijvenExamen2024 } from './b2-schrijven-examen-2024.ts';
import { schrijvenExamen2023 } from './b2-schrijven-examen-2023.ts';
import { schrijvenExamen2022 } from './b2-schrijven-examen-2022.ts';
import { schrijvenExamen2021 } from './b2-schrijven-examen-2021.ts';
import { schrijvenProefexamen6 } from './b2-schrijven-proefexamen-6.ts';
import { schrijvenProefexamen7 } from './b2-schrijven-proefexamen-7.ts';
import { schrijvenOefentaken } from './b2-schrijven-oefentaken.ts';

// Schrijven II (B2) practice exams, in display order (by number). Each is our own version of one
// exam year, in the current format: 10 tasks, one 100-minute timer (CLAUDE.md, 2026-12-24). The
// number is fixed for good and matches the spreken set of the same year (CLAUDE.md, 2026-12-31).
// Keys start with "schrijven-": the spreken sets already use "examen-2025".
// Proefexamen 6 and 7 have no year: extra exams in the current format, built from the tasks of the
// old voorbeeldexamens 2012–2017 (six tasks, 60 minutes; CLAUDE.md, 2026-12-31).
export const b2SchrijvenSets: SchrijfSet[] = [
  { key: 'schrijven-examen-2025', kind: 'examen', title: 'Proefexamen 1', basedOnYear: 2025, minutes: 100, tasks: schrijvenExamen2025 },
  { key: 'schrijven-examen-2024', kind: 'examen', title: 'Proefexamen 2', basedOnYear: 2024, minutes: 100, tasks: schrijvenExamen2024 },
  { key: 'schrijven-examen-2023', kind: 'examen', title: 'Proefexamen 3', basedOnYear: 2023, minutes: 100, tasks: schrijvenExamen2023 },
  { key: 'schrijven-examen-2022', kind: 'examen', title: 'Proefexamen 4', basedOnYear: 2022, minutes: 100, tasks: schrijvenExamen2022 },
  { key: 'schrijven-examen-2021', kind: 'examen', title: 'Proefexamen 5', basedOnYear: 2021, minutes: 100, tasks: schrijvenExamen2021 },
  { key: 'schrijven-proefexamen-6', kind: 'oefenexamen', title: 'Proefexamen 6', minutes: 100, tasks: schrijvenProefexamen6 },
  { key: 'schrijven-proefexamen-7', kind: 'oefenexamen', title: 'Proefexamen 7', minutes: 100, tasks: schrijvenProefexamen7 },
];

/** The extra tasks of the writing task practice (b2-schrijven-oefentaken.ts) as a set, for the
 *  scripts (server data, pictures) and the practice screen. Not an exam: not on the exam screen,
 *  no timer, no hand-in of the whole set. */
export const b2SchrijvenOefenSet: SchrijfSet = {
  key: 'schrijven-oefentaken', kind: 'training', title: 'Oefentaken', minutes: 0, tasks: schrijvenOefentaken,
};

/** Every set of writing tasks: the exams, then the extra tasks (for the scripts). */
export const b2SchrijvenTaskSets: SchrijfSet[] = [...b2SchrijvenSets, b2SchrijvenOefenSet];
