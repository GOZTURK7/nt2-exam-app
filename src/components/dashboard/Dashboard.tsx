import { useTranslation } from 'react-i18next';
import { RotateCcw, BookMarked, ChevronRight, Layers, ArrowRight, CheckCircle2, CalendarDays, AlertCircle } from 'lucide-react';
import { PRACTICE_DEELS, practiceKey, practicePool } from '../../data/deelPractice';
import { PRACTICE_GROUP, PRACTICE_TYPES, schrijfPracticePool } from '../../data/schrijfPractice';
import { doneInRound, useSchrijfOefenStore } from '../../store/useSchrijfOefenStore';
import { useProgressStore, buildDayId } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import type { ProgramDay, SchrijfTaskType, SimDeel, Skill } from '../../types';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';
import { buildLessonPlan, lessonDateLabel, LESSON_TONE } from '../../lib/lessonPlan';

interface DashboardProps {
  activeSkill: Skill;
  onSkillChange: (skill: Skill) => void;
  onDaySelect: (day: ProgramDay) => void;
  onAllDaysOpen: () => void;
  onReviewOpen: () => void;
  onDictionaryOpen: () => void;
  onPracticeOpen: (deel: SimDeel) => void;
  onWritingPracticeOpen: (type: SchrijfTaskType) => void;
}

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

/** "5 sn" / "2 dk" (tr), "5 s" / "2 min" (en). */
const dur = (s: number, tr: boolean) => (s < 60 ? `${s} ${tr ? 'sn' : 's'}` : `${s / 60} ${tr ? 'dk' : 'min'}`);

/**
 * The "Study" tab, one thing per block: the next lesson of the day program (all days behind
 * one row), practice per Deel (0d), the writing task practice, then the word tools. Every row
 * opens one screen.
 */
