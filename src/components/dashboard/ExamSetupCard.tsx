import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ChevronDown, ChevronUp, Mic2, PenLine, BookOpen, Headphones, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useProgressStore, buildDayId } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import { paceFor, fmtHours, localDateKey, HOURS_MAX, HOURS_STEP } from '../../lib/lessonPlan';
import type { Skill } from '../../types';

interface ExamSetupCardProps {
  skill: Skill;
  forceOpen?: boolean;
}

const SKILL_META: Record<Skill, { Icon: typeof Mic2; color: string; label: { tr: string; en: string } }> = {
  spreken:   { Icon: Mic2,       color: 'text-cyber-purple', label: { tr: 'Konuşma',  en: 'Speaking'  } },
  schrijven: { Icon: PenLine,    color: 'text-cyber-blue',   label: { tr: 'Yazma',    en: 'Writing'   } },
  lezen:     { Icon: BookOpen,   color: 'text-cyber-green',  label: { tr: 'Okuma',    en: 'Reading'   } },
  luisteren: { Icon: Headphones, color: 'text-cyber-orange', label: { tr: 'Dinleme',  en: 'Listening' } },
};

export default function ExamSetupCard({ skill, forceOpen = false }: ExamSetupCardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const setExamSchedule = useProgressStore((s) => s.setExamSchedule);
  const getExamSchedule = useProgressStore((s) => s.getExamSchedule);
  const { Icon, color, label } = SKILL_META[skill];

  const existing = getExamSchedule(skill);
  const currentLevel = useProgressStore((s) => s.currentLevel);
  const completedDays = useProgressStore((s) => s.completedDays);
  const getDays = useContentStore((s) => s.getDays);

  const todayStr = localDateKey(new Date());
  const [open, setOpen] = useState(forceOpen);
  const [localDate, setLocalDate] = useState(existing?.examDate ?? '');
  const [localHours, setLocalHours] = useState(existing?.dailyStudyHours ?? 2);

  // Live check while choosing: do the words left fit the date at these hours?
  const remainingWords = getDays(currentLevel, skill, existing)
    .filter((d) => !completedDays.includes(buildDayId(currentLevel, skill, d.dayNumber)))
    .reduce((sum, d) => sum + d.vocabulary.length, 0);
  const pace = localDate ? paceFor(remainingWords, localDate, localHours) : null;
  const restarts = !!existing && (existing.examDate !== localDate || existing.dailyStudyHours !== localHours);

  function handleSave() {
    if (!localDate) return;
    setExamSchedule(skill, localDate, localHours);
    setOpen(false);
  }

  return (
    <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card overflow-hidden">
      {/* Header row — always visible */}
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="flex items-center gap-2">
          <CalendarDays size={14} className="text-cyber-muted" />
          <Icon size={13} className={color} />
          <span className={`tabular-nums text-xs font-bold ${color}`}>
            {lang === 'tr' ? label.tr : label.en}
          </span>
          <span className="tabular-nums text-[11px] text-cyber-muted/60">
            · {t('dashboard.examDate')}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {existing && !open && (
            <span className="tabular-nums text-[10px] text-cyber-muted">
              {existing.examDate} · {existing.dailyStudyHours} {t('dashboard.hoursPerDay')}
            </span>
          )}
          {open ? (
            <ChevronUp size={14} className="text-cyber-muted" />
          ) : (
            <ChevronDown size={14} className="text-cyber-muted" />
          )}
        </div>
      </button>

      {/* Collapsible form */}
      {open && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-cyber-border">
          {/* Date input */}
          <div className="flex flex-col gap-1 mt-3">
            <label className="tabular-nums text-[11px] text-cyber-muted">
              {t('dashboard.examDate')}
            </label>
            <input
              type="date"
              min={todayStr}
              value={localDate}
              onChange={(e) => setLocalDate(e.target.value)}
              className="w-full bg-cyber-surface border border-cyber-border rounded-lg
                px-3 py-2 tabular-nums text-sm text-cyber-text
                focus:outline-none focus:border-cyber-purple"
            />
          </div>

          {/* Hours input */}
          <div className="flex flex-col gap-1">
            <label className="tabular-nums text-[11px] text-cyber-muted">
              {t('dashboard.dailyHours')}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={HOURS_STEP}
                max={HOURS_MAX}
                step={HOURS_STEP}
                value={localHours}
                onChange={(e) => setLocalHours(Number(e.target.value))}
                className="flex-1 accent-cyber-purple"
              />
              <span className="tabular-nums text-sm font-bold text-cyber-yellow w-14 text-right">
                {localHours} {t('dashboard.hoursUnit')}
              </span>
            </div>
          </div>

          {pace && (pace.fits ? (
            <p className="flex gap-1.5 text-[11px] text-cyber-muted">
              <CheckCircle2 size={13} className="text-cyber-green shrink-0 mt-px" />
              {lang === 'tr'
                ? `Bu ayarla yetişir: ${pace.daysLeft} günde ${pace.remainingWords} kelime, günde ≈ ${Math.round(pace.wordsPerDay)} kelime.`
                : `This fits: ${pace.remainingWords} words in ${pace.daysLeft} days, ≈ ${Math.round(pace.wordsPerDay)} words a day.`}
            </p>
          ) : (
            <p className="flex gap-1.5 text-[11px] text-cyber-warn">
              <AlertCircle size={13} className="shrink-0 mt-px" />
              {lang === 'tr'
                ? `Bu tarihe yetişmez: ${pace.daysLeft} günde ${pace.remainingWords} kelime, günde ≈ ${Math.round(pace.wordsPerDay)} kelime. ${pace.hoursToChoose !== null ? `Ayarı en az ${fmtHours(pace.hoursToChoose, lang)} saat yap.` : `${HOURS_MAX} saat bile yetmez; tarihi ileri al.`}`
                : `Not enough time: ${pace.remainingWords} words in ${pace.daysLeft} days, ≈ ${Math.round(pace.wordsPerDay)} words a day. ${pace.hoursToChoose !== null ? `Set at least ${fmtHours(pace.hoursToChoose, lang)} hours.` : `Even ${HOURS_MAX} hours is not enough; move the date.`}`}
            </p>
          ))}
          {restarts && (
            <p className="text-[11px] text-cyber-muted">
              {lang === 'tr' ? 'Kaydedince plan bugünden yeniden kurulur.' : 'Saving starts the plan again from today.'}
            </p>
          )}

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={!localDate}
            className="mt-1 w-full py-2 rounded-lg tabular-nums text-xs font-bold
              bg-cyber-accent text-cyber-onaccent
              disabled:opacity-40 disabled:cursor-not-allowed
              transition-opacity"
          >
            {t('common.save')}
          </button>
        </div>
      )}
    </div>
  );
}
