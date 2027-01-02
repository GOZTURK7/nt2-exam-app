export type Level = 'B1' | 'B2';
export type Skill = 'spreken' | 'schrijven' | 'lezen' | 'luisteren';
export type SupportedLanguage = 'tr' | 'en' | string;

export interface Word {
  id: string;
  nl: string;
  translations: Record<SupportedLanguage, string>;
  context: string;
  examples?: string[];
  category: string;
  isConcreteWord: boolean;
}

export interface Phrase {
  id: string;
  nl: string;
  translations: Record<SupportedLanguage, string>;
  examples?: string[];
}

export interface ExamTask {
  id: string;
  type: 'audio' | 'text' | 'multiple-choice';
  instructionTranslations: Record<SupportedLanguage, string>;
  durationSeconds?: number;
  prepSeconds?: number;
  maxWords?: number;
  imageUrls?: string[];
}

/**
 * A short speaking task built on a few of the program's words (the speaking step of a day's
 * lesson). No transcription, no score: the learner listens back and marks the words used.
 * Data: src/data/b2-spreken-word-tasks.ts; the day it belongs to: computeDays (schedule.ts).
 */
export interface WordTask {
  id: string;               // wt_{level}_{skill}_{NNN}
  topicNl: string;          // short title, e.g. "Mijn ochtend"
  situationNl: string;      // the task, read aloud (npm run audio:generate kelime-gorevleri)
  translations: { tr: string; en: string };
  targetWords: string[];    // Word ids (3–6; a Deel 3 presentation up to 7) the task makes the learner use
  deel: 1 | 2 | 3;          // exam part it is modelled on; sets the timing (as in the exam)
  prepSeconds: number;
  speakSeconds: number;
  imageLabels?: string[];   // what each picture shows (npm run images:prompts kelime-gorevleri)
  imageUrls?: string[];     // filled in by withWordTaskMedia; a missing picture stays undefined
  tableData?: string;       // Deel 3: a table drawn by the app (formats: src/lib/parseTable.ts)
  modelAnswer: string;      // uses every target word
  audioInstrUrl?: string;   // filled in by withWordTaskMedia
}

export interface ProgramDay {
  dayNumber: number;
  titleTranslations: Record<SupportedLanguage, string>;
  examType: string;
  vocabulary: Word[];
  functionalPhrases: Phrase[];
  /** Speaking tasks on this day's words; when there are none, examTask is used. */
  wordTasks: WordTask[];
  examTask: ExamTask;
}

export interface ReadingQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'open';
  options?: string[];
  answer: string;
}

export interface ReadingText {
  id: string;
  year: number;
  title: string;
  text: string;
  level: Level;
  theme: string;
  questions?: ReadingQuestion[];
}

export interface SkillContent {
  words: Word[];
  phrases: Phrase[];
  texts?: ReadingText[];
  wordTasks?: WordTask[];
}

export interface ExamContent {
  version: string;
  B1: Record<Skill, SkillContent>;
  B2: Record<Skill, SkillContent>;
}

export interface SRSCard {
  wordId: string;
  interval: number;
  easeFactor: number;
  repetitions: number;
  nextReviewMs: number;
  lastRating: 0 | 1 | 2 | 3 | 4;
  phase: 'new' | 'learning' | 'review';
}

export type SimDeel = 'Deel 1' | 'Deel 2' | 'Deel 3';

/** A simulation answer saved on the device (IndexedDB `nt2-sim`), see simRecordingService.ts. */
export interface SimRecording {
  id: string;          // `${setKey}/${taskId}/${createdAt}`
  setKey: string;      // SimSet.key
  taskId: string;      // ExamSimTask.id
  createdAt: number;   // ms since epoch
  durationMs: number;
  mimeType: string;    // audio/mp4 on iOS Safari, audio/webm elsewhere
  blob: Blob;
}

export interface ExamSimTask {
  id: string;
  deel: SimDeel;
  topic: string;
  instructionNl: string;
  imageUrls: string[];       // picsum or real images
  imageLabels: string[];     // short label per image ("Plaatje 1: …") for accessibility
  tableData: string | null;
  prepSeconds: number;
  speakSeconds: number;
  modelAnswer: string;
  // Filled in by withMedia() (src/data/simMedia.ts), never written in the data files:
  promptNl?: string;        // what the other person says first ("U hoort eerst de collega")
  audioInstrUrl?: string;   // instruction read aloud (generated TTS)
  audioPromptUrl?: string;  // the other person's line (generated TTS)
}

