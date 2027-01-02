import { useState, useEffect, useMemo } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, ChevronRight, RotateCcw, AlertCircle, CalendarDays, CheckCircle2, Mic2 } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import { listSetResults } from '../../services/evalService';
import { estimatedScore, type ScoreEstimate } from '../../services/setEvalService';
import { b2SprekenSets } from '../../data/b2-spreken-sets';
import { b2SchrijvenSets } from '../../data/b2-schrijven-sets';
import { useSchrijfEvalStore } from '../../store/useSchrijfEvalStore';
import { b2LezenSets } from '../../data/b2-lezen-sets';
import { lezenEstimate, useLezenStore } from '../../store/useLezenStore';
import { summarizeSchrijf } from '../../services/schrijfEvalService';
import { ScoreBar } from '../study/SetEvalCard';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';
import { buildLessonPlan, fmtHours, type Pace } from '../../lib/lessonPlan';
import type { Skill, ProgramDay, SetEvalResult } from '../../types';
import canalUrl from '../../assets/home-canal.webp';

interface Props {
  lang: 'tr' | 'en';
  onReviewOpen: () => void;
  onDaySelect: (day: ProgramDay, skill: Skill) => void;
  /** Opens the Exams tab on this skill's exams. */
  onGoToExams: (skill: Skill) => void;
  onGoToStudy: (skill: Skill) => void;
  onGoToSettings: () => void;
}

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

