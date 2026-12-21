import { useState, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, ChevronRight, RotateCcw, AlertCircle, CalendarDays, CheckCircle2, Mic2 } from 'lucide-react';
import { useProgressStore, buildDayId } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import { listSetResults } from '../../services/evalService';
import { estimatedScore, type ScoreEstimate } from '../../services/setEvalService';
import { b2SprekenSets } from '../../data/b2-spreken-sets';
import { ScoreBar } from '../study/SetEvalCard';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';
import type { Skill, Level, ProgramDay, ExamSchedule, SetEvalResult } from '../../types';
import canalUrl from '../../assets/home-canal.webp';

interface Props {
  lang: 'tr' | 'en';
  onReviewOpen: () => void;
  onDaySelect: (day: ProgramDay, skill: Skill) => void;
  onGoToExams: () => void;
  onGoToStudy: (skill: Skill) => void;
  onGoToSettings: () => void;
}

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

function daysUntil(dateStr: string): number | null {
  const diff = new Date(`${dateStr}T00:00:00`).getTime() - Date.now();
  return diff > 0 ? Math.ceil(diff / 86_400_000) : null;
}

/** The day plan spreads the program's days evenly between the start date and the exam date. */
function buildScheduledLessons(
  allDays: ProgramDay[],
  completedDays: string[],
  schedule: ExamSchedule,
  level: Level,
  skill: Skill,
): { overdue: { day: ProgramDay; daysLate: number }[]; today: ProgramDay[] } {
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const todayStr = todayDate.toISOString().slice(0, 10);

  const startDate = schedule.startDate ? new Date(`${schedule.startDate}T00:00:00`) : todayDate;
  startDate.setHours(0, 0, 0, 0);

  const examDate = new Date(`${schedule.examDate}T00:00:00`);
  const totalCalDays = Math.max(1, Math.ceil((examDate.getTime() - startDate.getTime()) / 86400000));
  const N = allDays.length;
  if (N === 0) return { overdue: [], today: [] };

  const perDay = N / totalCalDays;
  const overdue: { day: ProgramDay; daysLate: number }[] = [];
  const today: ProgramDay[] = [];
  let idx = 0;

  for (let d = 0; d < totalCalDays && idx < N; d++) {
    const targetIdx = Math.round((d + 1) * perDay);
    if (targetIdx <= idx) continue;

    const batchEnd = Math.min(N, targetIdx);
    const slotDate = new Date(startDate);
    slotDate.setDate(startDate.getDate() + d);
    const slotStr = slotDate.toISOString().slice(0, 10);

    if (slotStr <= todayStr) {
      for (let i = idx; i < batchEnd; i++) {
        const day = allDays[i];
        const done = completedDays.includes(buildDayId(level, skill, day.dayNumber));
        if (!done) {
          if (slotStr < todayStr) {
            const diff = Math.round((todayDate.getTime() - slotDate.getTime()) / 86400000);
            overdue.push({ day, daysLate: diff });
          } else {
            today.push(day);
          }
        }
      }
    }
    idx = batchEnd;
  }

  return { overdue, today };
}

type Latest = { r: SetEvalResult; est: ScoreEstimate };

/** The latest set evaluation that has an estimate: the last point of the progress chart. */
function useLatestEstimate(): Latest | null | undefined {
  const [latest, setLatest] = useState<Latest | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    const keys = new Set(b2SprekenSets.map((s) => s.key));
    listSetResults()
      .then((rs) => {
        const withEst = rs
          .filter((r) => r.max > 0 && keys.has(r.setKey))
          .map((r) => ({ r, est: estimatedScore(r) }))
          .filter((q): q is Latest => q.est !== null);
        if (alive) setLatest(withEst.length ? withEst[withEst.length - 1] : null);
      })
      .catch((e) => {
        console.error('[HomeScreen] reading the history failed', e);
        if (alive) setLatest(null);
      });
    return () => { alive = false; };
  }, []);
  return latest;
}