// Set naming standard (CLAUDE.md, 2026-12-31): title is Dutch and the same in every UI language
// ('Proefexamen 1', 'Training Deel 3'). A full exam is a numbered Proefexamen; the number is fixed
// for good (a new set takes the next number). The exam year it follows is a translated line under
// the title, never part of it: the sets are our own versions, not the official exams.
export type SimSetKind = 'examen' | 'oefenexamen' | 'training';

export interface SimSet {
  key: string;        // stable: progress, media scripts, URLs — 'examen-2025', 'oefenexamen-1', 'training-deel-3'
  kind: SimSetKind;
  title: string;
  basedOnYear?: number; // the exam year whose format and tasks the set follows ('examen' sets)
  tasks: ExamSimTask[];
}

// ── Schrijven (writing exam) ────────────────────────────────────────────────
// A set is our own version of one exam year (CLAUDE.md, 2026-12-24): the task type, function,
// construction, reader and "minimaal" counts follow that year; the situation and every sentence
// are ours. Data: src/data/b2-schrijven-sets.ts. Analysis: docs/schrijven-opgaven-analyse.md.

/** 1–4 aanvullen (finish the sentence after the cue), 5–7 tussenvoegen (a sentence between two),
 *  8 a short text, 9–10 medium texts. */
export type SchrijfTaskType = 'aanvullen' | 'tussenvoegen' | 'korte-tekst' | 'middellange-tekst';

/** The e-mail header above the text, as in the booklet. */
export interface SchrijfMail { from: string; to: string; subject: string }

/** Exam material of a text task: a table (drawn by the app), a message to react to, or a picture.
 *  The table is drawn as in the booklet: a caption above, a header row, "\n" = a new line in a cell. */
export type SchrijfMaterial =
  /** note: a line under the table, as in the booklet (e.g. what ++ and -- mean). */
  | { kind: 'table'; caption: string; head: string[]; rows: string[][]; note?: string }
  | { kind: 'post'; title: string; text: string }
  | { kind: 'image'; label: string; imagePrompt: string; imageUrl?: string };  // imageUrl: withSchrijfMedia

export interface SchrijfTask {
  id: string;                 // sw_{level}_{year}_{NN}
  nr: number;                 // place in the exam, 1–10
  type: SchrijfTaskType;
  title: string;
  situationNl: string;        // who writes to whom, and why
  /** The window the answer goes in: an e-mail (header, greeting, closing) or a text box with a heading. */
  mail?: SchrijfMail;
  heading?: string;
  greeting?: string;
  closing?: string;
  /** Sentence tasks: the text around the gap ("\n" = new paragraph). In 1–4 `before` ends with
   *  the cue and the answer finishes that sentence; in 5–7 the answer is a sentence of its own. */
  before?: string;
  after?: string;
  /** Text tasks: the material and the assignment ("- " = a bullet; "__word__" = underlined, as the
   *  booklet underlines the counts and "niet"). */
  material?: SchrijfMaterial;
  assignment?: string[];
  words?: { min: number; max: number };
  modelAnswer: string;
  /** The booklet task this is our version of ("2025-1"); never the booklet's own text. */
  basedOn: string;
}

export interface SchrijfSet {
  key: string;        // stable; 'schrijven-examen-2025' (spreken uses 'examen-2025')
  kind: SimSetKind;
  title: string;      // same naming standard as spreken: 'Proefexamen 1'
  basedOnYear?: number; // the exam year this set is our own version of; none for the extra sets built from old tasks
  minutes: number;    // one timer for the whole exam, as in the real exam
  tasks: SchrijfTask[];
}

// ── Lezen (B2 Lezen II; docs/lezen-rubric.md) ───────────────────────────────
// Our own reading exams: six texts, 36 multiple-choice questions, one 100-minute timer. Each text
// keeps the format of one booklet text (domain, text type, source type, length, layout, question
// types and order) on another topic (CLAUDE.md, 2027-01-02).

export type LezenDomain = 'werk' | 'educatie' | 'overig';
export type LezenTextKind = 'descriptief' | 'persuasief' | 'beschouwend' | 'instructief';

