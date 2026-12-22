import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, CalendarDays, AlertCircle, CheckCircle2, ChevronRight } from 'lucide-react';
import { useProgressStore, buildDayId } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import type { ProgramDay, Skill } from '../../types';
import ScreenHeader from '../ui/ScreenHeader';
import DayList from './DayList';
import StudyPlan from './StudyPlan';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';
import { buildLessonPlan, fmtHours, parseDateKey, HOURS_MAX } from '../../lib/lessonPlan';
import { WORDS_PER_HOUR } from '../../lib/schedule';

interface Props {
  activeSkill: Skill;
  onSkillChange: (skill: Skill) => void;
  onDaySelect: (day: ProgramDay) => void;
  onGoToSettings: () => void;
  onBack: () => void;
}

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

/** Every lesson of the program with its day, the plan by date and whether it fits the exam date: opened from Study. */
export default function AllDaysScreen({ activeSkill, onSkillChange, onDaySelect, onGoToSettings, onBack }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';

  const [planOpen, setPlanOpen] = useState(false);

  const currentLevel    = useProgressStore((s) => s.currentLevel);
  const completedDays   = useProgressStore((s) => s.completedDays);
  const getExamSchedule = useProgressStore((s) => s.getExamSchedule);
  const getDays         = useContentStore((s) => s.getDays);

  const available = SKILLS.filter((sk) => getDays(currentLevel, sk, getExamSchedule(sk) ?? undefined).length > 0);
  const skill = available.includes(activeSkill) ? activeSkill : (available[0] ?? activeSkill);
  const schedule = getExamSchedule(skill);
  const days = getDays(currentLevel, skill, schedule);
  const completedCount = completedDays.filter((id) => id.startsWith(`${currentLevel}_${skill}_`)).length;
  const style = SKILL_STYLE[skill];

  const plan = buildLessonPlan(days, schedule, completedDays, currentLevel, skill);
  const changeLink = (
    <button onClick={onGoToSettings} className="flex items-center gap-0.5 text-xs font-semibold text-cyber-brand mt-1">
      {tr ? 'Süreyi ya da tarihi değiştir' : 'Change the hours or the date'}<ChevronRight size={14} />
    </button>
  );

  // Whether the remaining words fit the exam date at the chosen hours (the program's own rate).
  let pace: ReactNode = null;
  if (plan.status === 'exam-passed') {
    const date = new Intl.DateTimeFormat(tr ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      .format(parseDateKey(plan.examDate));
    pace = (
      <div className={`${CARD} px-4 py-3 flex gap-2.5`}>
        <CalendarDays size={17} className="text-cyber-muted shrink-0 mt-0.5" />
        <div className="text-xs text-cyber-text">
          <p className="font-semibold">{plan.examToday ? (tr ? 'Sınav bugün' : 'The exam is today') : (tr ? `Sınav tarihi geçti (${date})` : `The exam date has passed (${date})`)}</p>
          <p className="text-cyber-muted mt-0.5">{tr ? 'Yeni bir sınav tarihi girersen dersler bugünden itibaren yeniden günlere dağıtılır.' : 'Enter a new exam date and the lessons are spread over the days again from today.'}</p>
          {changeLink}
        </div>
      </div>
    );
  } else if (plan.status === 'ok' && plan.pace) {
    const p = plan.pace;
    const perDay = Math.round(p.wordsPerDay);
    pace = p.fits ? (
      <p className="flex items-center gap-1.5 px-1 text-xs text-cyber-muted">
        <CheckCircle2 size={14} className="text-cyber-green shrink-0" />
        {tr
          ? `Sınava ${p.daysLeft} gün · günde ≈ ${perDay} kelime · günde ${fmtHours(p.hours, lang)} saat yetiyor`
          : `${p.daysLeft} days to the exam · ≈ ${perDay} words a day · ${fmtHours(p.hours, lang)} h a day is enough`}
      </p>
    ) : (
      <div className="rounded-2xl border border-cyber-warn/40 bg-cyber-warn/5 px-4 py-3 flex gap-2.5">
        <AlertCircle size={17} className="text-cyber-warn shrink-0 mt-0.5" />
        <div className="text-xs text-cyber-text">
          <p className="font-semibold text-cyber-warn">{tr ? 'Bu tarihe yetişmiyor' : 'Not enough time for this date'}</p>
          <p className="mt-1">
            {tr
              ? `Sınava ${p.daysLeft} gün kaldı ve ${p.remainingWords} kelime var: günde ≈ ${perDay} kelime. Program 1 saate ≈ ${WORDS_PER_HOUR} kelime koyuyor (kalıplar ve konuşma görevleriyle). Bu yüzden günde ≈ ${fmtHours(p.hoursNeeded, lang)} saat gerekir; sen ${fmtHours(p.hours, lang)} saat seçtin. ${p.hoursToChoose !== null ? `Ayarda en az ${fmtHours(p.hoursToChoose, lang)} saat seç.` : `Ayarın en yükseği olan ${HOURS_MAX} saat bile yetmez; sınav tarihini ileri al.`}`
              : `${p.daysLeft} days to the exam and ${p.remainingWords} words left: ≈ ${perDay} words a day. The program puts ≈ ${WORDS_PER_HOUR} words in an hour (with phrases and speaking tasks), so it needs ≈ ${fmtHours(p.hoursNeeded, lang)} hours a day; you chose ${fmtHours(p.hours, lang)}. ${p.hoursToChoose !== null ? `Choose at least ${fmtHours(p.hoursToChoose, lang)} hours.` : `Even the maximum of ${HOURS_MAX} hours is not enough; move the exam date.`}`}
          </p>
          {changeLink}
        </div>
      </div>
    );
  }

  return (
    <div>
      <ScreenHeader
        onBack={onBack}
        right={
          <span className="text-xs text-cyber-muted tabular-nums shrink-0">
            <span className={`font-semibold ${style.text}`}>{completedCount}</span> / {days.length} {tr ? 'ders' : 'lessons'}
          </span>
        }
      >
        <p className="text-[11px] text-cyber-muted">{lang === 'tr' ? style.label.tr : style.label.en}</p>
        <h2 className="text-sm font-bold text-cyber-text">{tr ? 'Ders programı' : 'Lesson program'}</h2>
      </ScreenHeader>

      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-3">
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

        {pace}

        {plan.status === 'ok' ? (
          <div>
            <button
              onClick={() => setPlanOpen((v) => !v)}
              className={`${CARD} w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-cyber-text`}
            >
              <span className="flex items-center gap-2"><CalendarDays size={15} className="text-cyber-muted" />{tr ? 'Tarihe göre plan' : 'Plan by date'}</span>
              {planOpen ? <ChevronUp size={15} className="text-cyber-muted" /> : <ChevronDown size={15} className="text-cyber-muted" />}
            </button>
            {planOpen && (
              <div className="mt-2">
                <StudyPlan
                  plan={plan}
                  isDone={(d) => completedDays.includes(buildDayId(currentLevel, skill, d.dayNumber))}
                  onDaySelect={onDaySelect}
                  lang={lang}
                />
              </div>
            )}
          </div>
        ) : plan.status === 'none' && (
          <button onClick={onGoToSettings} className="text-left text-xs text-cyber-muted px-1 hover:text-cyber-text">
            {tr
              ? 'Sınav tarihini Diğer sekmesinde ayarlarsan dersler günlere dağıtılır ve Ana sayfada bugünün dersi görünür ›'
              : "Set your exam date in the More tab to spread the lessons over the days and see today's lesson on Home ›"}
          </button>
        )}

        <DayList skill={skill} level={currentLevel} onDaySelect={onDaySelect} />
      </div>
    </div>
  );
}