export default function HomeScreen({ lang, onReviewOpen, onDaySelect, onGoToExams, onGoToStudy, onGoToSettings }: Props) {
  const tr = lang === 'tr';
  const currentLevel    = useProgressStore((s) => s.currentLevel);
  const completedDays   = useProgressStore((s) => s.completedDays);
  const getDueCards     = useProgressStore((s) => s.getDueCards);
  const getExamSchedule = useProgressStore((s) => s.getExamSchedule);
  const getDays         = useContentStore((s) => s.getDays);
  const latest = useLatestEstimate();

  const dueCount = getDueCards().length;

  const schedules = useMemo(
    () => SKILLS.map((sk) => ({ sk, sc: getExamSchedule(sk) })).filter((x) => x.sc),
    [getExamSchedule],
  );
  const nextExam = useMemo(() => {
    const upcoming = schedules
      .map((x) => daysUntil(x.sc!.examDate))
      .filter((d): d is number => d !== null);
    return upcoming.length ? Math.min(...upcoming) : null;
  }, [schedules]);

  const scheduled = useMemo(() => {
    const overdue: { skill: Skill; day: ProgramDay; daysLate: number }[] = [];
    const today:   { skill: Skill; day: ProgramDay }[] = [];
    for (const { sk, sc } of schedules) {
      const days = getDays(currentLevel, sk, sc!);
      const r = buildScheduledLessons(days, completedDays, sc!, currentLevel, sk);
      r.overdue.forEach((o) => overdue.push({ skill: sk, ...o }));
      r.today.forEach((d) => today.push({ skill: sk, day: d }));
    }
    overdue.sort((a, b) => b.daysLate - a.daysLate);
    return { overdue, today };
  }, [schedules, currentLevel, completedDays, getDays]);

  const skillProgress = useMemo(() =>
    SKILLS.map((skill) => {
      const days = getDays(currentLevel, skill, getExamSchedule(skill) ?? undefined);
      const done = completedDays.filter((id) => id.startsWith(`${currentLevel}_${skill}_`)).length;
      return { skill, done, total: days.length };
    }),
  [currentLevel, completedDays, getDays, getExamSchedule]);

  const titles = new Map(b2SprekenSets.map((s) => [s.key, s.title]));
  const when = (ms: number) => new Date(ms).toLocaleDateString(tr ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' });
  const nothingToday = scheduled.overdue.length === 0 && scheduled.today.length === 0;

  return (
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">

      {/* Greeting, with the canal houses and windmill on the right (decoration only) */}
      <div className="relative flex items-end min-h-[76px] -mb-1">
        <img
          src={canalUrl}
          alt=""
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-[36%] min-[360px]:w-[46%] max-w-[190px] pointer-events-none select-none"
        />
        <div className="relative flex items-center gap-2 px-1 pb-1">
          <h2 className="text-2xl font-bold text-cyber-text">{tr ? 'Hoş geldin!' : 'Welcome!'}</h2>
          <span className="px-2 py-0.5 rounded-lg bg-cyber-purple/10 text-cyber-purple text-xs font-bold">{currentLevel}</span>
        </div>
      </div>

      {/* ── Speaking: the latest estimated skill score ── */}
      <section className={`${CARD} p-4 flex flex-col gap-3`}>
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-cyber-purple/10 text-cyber-purple flex items-center justify-center shrink-0">
            <Mic2 size={18} />
          </span>
          <h3 className="text-base font-bold text-cyber-text">{tr ? 'Konuşma' : 'Speaking'}</h3>
        </div>

        {latest ? (
          <div className="flex flex-col gap-2.5">
            <div>
              <p className="text-4xl font-bold text-cyber-text tabular-nums leading-none">≈ {latest.est.score}</p>
              <p className="text-xs text-cyber-muted mt-1.5">
                {tr ? 'tahmini yetkinlik puanı · B2 sınırı 500' : 'estimated skill score · B2 line 500'}
              </p>
            </div>
            <ScoreBar total={latest.r.total} max={latest.r.fullMax} fill="bg-cyber-purple" />
            <p className="text-[11px] text-cyber-muted">
              {tr ? 'Son değerlendirme' : 'Latest evaluation'}: {titles.get(latest.r.setKey)} · {when(latest.r.createdAt)}
              {latest.est.zeroed > 0 && (tr
                ? ` · ${latest.est.zeroed} görev 0 sayıldı`
                : ` · ${latest.est.zeroed} ${latest.est.zeroed === 1 ? 'task' : 'tasks'} counted as 0`)}
            </p>
          </div>
        ) : latest === null ? (
          <p className="text-sm text-cyber-muted leading-relaxed">
            {tr
              ? 'Henüz değerlendirilmiş sınav yok. Bir sınavın görevlerini kaydet, sonra "Seti değerlendir"e dokun; tahmini puanın burada görünür.'
              : 'No evaluated exam yet. Record the tasks of an exam, then tap "Evaluate set"; your estimated score shows here.'}
          </p>
        ) : (
          <div className="h-16" />
        )}

        <button
          onClick={onGoToExams}
          className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
        >
          <span>{tr ? 'Sınav seç' : 'Choose an exam'}</span>
          <ArrowRight size={18} />
        </button>
      </section>

      {/* ── Today ── */}
      <section className={CARD}>
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={18} className="text-cyber-muted" />
            <h3 className="text-base font-bold text-cyber-text">{tr ? 'Bugün' : 'Today'}</h3>
          </div>
          {nextExam !== null && (
            <span className="text-xs text-cyber-muted tabular-nums">
              {tr ? `Sınava ${nextExam} gün` : `${nextExam} ${nextExam === 1 ? 'day' : 'days'} to the exam`}
            </span>
          )}
        </div>
        <ul className="divide-y divide-cyber-border/70 pb-1">
          {dueCount > 0 && (
            <TodayRow
              onClick={onReviewOpen}
              icon={<RotateCcw size={16} className="text-cyber-green" />}
              title={tr ? 'Kelime tekrarı' : 'Word review'}
              sub={tr ? `${dueCount} kart bekliyor` : `${dueCount} ${dueCount === 1 ? 'card' : 'cards'} due`}
            />
          )}
          {scheduled.overdue.map(({ skill, day, daysLate }) => (
            <TodayRow
              key={`o_${skill}_${day.dayNumber}`}
              onClick={() => onDaySelect(day, skill)}
              icon={<AlertCircle size={16} className="text-cyber-orange" />}
              title={day.titleTranslations[lang] ?? day.titleTranslations.en}
              sub={tr ? `Gün ${day.dayNumber} · ${daysLate} gün gecikmiş` : `Day ${day.dayNumber} · ${daysLate}d overdue`}
            />
          ))}
          {scheduled.today.map(({ skill, day }) => {
            const { Icon, text } = SKILL_STYLE[skill];
            return (
              <TodayRow
                key={`t_${skill}_${day.dayNumber}`}
                onClick={() => onDaySelect(day, skill)}
                icon={<Icon size={16} className={text} />}
                title={day.titleTranslations[lang] ?? day.titleTranslations.en}
                sub={tr ? `Gün ${day.dayNumber}` : `Day ${day.dayNumber}`}
              />
            );
          })}
          {schedules.length === 0 ? (
            <TodayRow
              onClick={onGoToSettings}
              icon={<CalendarDays size={16} className="text-cyber-muted" />}
              title={tr ? 'Sınav tarihini ayarla' : 'Set your exam date'}
              sub={tr ? 'Günlük plan sınav tarihine göre çıkar' : 'The daily plan follows your exam date'}
            />
          ) : nothingToday && (
            <li className="flex items-center gap-3 px-4 py-3">
              <CheckCircle2 size={16} className="text-cyber-green shrink-0" />
              <span className="text-sm text-cyber-text">{tr ? 'Bugünkü plan tamam' : "Today's plan is done"}</span>
            </li>
          )}
        </ul>
      </section>

      {/* ── Skills ── */}
      <section className="grid grid-cols-2 gap-3">
        {skillProgress.map(({ skill, done, total }) => {
          const { Icon, label, text, bar, soft } = SKILL_STYLE[skill];
          const name = tr ? label.tr : label.en;
          const head = (
            <div className="flex items-center gap-2">
              <span className={`w-8 h-8 rounded-xl ${soft} ${text} flex items-center justify-center shrink-0`}>
                <Icon size={16} />
              </span>
              <span className="text-sm font-semibold text-cyber-text">{name}</span>
            </div>
          );
          if (total === 0) {
            return (
              <div key={skill} className={`${CARD} p-3.5 flex flex-col gap-2.5 opacity-60`}>
                {head}
                <p className="text-[11px] text-cyber-muted">{tr ? 'Yakında' : 'Coming soon'}</p>
              </div>
            );
          }
          return (
            <button
              key={skill}
              onClick={() => onGoToStudy(skill)}
              className={`${CARD} p-3.5 flex flex-col gap-2.5 text-left active:scale-[0.98] transition-transform`}
            >
              {head}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-cyber-border rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${bar}`} style={{ width: `${(done / total) * 100}%` }} />
                </div>
                <span className="text-[11px] text-cyber-muted tabular-nums">
                  {done}/{total} {tr ? 'gün' : 'days'}
                </span>
              </div>
            </button>
          );
        })}
      </section>

    </div>
  );
}

function TodayRow({ onClick, icon, title, sub }: { onClick: () => void; icon: ReactNode; title: string; sub: string }) {
  return (
    <li>
      <button onClick={onClick} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-cyber-dark/50 transition-colors">
        <span className="shrink-0">{icon}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-medium text-cyber-text truncate">{title}</span>
          <span className="block text-[11px] text-cyber-muted">{sub}</span>
        </span>
        <ChevronRight size={16} className="text-cyber-muted shrink-0" />
      </button>
    </li>
  );
}
