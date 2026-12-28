import type { SchrijfTaskType } from '../types';

// The writing criteria per kind of task, for the screens. The same table as the server's
// (api/_lib/schrijfRubric.ts → SCHRIJF_CRITERIA); the app does not import that file, so the
// examiner instructions stay out of the app bundle. docs/schrijven-rubric.md §1.

export type SchrijfKind = 'zin' | 'kort' | 'middel';
export type SchrijfCriterionKey =
  | 'adequaatheid' | 'grammatica' | 'spelling' | 'samenhang' | 'woordgebruik' | 'opbouw' | 'tekstverzorging';

export const kindOfType = (t: SchrijfTaskType): SchrijfKind =>
  t === 'korte-tekst' ? 'kort' : t === 'middellange-tekst' ? 'middel' : 'zin';

export const SCHRIJF_CRITERIA: Record<SchrijfKind, { key: SchrijfCriterionKey; max: number }[]> = {
  zin: [
    { key: 'adequaatheid', max: 1 },
    { key: 'grammatica', max: 1 },
  ],
  kort: [
    { key: 'adequaatheid', max: 3 },
    { key: 'grammatica', max: 2 },
    { key: 'spelling', max: 1 },
    { key: 'samenhang', max: 1 },
    { key: 'woordgebruik', max: 1 },
    { key: 'opbouw', max: 1 },
    { key: 'tekstverzorging', max: 1 },
  ],
  middel: [
    { key: 'adequaatheid', max: 5 },
    { key: 'grammatica', max: 2 },
    { key: 'spelling', max: 2 },
    { key: 'samenhang', max: 2 },
    { key: 'woordgebruik', max: 2 },
    { key: 'opbouw', max: 2 },
    { key: 'tekstverzorging', max: 2 },
  ],
};

/** The order of the criteria in a summary: content first, then form (as in the official model). */
export const CRITERION_ORDER: SchrijfCriterionKey[] = [
  'adequaatheid', 'samenhang', 'woordgebruik', 'opbouw', 'grammatica', 'spelling', 'tekstverzorging',
];

/** The official Dutch name, with a short gloss in the interface language. */
export const CRITERION_LABEL: Record<SchrijfCriterionKey, { nl: string; tr: string; en: string }> = {
  adequaatheid: { nl: 'Adequaatheid', tr: 'göreve uygunluk', en: 'fit to the task' },
  grammatica: { nl: 'Grammatica', tr: 'dilbilgisi', en: 'grammar' },
  spelling: { nl: 'Spelling', tr: 'yazım', en: 'spelling' },
  samenhang: { nl: 'Samenhang', tr: 'cümleler arası bağ', en: 'links between sentences' },
  woordgebruik: { nl: 'Woordgebruik', tr: 'kelime seçimi', en: 'word choice' },
  opbouw: { nl: 'Opbouw', tr: 'metnin düzeni', en: 'structure' },
  tekstverzorging: { nl: 'Tekstverzorging', tr: 'düzen ve noktalama', en: 'layout and punctuation' },
};
