import { useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, CalendarDays } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import type { ProgramDay, Skill } from '../../types';
import ScreenHeader from '../ui/ScreenHeader';
import DayList from './DayList';
import StudyPlan from './StudyPlan';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';

interface Props {
  activeSkill: Skill;
  onSkillChange: (skill: Skill) => void;
  onDaySelect: (day: ProgramDay) => void;
  onGoToSettings: () => void;
  onBack: () => void;
}

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';

/** Every day of the program, the study plan by date and the pace needed: opened from Study. */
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
    <div>
      <ScreenHeader
        onBack={onBack}
        right={
          <span className="text-xs text-cyber-muted tabular-nums shrink-0">
            <span className={`font-semibold ${style.text}`}>{completedCount}</span> / {days.length} {tr ? 'gün' : 'days'}
          </span>
        }
      >
        <p className="text-[11px] text-cyber-muted">{lang === 'tr' ? style.label.tr : style.label.en}</p>
        <h2 className="text-sm font-bold text-cyber-text">{tr ? 'Günlük program' : 'Day program'}</h2>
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

        {intensity && <div className="px-1">{intensity}</div>}

        {schedule ? (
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
      </div>
    </div>
  );
}
