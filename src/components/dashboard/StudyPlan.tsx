import { useState } from 'react';
import { BookOpen, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { ProgramDay } from '../../types';
import { localDateKey, parseDateKey, type LessonPlan, type PlanSlot } from '../../lib/lessonPlan';

interface Props {
  /** The plan from lib/lessonPlan: the same dates Home and the lesson list show. */
  plan: Extract<LessonPlan, { status: 'ok' }>;
  isDone: (day: ProgramDay) => boolean;
  onDaySelect: (day: ProgramDay) => void;
  lang: 'tr' | 'en';
}

function getWeekStart(d: Date): Date {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  const dow = date.getDay();
  date.setDate(date.getDate() - (dow === 0 ? 6 : dow - 1)); // Monday
  return date;
}

/** The plan by date: today's lessons (and late ones), the next 7 days, and every week. */
export default function StudyPlan({ plan, isDone, onDaySelect, lang }: Props) {
  const [showFull, setShowFull] = useState(false);
  const tr = lang === 'tr';
  const locale = tr ? 'tr-TR' : 'en-GB';
  const fmt = (date: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, opts).format(date);

  const today = parseDateKey(plan.today);
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 6);

  const weekRow = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const key = localDateKey(date);
    return { date, key, slot: plan.slots.find((s) => s.date === key) ?? null };
  });

  // Every slot by calendar week, for the full plan.
  const weekGroups = new Map<string, PlanSlot[]>();
  for (const slot of plan.slots) {
    const key = localDateKey(getWeekStart(parseDateKey(slot.date)));
    if (!weekGroups.has(key)) weekGroups.set(key, []);
    weekGroups.get(key)!.push(slot);
  }

  const lessonName = (pd: ProgramDay) => (tr ? `Ders ${pd.dayNumber}` : `Lesson ${pd.dayNumber}`);

  const DayPill = ({ pd, date }: { pd: ProgramDay; date: string }) => {
    const done = isDone(pd);
    const late = !done && date < plan.today;
    const isToday = !done && date === plan.today;
    const tone = done
      ? 'border-cyber-border text-cyber-muted/70 line-through'
      : late
        ? 'border-cyber-warn/60 text-cyber-warn bg-cyber-warn/5'
        : isToday
          ? 'border-cyber-brand/60 text-cyber-brand bg-cyber-brandsoft'
          : 'border-cyber-border text-cyber-muted hover:border-cyber-blue hover:text-cyber-blue';
    return (
      <button
        onClick={() => onDaySelect(pd)}
        className={`tabular-nums text-[11px] px-2 py-0.5 rounded-md border transition-colors ${tone}`}
      >
        {lessonName(pd)}
      </button>
    );
  };

  const todayRows: { pd: ProgramDay; late: number }[] = [
    ...plan.overdue.map((o) => ({ pd: o.day, late: o.daysLate })),
    ...plan.dueToday.map((pd) => ({ pd, late: 0 })),
  ];

  return (
    <div className="flex flex-col gap-3 mb-4">

      {/* ── Today (and lessons whose day has passed) ── */}
      {todayRows.length > 0 && (
        <div className="bg-cyber-card border border-cyber-brand/40 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2.5 border-b border-cyber-border/40">
            <span className="tabular-nums text-[11px] font-bold text-cyber-brand">{tr ? 'BUGÜN' : 'TODAY'}</span>
            <span className="tabular-nums text-[11px] text-cyber-muted">
              · {fmt(today, { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
          <div className="divide-y divide-cyber-border/20">
            {todayRows.map(({ pd, late }) => (
              <button
                key={pd.dayNumber}
                onClick={() => onDaySelect(pd)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-cyber-surface transition-colors text-left gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  {late > 0 && (
                    <span className="tabular-nums text-[10px] font-semibold text-cyber-warn">
                      {tr ? `${late} gün gecikti` : `${late} ${late === 1 ? 'day' : 'days'} late`}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-cyber-text truncate">
                    {pd.titleTranslations[lang] ?? pd.titleTranslations.en}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-cyber-muted shrink-0">
                  <BookOpen size={11} />
                  <span className="tabular-nums text-[10px]">{pd.vocabulary.length}</span>
                  <ChevronRight size={11} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Next 7 days ── */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-cyber-border/40">
          <span className="tabular-nums text-[11px] font-bold text-cyber-blue">{tr ? 'SONRAKİ 7 GÜN' : 'NEXT 7 DAYS'}</span>
          <span className="tabular-nums text-[11px] text-cyber-muted">
            · {fmt(today, { day: 'numeric', month: 'short' })} – {fmt(weekEnd, { day: 'numeric', month: 'short' })}
          </span>
        </div>
        <div className="divide-y divide-cyber-border/20">
          {weekRow.map(({ date, key, slot }) => {
            const isToday = key === plan.today;
            const afterExam = key >= plan.examDate;
            return (
              <div key={key} className="flex items-center gap-3 px-4 py-2.5">
                <span className={`tabular-nums text-[11px] w-8 shrink-0 ${isToday ? 'text-cyber-brand font-bold' : 'text-cyber-muted'}`}>
                  {fmt(date, { weekday: 'short' })}
                </span>
                <span className="tabular-nums text-[11px] text-cyber-muted/50 w-14 shrink-0">
                  {fmt(date, { day: 'numeric', month: 'short' })}
                </span>
                {slot ? (
                  <div className="flex flex-wrap gap-1.5">
                    {slot.lessons.map((pd) => <DayPill key={pd.dayNumber} pd={pd} date={slot.date} />)}
                  </div>
                ) : (
                  <span className="tabular-nums text-[11px] text-cyber-muted/60 italic">
                    {key === plan.examDate ? (tr ? 'sınav' : 'exam') : afterExam ? '' : (tr ? 'ders yok' : 'no lesson')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Full plan (collapsible) ── */}
      <button
        onClick={() => setShowFull((v) => !v)}
        className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl
          border border-cyber-border text-cyber-muted
          hover:text-cyber-text hover:border-cyber-muted
          transition-all tabular-nums text-[11px]"
      >
        <span>
          {tr ? 'Tüm plan' : 'Full plan'} · {plan.slots.length} {tr ? 'ders günü' : 'study days'}
        </span>
        {showFull ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      {showFull && (
        <div className="flex flex-col gap-2">
          {Array.from(weekGroups.entries()).map(([key, wSlots]) => {
            const ws = parseDateKey(key);
            const we = new Date(ws);
            we.setDate(ws.getDate() + 6);
            const isPastWeek = localDateKey(we) < plan.today;
            return (
              <div
                key={key}
                className={`bg-cyber-card border border-cyber-border rounded-xl overflow-hidden ${isPastWeek ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between px-4 py-2 border-b border-cyber-border/40">
                  <span className="tabular-nums text-[11px] text-cyber-muted">
                    {fmt(ws, { day: 'numeric', month: 'short' })} – {fmt(we, { day: 'numeric', month: 'short' })}
                  </span>
                  <span className="tabular-nums text-[11px] text-cyber-muted/70">
                    {wSlots.reduce((a, s) => a + s.lessons.length, 0)} {tr ? 'ders' : 'lessons'}
                  </span>
                </div>
                <div className="divide-y divide-cyber-border/20">
                  {wSlots.map((slot) => (
                    <div key={slot.date} className="flex items-center gap-3 px-4 py-2">
                      <span className="tabular-nums text-[11px] text-cyber-muted/70 w-24 shrink-0">
                        {fmt(parseDateKey(slot.date), { weekday: 'short', day: 'numeric', month: 'short' })}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {slot.lessons.map((pd) => <DayPill key={pd.dayNumber} pd={pd} date={slot.date} />)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