function daysUntil(dateStr: string): number | null {
  const diff = new Date(`${dateStr}T00:00:00`).getTime() - Date.now();
  return diff > 0 ? Math.ceil(diff / 86_400_000) : null;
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
  // Writing: the newest evaluated exam's estimate, the last point of its progress chart.
  const writingResults = useSchrijfEvalStore((s) => s.results);
  const writingLatest = useMemo(() => {
    const keys = new Set(b2SchrijvenSets.map((s) => s.key));
    const r = writingResults
      .filter((x) => keys.has(x.setKey) && summarizeSchrijf(x).scored > 0)
      .sort((a, b) => b.handedInAt - a.handedInAt)[0];
    return r ? summarizeSchrijf(r).estimate : null;
  }, [writingResults]);

  // Reading: the newest exam handed in, the last point of its progress chart.
  const readingResults = useLezenStore((s) => s.results);
  const readingLatest = useMemo(() => {
    const keys = new Set(b2LezenSets.map((s) => s.key));
    const r = readingResults.filter((x) => keys.has(x.setKey)).sort((a, b) => b.handedInAt - a.handedInAt)[0];
    return r ? lezenEstimate(r.correct) : null;
  }, [readingResults]);

  const dueCount = getDueCards().length;

  const examSchedules   = useProgressStore((s) => s.examSchedules);
  const schedules = useMemo(
    () => SKILLS.map((sk) => ({ sk, sc: examSchedules.find((e) => e.skill === sk) })).filter((x) => x.sc),
    [examSchedules],
  );
  const nextExam = useMemo(() => {
    const upcoming = schedules
      .map((x) => daysUntil(x.sc!.examDate))
      .filter((d): d is number => d !== null);
    return upcoming.length ? Math.min(...upcoming) : null;
  }, [schedules]);

  // The same plan as the lesson list and the plan by date (lib/lessonPlan.ts).
  const scheduled = useMemo(() => {
    const overdue: { skill: Skill; day: ProgramDay; daysLate: number }[] = [];
    const today:   { skill: Skill; day: ProgramDay }[] = [];
    const behind:  { skill: Skill; pace: Pace }[] = [];
    const passed:  Skill[] = [];
    for (const { sk, sc } of schedules) {
      const plan = buildLessonPlan(getDays(currentLevel, sk, sc!), sc, completedDays, currentLevel, sk);
      if (plan.status === 'exam-passed') passed.push(sk);
      if (plan.status !== 'ok') continue;
      plan.overdue.forEach((o) => overdue.push({ skill: sk, ...o }));
      plan.dueToday.forEach((d) => today.push({ skill: sk, day: d }));
      if (plan.pace && !plan.pace.fits) behind.push({ skill: sk, pace: plan.pace });
    }
    overdue.sort((a, b) => b.daysLate - a.daysLate);
    return { overdue, today, behind, passed };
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
  const nothingToday = scheduled.overdue.length === 0 && scheduled.today.length === 0 && scheduled.passed.length === 0;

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
          <span className="px-2 py-0.5 rounded-lg bg-cyber-brandsoft text-cyber-brand text-xs font-bold">{currentLevel}</span>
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
          onClick={() => onGoToExams('spreken')}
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
              icon={<AlertCircle size={16} className="text-cyber-warn" />}
              title={day.titleTranslations[lang] ?? day.titleTranslations.en}
              sub={tr ? `${daysLate} gün gecikti` : `${daysLate} ${daysLate === 1 ? 'day' : 'days'} late`}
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
                sub={tr ? `Bugün · ${day.vocabulary.length} kelime` : `Today · ${day.vocabulary.length} words`}
              />
            );
          })}
          {scheduled.behind.map(({ skill, pace }) => (
            <TodayRow
              key={`b_${skill}`}
              onClick={onGoToSettings}
              icon={<AlertCircle size={16} className="text-cyber-warn" />}
              title={tr ? 'Plan sınav tarihine yetişmiyor' : 'The plan does not fit the exam date'}
              sub={tr
                ? (pace.hoursToChoose !== null ? `Günde ≈ ${fmtHours(pace.hoursNeeded, lang)} saat gerekir; ayarda en az ${fmtHours(pace.hoursToChoose, lang)} saat seç` : `Günde ≈ ${fmtHours(pace.hoursNeeded, lang)} saat gerekir; sınav tarihini ileri al`)
                : (pace.hoursToChoose !== null ? `It needs ≈ ${fmtHours(pace.hoursNeeded, lang)} h a day; choose at least ${fmtHours(pace.hoursToChoose, lang)} h` : `It needs ≈ ${fmtHours(pace.hoursNeeded, lang)} h a day; move the exam date`)}
            />
          ))}
          {scheduled.passed.length > 0 && (
            <TodayRow
              onClick={onGoToSettings}
              icon={<CalendarDays size={16} className="text-cyber-muted" />}
              title={tr ? 'Sınav tarihi geçti' : 'The exam date has passed'}
              sub={tr ? 'Yeni tarih girersen dersler yeniden günlere dağıtılır' : 'Enter a new date to spread the lessons over the days again'}
            />
          )}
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
          // Writing has no lessons yet, only exams: the box opens them.
          if (total === 0 && skill === 'schrijven' && b2SchrijvenSets.length > 0) {
            const n = b2SchrijvenSets.length;
            return (
              <button
                key={skill}
                onClick={() => onGoToExams('schrijven')}
                className={`${CARD} p-3.5 flex flex-col gap-2.5 text-left active:scale-[0.98] transition-transform`}
              >
                {head}
                <p className="text-[11px] text-cyber-muted">
                  {tr ? `${n} deneme sınavı · 100 dk` : `${n} practice ${n === 1 ? 'exam' : 'exams'} · 100 min`}
                </p>
                {writingLatest !== null && (
                  <p className="tabular-nums text-[11px] text-cyber-muted -mt-1.5">
                    {tr ? 'Son tahmin' : 'Latest estimate'}{' '}
                    <span className={`font-bold ${writingLatest >= 500 ? 'text-cyber-green' : 'text-cyber-warn'}`}>≈ {writingLatest}</span>
                  </p>
                )}
              </button>
            );
          }
          // Reading has no lessons yet, only exams: the box opens them.
          if (total === 0 && skill === 'lezen' && b2LezenSets.length > 0) {
            const n = b2LezenSets.length;
            return (
              <button
                key={skill}
                onClick={() => onGoToExams('lezen')}
                className={`${CARD} p-3.5 flex flex-col gap-2.5 text-left active:scale-[0.98] transition-transform`}
              >
                {head}
                <p className="text-[11px] text-cyber-muted">
                  {tr ? `${n} deneme sınavı · 100 dk` : `${n} practice ${n === 1 ? 'exam' : 'exams'} · 100 min`}
                </p>
                {readingLatest !== null && (
                  <p className="tabular-nums text-[11px] text-cyber-muted -mt-1.5">
                    {tr ? 'Son tahmin' : 'Latest estimate'}{' '}
                    <span className={`font-bold ${readingLatest >= 500 ? 'text-cyber-green' : 'text-cyber-warn'}`}>≈ {readingLatest}</span>
                  </p>
                )}
              </button>
            );
          }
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
                  {done}/{total} {tr ? 'ders' : 'lessons'}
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
