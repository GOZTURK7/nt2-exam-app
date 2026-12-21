import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, BookMarked, ChevronDown, ChevronUp, ChevronRight, Layers, CalendarDays } from 'lucide-react';
import { PRACTICE_DEELS, practiceKey, practicePool } from '../../data/deelPractice';
import { useProgressStore } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import type { ProgramDay, SimDeel, Skill } from '../../types';
import DayList from './DayList';
import StudyPlan from './StudyPlan';
import TopicFrequency from './TopicFrequency';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';

interface DashboardProps {
  activeSkill: Skill;
  onSkillChange: (skill: Skill) => void;
  onDaySelect: (day: ProgramDay) => void;
  onReviewOpen: () => void;
  onDictionaryOpen: () => void;
  onGoToSettings: () => void;
  onPracticeOpen: (deel: SimDeel) => void;
}

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

/** "5 sn" / "2 dk" (tr), "5 s" / "2 min" (en). */
const dur = (s: number, tr: boolean) => (s < 60 ? `${s} ${tr ? 'sn' : 's'}` : `${s / 60} ${tr ? 'dk' : 'min'}`);

/** The "Study" tab: words, the day program, practice per Deel (0d) and topic frequency. */
export default function Dashboard({ activeSkill, onSkillChange, onDaySelect, onReviewOpen, onDictionaryOpen, onGoToSettings, onPracticeOpen }: DashboardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';

  const [planOpen, setPlanOpen] = useState(false);

  const currentLevel    = useProgressStore((s) => s.currentLevel);
  const completedDays   = useProgressStore((s) => s.completedDays);
  const simProgress     = useProgressStore((s) => s.simProgress);
  const getDueCards     = useProgressStore((s) => s.getDueCards);
  const getExamSchedule = useProgressStore((s) => s.getExamSchedule);
  const getDays         = useContentStore((s) => s.getDays);

  const dueCount = getDueCards().length;
  // Only skills that have a program are offered; the others come with their content.
  const available = SKILLS.filter((sk) => getDays(currentLevel, sk, getExamSchedule(sk) ?? undefined).length > 0);
  const skill = available.includes(activeSkill) ? activeSkill : (available[0] ?? activeSkill);
  const schedule = getExamSchedule(skill);
  const days = getDays(currentLevel, skill, schedule);
  const completedCount = completedDays.filter((id) => id.startsWith(`${currentLevel}_${skill}_`)).length;
  const style = SKILL_STYLE[skill];

  let intensity: ReactNode = null;
  if (schedule) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const examDay = new Date(`${schedule.examDate}T00:00:00`);
    const daysLeft = Math.max(0, Math.ceil((examDay.getTime() - today.getTime()) / 86_400_000));
    const remaining = days.length - completedCount;
    if (daysLeft > 0) {
      const perDay = remaining / daysLeft;
      const color = perDay > 1.5 ? 'text-cyber-warn' : perDay > 1.0 ? 'text-cyber-yellow' : 'text-cyber-text';
      intensity = (
        <div className="flex items-center justify-between text-xs">
          <span className="text-cyber-muted">{t('dashboard.intensityLabel')}</span>
          <span className={`font-semibold ${color}`}>
            {perDay.toFixed(1)} {t('dashboard.perDay')} · {schedule.dailyStudyHours} {t('dashboard.hoursPerDay')}
          </span>
        </div>
      );
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-5">
      <h2 className="text-2xl font-bold text-cyber-text px-1">{tr ? 'Çalış' : 'Study'}</h2>

      {/* ── Words ── */}
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold text-cyber-text px-1">{tr ? 'Kelimeler' : 'Words'}</h3>
        <ul className={`${CARD} divide-y divide-cyber-border/70`}>
          <li>
            <button onClick={onReviewOpen} className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-cyber-dark/50 transition-colors">
              <span className="w-9 h-9 rounded-xl bg-cyber-green/10 text-cyber-green flex items-center justify-center shrink-0">
                <RotateCcw size={17} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-cyber-text">{tr ? 'Kelime tekrarı' : 'Word review'}</span>
                <span className="block text-[11px] text-cyber-muted">
                  {dueCount > 0
                    ? (tr ? `${dueCount} kart bekliyor` : `${dueCount} ${dueCount === 1 ? 'card' : 'cards'} due`)
                    : (tr ? 'Şu an bekleyen kart yok; programda çalıştıkça birikir' : 'No cards due; they build up as you study the program')}
                </span>
              </span>
              <ChevronRight size={16} className="text-cyber-muted shrink-0" />
            </button>
          </li>
          <li>
            <button onClick={onDictionaryOpen} className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-cyber-dark/50 transition-colors">
              <span className="w-9 h-9 rounded-xl bg-cyber-blue/10 text-cyber-blue flex items-center justify-center shrink-0">
                <BookMarked size={17} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-cyber-text">{tr ? 'Sözlük' : 'Dictionary'}</span>
                <span className="block text-[11px] text-cyber-muted">{tr ? 'Bütün kelimeler ve kalıplar' : 'All words and phrases'}</span>
              </span>
              <ChevronRight size={16} className="text-cyber-muted shrink-0" />
            </button>
          </li>
        </ul>
      </section>

      {/* ── Day program ── */}
      <section className="flex flex-col gap-2">
        <div className="flex items-end justify-between px-1">
          <h3 className="text-sm font-bold text-cyber-text">{tr ? 'Günlük program' : 'Day program'}</h3>
          <span className="text-xs text-cyber-muted tabular-nums">
            <span className={`font-semibold ${style.text}`}>{completedCount}</span> / {days.length} {tr ? 'gün' : 'days'}
          </span>
        </div>

        {available.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {available.map((sk) => {
              const s = SKILL_STYLE[sk];
              const isActive = sk === skill;
              return (
                <button
                  key={sk}
                  onClick={() => onSkillChange(sk)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border shrink-0 text-xs font-semibold transition-all ${
                    isActive ? s.chip : 'border-cyber-border text-cyber-muted hover:text-cyber-text'}`}
                >
                  <s.Icon size={14} />
                  {t(`skill.${sk}.name`)}
                </button>
              );
            })}
          </div>
        )}

        <div className="h-1.5 bg-cyber-border rounded-full overflow-hidden mx-1">
          <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${days.length ? (completedCount / days.length) * 100 : 0}%` }} />
        </div>

        {intensity && <div className="px-1">{intensity}</div>}

        {schedule ? (
          <div>
            <button
              onClick={() => setPlanOpen((v) => !v)}
              className={`${CARD} w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-cyber-text`}
            >
              <span className="flex items-center gap-2"><CalendarDays size={15} className="text-cyber-muted" />{tr ? 'Çalışma planı' : 'Study plan'}</span>
              {planOpen ? <ChevronUp size={15} className="text-cyber-muted" /> : <ChevronDown size={15} className="text-cyber-muted" />}
            </button>
            {planOpen && (
              <div className="mt-2">
                <StudyPlan
                  days={days}
                  completedDays={completedDays}
                  schedule={schedule}
                  level={currentLevel}
                  skill={skill}
                  onDaySelect={onDaySelect}
                  lang={lang}
                />
              </div>
            )}
          </div>
        ) : (
          <button onClick={onGoToSettings} className="text-left text-xs text-cyber-muted px-1 hover:text-cyber-text">
            {tr
              ? 'Sınav tarihini Diğer sekmesinde ayarlarsan program günlere bölünür ve Ana sayfada bugünün dersi görünür ›'
              : "Set your exam date in the More tab to spread the program over the days and see today's lesson on Home ›"}
          </button>
        )}

        <DayList skill={skill} level={currentLevel} onDaySelect={onDaySelect} />
      </section>

      {/* ── Practice per Deel (0d) ── */}
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold text-cyber-text px-1">{tr ? 'Deel alıştırması' : 'Practice per Deel'}</h3>
        {currentLevel === 'B2' ? (
          <>
            <p className="text-xs text-cyber-muted px-1">
              {tr
                ? 'Bir Deel\'in bütün sınavlardaki görevleri, karışık sırayla, tek tek. Sınavlardaki ilerlemeni etkilemez.'
                : 'All tasks of one Deel from every exam, shuffled, one by one. Does not change your exam progress.'}
            </p>
            <ul className={`${CARD} divide-y divide-cyber-border/70`}>
              {PRACTICE_DEELS.map((deel) => {
                const pool = practicePool(deel);
                const first = pool[0];
                const done = Math.min(simProgress[practiceKey(deel)] ?? 0, pool.length);
                return (
                  <li key={deel}>
                    <button onClick={() => onPracticeOpen(deel)} className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-cyber-dark/50 transition-colors">
                      <span className="w-9 h-9 rounded-xl bg-cyber-purple/10 text-cyber-purple flex items-center justify-center shrink-0 text-sm font-bold tabular-nums">
                        {deel.slice(-1)}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-semibold text-cyber-text">{deel}</span>
                        <span className="block text-[11px] text-cyber-muted tabular-nums">
                          {tr
                            ? `${pool.length} görev · ${dur(first.prepSeconds, tr)} hazırlık · ${dur(first.speakSeconds, tr)} konuşma`
                            : `${pool.length} tasks · ${dur(first.prepSeconds, tr)} prep · ${dur(first.speakSeconds, tr)} speaking`}
                          {done > 0 && (
                            <span className={done >= pool.length ? 'text-cyber-green' : 'text-cyber-yellow'}>
                              {' · '}{done}/{pool.length}
                            </span>
                          )}
                        </span>
                      </span>
                      <ChevronRight size={16} className="text-cyber-muted shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <div className={`${CARD} flex items-center gap-3 px-4 py-3.5 opacity-60`}>
            <span className="w-9 h-9 rounded-xl bg-cyber-purple/10 text-cyber-purple flex items-center justify-center shrink-0">
              <Layers size={17} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-semibold text-cyber-text">{tr ? 'Deel 1, 2 ve 3 görevleri tek tek' : 'Deel 1, 2 and 3 tasks one by one'}</span>
              <span className="block text-[11px] text-cyber-muted">{tr ? 'B1 için yakında' : 'Coming soon for B1'}</span>
            </span>
          </div>
        )}
      </section>

      {/* ── Topic frequency ── */}
      <TopicFrequency lang={lang} />
    </div>
  );
}