export default function Dashboard({ activeSkill, onSkillChange, onDaySelect, onAllDaysOpen, onReviewOpen, onDictionaryOpen, onPracticeOpen, onWritingPracticeOpen }: DashboardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';

  const currentLevel    = useProgressStore((s) => s.currentLevel);
  const completedDays   = useProgressStore((s) => s.completedDays);
  const simProgress     = useProgressStore((s) => s.simProgress);
  const getDueCards     = useProgressStore((s) => s.getDueCards);
  const getExamSchedule = useProgressStore((s) => s.getExamSchedule);
  const getDays         = useContentStore((s) => s.getDays);
  const writingTasks    = useSchrijfOefenStore((s) => s.tasks);
  const writingRound    = useSchrijfOefenStore((s) => s.round);

  const dueCount = getDueCards().length;
  // Only skills that have a program are offered; the others come with their content.
  const available = SKILLS.filter((sk) => getDays(currentLevel, sk, getExamSchedule(sk) ?? undefined).length > 0);
  const skill = available.includes(activeSkill) ? activeSkill : (available[0] ?? activeSkill);
  const days = getDays(currentLevel, skill, getExamSchedule(skill));
  const isDone = (d: ProgramDay) => completedDays.includes(buildDayId(currentLevel, skill, d.dayNumber));
  const completedCount = days.filter(isDone).length;
  const next = days.find((d) => !isDone(d));
  const style = SKILL_STYLE[skill];
  const plan = buildLessonPlan(days, getExamSchedule(skill), completedDays, currentLevel, skill);
  const nextDate = next ? lessonDateLabel(plan, next, false, lang) : null;
  const behind = plan.status === 'ok' && plan.pace !== null && !plan.pace.fits;

  return (
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-5">
      <h2 className="text-2xl font-bold text-cyber-text px-1">{tr ? 'Çalış' : 'Study'}</h2>

      {available.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 -mt-2">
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

      {/* ── Today's lesson: the first day not done yet ── */}
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-bold text-cyber-text px-1">{tr ? 'Bugünün dersi' : "Today's lesson"}</h3>
        {days.length === 0 ? (
          <div className={`${CARD} flex items-center gap-3 px-4 py-3.5 opacity-60`}>
            <span className="w-9 h-9 rounded-xl bg-cyber-border/50 text-cyber-muted flex items-center justify-center shrink-0">
              <CalendarDays size={17} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-semibold text-cyber-text">{tr ? 'Ders programı' : 'Lesson program'}</span>
              <span className="block text-[11px] text-cyber-muted">{tr ? `${currentLevel} için yakında` : `Coming soon for ${currentLevel}`}</span>
            </span>
          </div>
        ) : (
          <div className={`${CARD} overflow-hidden`}>
            <div className="p-4 flex flex-col gap-3">
              {next ? (
                <>
                  <div className="flex items-start gap-3">
                    <span className={`w-10 h-10 rounded-xl ${style.soft} ${style.text} flex items-center justify-center shrink-0 text-sm font-bold tabular-nums`}>
                      {next.dayNumber}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-base font-bold text-cyber-text leading-snug">
                        {next.titleTranslations[lang] ?? next.titleTranslations.en}
                      </p>
                      <p className="text-[11px] text-cyber-muted mt-0.5 tabular-nums">
                        {next.vocabulary.length} {tr ? 'kelime' : 'words'} · {next.functionalPhrases.length} {tr ? 'kalıp' : 'phrases'} · {next.wordTasks.length > 1
                          ? `${next.wordTasks.length} ${tr ? 'konuşma görevi' : 'speaking tasks'}`
                          : (tr ? 'konuşma görevi' : 'speaking task')}
                      </p>
                      {nextDate && (
                        <p className={`text-[11px] font-semibold mt-1 ${LESSON_TONE[nextDate.tone]}`}>
                          {nextDate.tone === 'future' ? (tr ? `Planda: ${nextDate.text}` : `Planned: ${nextDate.text}`) : nextDate.text}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onDaySelect(next)}
                    className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
                  >
                    <span>{completedCount === 0 ? (tr ? 'Derse başla' : 'Start the lesson') : (tr ? 'Derse devam et' : 'Continue')}</span>
                    <ArrowRight size={18} />
                  </button>
                </>
              ) : (
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={22} className="text-cyber-green shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold text-cyber-text">{tr ? 'Program tamam' : 'Program complete'}</p>
                    <p className="text-[11px] text-cyber-muted mt-0.5">
                      {tr
                        ? 'Bütün dersleri bitirdin. Kelime tekrarıyla ve Deel alıştırmasıyla devam edebilirsin.'
                        : 'You finished every lesson. Keep going with word review and practice per Deel.'}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-cyber-border rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${(completedCount / days.length) * 100}%` }} />
                </div>
                <span className="text-[11px] text-cyber-muted tabular-nums">{completedCount}/{days.length} {tr ? 'ders' : 'lessons'}</span>
              </div>
            </div>
            <button
              onClick={onAllDaysOpen}
              className="w-full flex items-center gap-2 px-4 py-3 border-t border-cyber-border/70 text-left text-sm text-cyber-text hover:bg-cyber-dark/50 transition-colors"
            >
              <CalendarDays size={15} className="text-cyber-muted" />
              <span className="flex-1">{tr ? 'Bütün dersler ve plan' : 'All lessons and plan'}</span>
              {behind && (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-cyber-warn">
                  <AlertCircle size={13} />{tr ? 'Yetişmiyor' : 'Not enough time'}
                </span>
              )}
              <ChevronRight size={16} className="text-cyber-muted" />
            </button>
          </div>
        )}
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

      {/* ── Writing task practice (B2 only: the writing exams are B2) ── */}
      {currentLevel === 'B2' && (
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-cyber-text px-1">{tr ? 'Yazma alıştırması' : 'Writing practice'}</h3>
          <p className="text-xs text-cyber-muted px-1">
            {tr
              ? 'Bir görev türünün bütün deneme sınavlarındaki görevleri, karışık sırayla, tek tek; süre yok. Sınavlardaki cevaplarını etkilemez.'
              : 'All tasks of one type from every practice exam, shuffled, one by one; no timer. Does not change your exam answers.'}
          </p>
          <ul className={`${CARD} divide-y divide-cyber-border/70`}>
            {PRACTICE_TYPES.map((type) => {
              const pool = schrijfPracticePool(type);
              const g = PRACTICE_GROUP[type];
              const done = pool.filter((t) => doneInRound(writingTasks[t.id], writingRound[type] ?? 0)).length;
              return (
                <li key={type}>
                  <button onClick={() => onWritingPracticeOpen(type)} className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-cyber-dark/50 transition-colors">
                    <span className="w-9 h-9 rounded-xl bg-cyber-blue/10 text-cyber-blue flex items-center justify-center shrink-0 text-[11px] font-bold tabular-nums">
                      {g.nrs}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold text-cyber-text">{g[lang]}</span>
                      <span className="block text-[11px] text-cyber-muted tabular-nums">
                        {tr ? `${g.nrs}. görevler · ${pool.length} görev` : `Tasks ${g.nrs} · ${pool.length} tasks`}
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
        </section>
      )}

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
                    : (tr ? 'Şu an bekleyen kart yok; derslerde çalıştıkça birikir' : 'No cards due; they build up as you do the lessons')}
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
    </div>
  );
}
