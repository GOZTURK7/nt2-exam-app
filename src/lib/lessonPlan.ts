import type { ExamSchedule, Level, ProgramDay, Skill } from '../types';
import { buildDayId } from '../store/useProgressStore';
import { WORDS_PER_HOUR } from './schedule';

/**
 * The lesson plan: which calendar day each lesson of the program is for.
 *
 * One calculation for every screen (Home, the lesson list, the plan by date), so they never
 * disagree. The plan starts on the day the exam date or the daily hours were saved
 * (`startDate`) and spreads the lessons evenly up to the day before the exam. Dates stay fixed:
 * a lesson not done on its day shows as late instead of the whole plan shifting. Lessons that
 * were already done when the plan started (`planDone`) take no day.
 */

/** "YYYY-MM-DD" of a date in local time. */
export function localDateKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Local midnight of a "YYYY-MM-DD" date. */
export function parseDateKey(s: string): Date {
  return new Date(`${s}T00:00:00`);
}

/** Calendar days from a to b (local dates; DST-safe). */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function startOfToday(now: Date): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Whether the remaining words fit in the days left at the chosen hours a day. */
export interface Pace {
  remainingWords: number;
  daysLeft: number;
  /** Words a day the remaining program needs. */
  wordsPerDay: number;
  /** Hours a day that takes at the program's own rate (WORDS_PER_HOUR), rounded up to 0.1. */
  hoursNeeded: number;
  /** The smallest value the hours setting offers that is enough (its 0.5 steps); null above its maximum. */
  hoursToChoose: number | null;
  hours: number;
  /** Words the chosen hours cover a day. */
  wordsPerDayAtHours: number;
  fits: boolean;
}

/** The daily hours setting (ExamSetupCard): 0.5 to 12 in steps of 0.5. */
export const HOURS_STEP = 0.5;
export const HOURS_MAX = 12;

export function paceFor(remainingWords: number, examDate: string, hours: number, now = new Date()): Pace | null {
  const daysLeft = daysBetween(startOfToday(now), parseDateKey(examDate));
  if (daysLeft <= 0 || remainingWords <= 0) return null;
  const wordsPerDay = remainingWords / daysLeft;
  const capacity = hours * WORDS_PER_HOUR;
  return {
    remainingWords,
    daysLeft,
    wordsPerDay,
    hoursNeeded: Math.ceil((wordsPerDay / WORDS_PER_HOUR) * 10 - 1e-9) / 10,
    hoursToChoose: (() => {
      const h = Math.ceil(wordsPerDay / WORDS_PER_HOUR / HOURS_STEP - 1e-9) * HOURS_STEP;
      return h <= HOURS_MAX ? h : null;
    })(),
    hours,
    wordsPerDayAtHours: capacity,
    fits: wordsPerDay <= capacity + 1e-9,
  };
}

export interface PlanSlot {
  date: string;
  lessons: ProgramDay[];
}

export type LessonPlan =
  | { status: 'none' }
  | { status: 'exam-passed'; examDate: string; examToday: boolean }
  | {
      status: 'ok';
      today: string;
      examDate: string;
      /** Lesson (dayNumber) → its date. Lessons done before the plan started have none. */
      dateOf: Map<number, string>;
      /** Calendar days that have lessons, in order. */
      slots: PlanSlot[];
      /** Not done and their day has passed, the latest first. */
      overdue: { day: ProgramDay; daysLate: number }[];
      /** Not done and planned for today. */
      dueToday: ProgramDay[];
      pace: Pace | null;
    };

export function buildLessonPlan(
  days: ProgramDay[],
  schedule: ExamSchedule | undefined,
  completedDays: string[],
  level: Level,
  skill: Skill,
  now = new Date(),
): LessonPlan {
  if (!schedule || days.length === 0) return { status: 'none' };

  const today = startOfToday(now);
  const todayKey = localDateKey(today);
  const exam = parseDateKey(schedule.examDate);
  if (daysBetween(today, exam) <= 0) {
    return { status: 'exam-passed', examDate: schedule.examDate, examToday: schedule.examDate === todayKey };
  }

  const done = new Set(completedDays);
  const isDone = (d: ProgramDay) => done.has(buildDayId(level, skill, d.dayNumber));
  const doneAtStart = new Set(schedule.planDone ?? []);
  const planned = days.filter((d) => !doneAtStart.has(buildDayId(level, skill, d.dayNumber)));

  let start = schedule.startDate ? parseDateKey(schedule.startDate) : today;
  if (start > today) start = today;
  const totalDays = Math.max(1, daysBetween(start, exam));

  // Lesson i of n goes to day floor(i · totalDays / n): the first on the start day, evenly spread.
  const dateOf = new Map<number, string>();
  const slots: PlanSlot[] = [];
  planned.forEach((d, i) => {
    const key = localDateKey(addDays(start, Math.floor((i * totalDays) / planned.length)));
    dateOf.set(d.dayNumber, key);
    const last = slots[slots.length - 1];
    if (last && last.date === key) last.lessons.push(d);
    else slots.push({ date: key, lessons: [d] });
  });

  const overdue: { day: ProgramDay; daysLate: number }[] = [];
  const dueToday: ProgramDay[] = [];
  for (const d of planned) {
    if (isDone(d)) continue;
    const key = dateOf.get(d.dayNumber)!;
    if (key < todayKey) overdue.push({ day: d, daysLate: daysBetween(parseDateKey(key), today) });
    else if (key === todayKey) dueToday.push(d);
  }
  overdue.sort((a, b) => b.daysLate - a.daysLate);

  const remainingWords = days.filter((d) => !isDone(d)).reduce((sum, d) => sum + d.vocabulary.length, 0);

  return {
    status: 'ok',
    today: todayKey,
    examDate: schedule.examDate,
    dateOf,
    slots,
    overdue,
    dueToday,
    pace: paceFor(remainingWords, schedule.examDate, schedule.dailyStudyHours, now),
  };
}

export type LessonDateTone = 'late' | 'today' | 'future';

/** The short date label of a lesson in the plan: "2 gün gecikti", "Bugün", "Yarın", "Çar 24 Ara". */
export function lessonDateLabel(
  plan: LessonPlan,
  day: ProgramDay,
  isDone: boolean,
  lang: 'tr' | 'en',
): { text: string; tone: LessonDateTone } | null {
  if (plan.status !== 'ok' || isDone) return null;
  const key = plan.dateOf.get(day.dayNumber);
  if (!key) return null;
  const tr = lang === 'tr';
  const diff = daysBetween(parseDateKey(plan.today), parseDateKey(key));
  if (diff < 0) {
    const n = -diff;
    return { text: tr ? `${n} gün gecikti` : `${n} ${n === 1 ? 'day' : 'days'} late`, tone: 'late' };
  }
  if (diff === 0) return { text: tr ? 'Bugün' : 'Today', tone: 'today' };
  if (diff === 1) return { text: tr ? 'Yarın' : 'Tomorrow', tone: 'future' };
  const text = new Intl.DateTimeFormat(tr ? 'tr-TR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    .format(parseDateKey(key));
  return { text, tone: 'future' };
}

/** "4,2" (tr) / "4.2" (en); whole numbers without a decimal. */
export function fmtHours(h: number, lang: 'tr' | 'en'): string {
  const s = Number.isInteger(h) ? String(h) : h.toFixed(1);
  return lang === 'tr' ? s.replace('.', ',') : s;
}

/** Text colour of a lesson's date label. */
export const LESSON_TONE: Record<LessonDateTone, string> = {
  late: 'text-cyber-warn',
  today: 'text-cyber-brand',
  future: 'text-cyber-muted',
};
