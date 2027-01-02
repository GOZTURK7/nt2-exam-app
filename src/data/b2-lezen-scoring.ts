// Lezen II (B2): points → estimated score (docs/lezen-rubric.md §4).
// One point per question, scored on the device: no server, no AI, no cost.

/**
 * The average of the official 2023, 2024 and 2025 tables (36 questions each), rounded
 * (user decision 2027-01-02: one common table for every set). 23 → 505: the pass mark
 * (the average is 504.7 at 23 and 497.7 at 22). Index = points.
 */
export const lezenVaardigheidsTable: readonly number[] = [
  222, 285, 322, 349, 367, 381, 393, 403, 411, 419,
  426, 433, 440, 446, 452, 458, 463, 469, 475, 480,
  486, 492, 498, 505, 511, 518, 525, 533, 542, 552,
  563, 576, 592, 613, 642, 685, 766,
];

/** The lowest total whose estimated score is 500 (B2 passed): 23 of 36. */
export const LEZEN_PASS_TOTAL = lezenVaardigheidsTable.findIndex((v) => v >= 500);
export const LEZEN_MAX = lezenVaardigheidsTable.length - 1; // 36