/** Our question types (docs/lezen-opgaven-analyse.md §3); not official. */
export type LezenQuestionType =
  | 'toepassing' | 'reden' | 'detail' | 'functie' | 'standpunt' | 'betekenis'
  | 'samenvatting' | 'doel' | 'relatie' | 'vindplaats' | 'conclusie' | 'bron' | 'publiek';

/** One block of a text, in reading order. */
export type LezenBlock =
  | { kind: 'h'; text: string; sub?: boolean }        // a heading (kopje); sub = a numbered subsection ("3.1 …")
  | { kind: 'p'; text: string; nr?: number }          // a paragraph; nr = paragraph number in the margin
  | { kind: 'list'; items: string[] }                 // a bulleted list
  | { kind: 'figure'; figure: string; title: string; labels: Record<string, string> }; // drawn by the app

export interface LezenQuestion {
  id: string;            // 'lz_b2_25_01'
  nr: number;            // 1–36, across the set
  stem: string;          // Dutch, as in the exam
  options: string[];     // 3 or 4 (shown as A–D)
  answer: number;        // index of the right option
  type: LezenQuestionType;
  scenario?: boolean;    // the stem introduces a person and a situation
  evidence: string;      // where the answer is, in the exam's own terms: "alinea 3", "kopje ‘…’"
  explanation: { tr: string; en: string };
}

export interface LezenText {
  id: string;            // 'lz_b2_25_t1'
  intro: string;         // the italic line above the text (source, sometimes a hard word)
  title: string;
  domain: LezenDomain;
  kind: LezenTextKind;
  zoektekst?: boolean;   // read the question first, then look up the answer
  blocks: LezenBlock[];
  questions: LezenQuestion[];
  /** The booklet text whose format this follows ("2025-1"); never its text or topic. */
  basedOn: string;
}

export interface LezenSet {
  key: string;           // stable; 'lezen-examen-2025'
  kind: SimSetKind;
  title: string;         // 'Proefexamen 1' (same number as the other skills' set of that year)
  basedOnYear?: number;
  minutes: number;       // 100
  texts: LezenText[];
}

// ── Set evaluation (FAZ 0c) ─────────────────────────────────────────────────
// The score of a set: each task's newest recording, scored by the default model. Kept on the
// device with copied numbers, so a result outlives the recordings it came from (only the
// newest few per task are kept).

export type SetEvalTaskStatus = 'scored' | 'flagged' | 'no-recording' | 'not-evaluated' | 'error';

export interface SetEvalTask {
  taskId: string;
  deel: SimDeel;
  status: SetEvalTaskStatus;
  /** The task's nominal maximum: Deel 1 = 3, Deel 2 = 13, Deel 3 = 16. */
  max: number;
  recordingId?: string;
  total?: number;
  /** False when a criterion could not be assessed (no pronunciation score). */
  fullyAssessed?: boolean;
  criteria?: { key: string; score: number | null; max: number; provisional?: boolean }[];
  /** Scored under older instructions (RUBRIC_VERSION). */
  outdated?: boolean;
  errorCode?: string;
}

export interface SetEvalResult {
  id: string;          // `${setKey}|${createdAt}`
  setKey: string;
  createdAt: number;
  rubricVersion: string;
  tasks: SetEvalTask[];
  scored: number;      // tasks with a score
  total: number;       // points of the scored tasks
  max: number;         // nominal maximum of the scored tasks
  fullMax: number;     // nominal maximum of the whole set (132 for a full exam)
  /** Every task scored and every criterion assessed: only then is the table usable. */
  complete: boolean;
  /** Estimated vaardigheidsscore, tasks without a score counted as 0 (`estimatedScore`). Results stored before 2026-12-20 have it only when complete: read it through `estimatedScore`. */
  vaardigheidsscore: number | null;
}

export interface ExamSchedule {
  skill: Skill;
  examDate: string;        // "YYYY-MM-DD"
  dailyStudyHours: number;
  startDate?: string;      // "YYYY-MM-DD": the day the plan started (exam date or hours last changed)
  planDone?: string[];     // lesson ids already done when the plan started: they take no day in it
}

export interface UserProgress {
  userId: string;
  currentLevel: Level;
  contentVersion: string;
  completedDays: string[];
  srsCards: SRSCard[];
  savedRecordings: {
    taskId: string;
    audioKey: string;
    timestamp: number;
  }[];
  examSchedules: ExamSchedule[];
}
