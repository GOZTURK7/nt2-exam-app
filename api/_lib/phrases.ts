// Phrase list for Azure's speech recognizer (FAZ 0c).
//
// In the first test (2026-12-19) "Het ziet er heel goed uit" came back as "Het Dieter heel
// goed": a learner's accent plus a short, fast phrase. A phrase list makes the recognizer more
// willing to hear these words when the sound allows it. It does not correct grammar: a wrong
// article or word order still comes through as spoken (to be checked in the verbatim test).
//
// The list per recording: the words of the task itself (instruction, the other person's line,
// pictures, table), then fixed phrases learners use in every task.
import { LEARNER_PHRASES, type ServerTask } from './tasks.js';

/** Common B2 speaking phrases, beyond the study list (LEARNER_PHRASES). */
const COMMON_PHRASES = [
  'het ziet er goed uit',
  'het ziet er heel goed uit',
  'het ziet er',
  'ziet er',
  'ik vind',
  'ik denk',
  'volgens mij',
  'bijvoorbeeld',
  'daarnaast',
  'bovendien',
  'kortom',
  'tot slot',
  'ten slotte',
  'ten opzichte van',
  'in tegenstelling tot',
  'op het plaatje',
  'op de foto',
  'in de grafiek',
  'in de tabel',
  'procent',
  'eigenlijk',
  'natuurlijk',
  'misschien',
  'dat klopt',
  'dat is waar',
  'ik ben het met u eens',
  'ik ben het niet met u eens',
  'ik heb een vraag',
  'zou u',
  'kunt u',
  'zou je',
  'kun je',
  'goedemiddag',
  'goedemorgen',
];

/** Dutch words of 5+ letters that say nothing about a task's topic; they would only take slots. */
const SKIP = new Set([
  'omdat', 'worden', 'wordt', 'hebben', 'heeft', 'kunnen', 'moeten', 'zouden', 'welke', 'waarom',
  'jullie', 'andere', 'zoals', 'tussen', 'onder', 'boven', 'tegen', 'achter', 'naast', 'eerst',
  'daarna', 'terwijl', 'wanneer', 'alleen', 'steeds', 'graag', 'minuten', 'seconden', 'minuut',
  'plaatje', 'plaatjes', 'vertel', 'vertelt', 'beschrijf', 'iemand', 'dingen', 'hierbij', 'waarbij',
  'waarin', 'daarbij', 'zodat', 'hiervan', 'erover', 'bijvoorbeeld',
]);

const MAX_TASK_WORDS = 60;
const MAX_TOTAL = 300; // Azure takes up to 500 phrases; a short list keeps the boost focused

const PICTURE_PREFIX = /^(?:Plaatje|Stap)\s*\d+\s*(\([^)]*\))?\s*:\s*/i; // as scripts/media/sets.mjs

/** The words of the task as the candidate saw and heard it, in order, without repeats. */
export function taskWords(task: ServerTask): string[] {
  const sources = [
    task.topic,
    task.instructionNl,
    task.promptNl ?? '',
    ...task.imageLabels.map((l) => l.replace(PICTURE_PREFIX, '')),
    task.tableData ?? '',
  ];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const src of sources) {
    for (const m of src.matchAll(/\p{L}+(?:-\p{L}+)*/gu)) {
      const w = m[0].toLowerCase();
      if (w.length < 5 || SKIP.has(w) || seen.has(w)) continue;
      seen.add(w);
      out.push(w);
      if (out.length >= MAX_TASK_WORDS) return out;
    }
  }
  return out;
}

/** The phrase list for one recording: task words first, then the common phrases. */
export function phraseList(task: ServerTask | undefined): string[] {
  const all = [...(task ? taskWords(task) : []), ...COMMON_PHRASES, ...LEARNER_PHRASES];
  return [...new Set(all)].slice(0, MAX_TOTAL);
}
