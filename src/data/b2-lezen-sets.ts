import type { LezenSet } from '../types';
// Explicit .ts extensions so plain Node scripts can import this file too.
import { lezenExamen2025 } from './b2-lezen-examen-2025.ts';

// Lezen II (B2) practice exams, in display order (by number). Each is our own version of one exam
// year: six texts on other topics, 36 questions, one 100-minute timer (CLAUDE.md, 2027-01-02). The
// number matches the spreken and schrijven set of the same year (CLAUDE.md, 2026-12-31).
// Keys start with "lezen-": the spreken sets already use "examen-2025".
export const b2LezenSets: LezenSet[] = [
  { key: 'lezen-examen-2025', kind: 'examen', title: 'Proefexamen 1', basedOnYear: 2025, minutes: 100, texts: lezenExamen2025 },
];
