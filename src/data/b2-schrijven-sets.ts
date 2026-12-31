import type { SchrijfSet } from '../types';
// Explicit .ts extensions so the media scripts (plain Node) can import this file too.
import { schrijvenExamen2025 } from './b2-schrijven-examen-2025.ts';
import { schrijvenExamen2024 } from './b2-schrijven-examen-2024.ts';
import { schrijvenExamen2023 } from './b2-schrijven-examen-2023.ts';
import { schrijvenExamen2022 } from './b2-schrijven-examen-2022.ts';
import { schrijvenExamen2021 } from './b2-schrijven-examen-2021.ts';

// Schrijven II (B2) practice exams, in display order (newest first). Each is our own version of
// one exam year, in the current format: 10 tasks, one 100-minute timer (CLAUDE.md, 2026-12-24).
// Keys start with "schrijven-": the spreken sets already use "examen-2025".
export const b2SchrijvenSets: SchrijfSet[] = [
  { key: 'schrijven-examen-2025', kind: 'examen', title: 'Examen 2025', minutes: 100, tasks: schrijvenExamen2025 },
  { key: 'schrijven-examen-2024', kind: 'examen', title: 'Examen 2024', minutes: 100, tasks: schrijvenExamen2024 },
  { key: 'schrijven-examen-2023', kind: 'examen', title: 'Examen 2023', minutes: 100, tasks: schrijvenExamen2023 },
  { key: 'schrijven-examen-2022', kind: 'examen', title: 'Examen 2022', minutes: 100, tasks: schrijvenExamen2022 },
  { key: 'schrijven-examen-2021', kind: 'examen', title: 'Examen 2021', minutes: 100, tasks: schrijvenExamen2021 },
];
