import { useTranslation } from 'react-i18next';
import { CheckCircle2, Circle, ChevronRight } from 'lucide-react';
import type { ProgramDay } from '../../types';
import { LESSON_TONE, type LessonDateTone } from '../../lib/lessonPlan';

interface DayCardProps {
  day: ProgramDay;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onOpen: () => void;
  /** The lesson's day in the plan (none without an exam date or once done). */
  dateLabel?: { text: string; tone: LessonDateTone } | null;
}

/** One lesson of the program as a list row: done toggle, title, its day in the plan, task and word count. */
export default function DayCard({ day, isCompleted, onToggleComplete, onOpen, dateLabel }: DayCardProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';
  const title = day.titleTranslations[lang] ?? day.titleTranslations['en'] ?? '';

  return (
    <li className="flex items-center gap-1">
      <button
        onClick={onToggleComplete}
        aria-label={isCompleted ? t('common.complete') : t('common.markDone')}
        aria-pressed={isCompleted}
        className="shrink-0 p-3 pr-1.5 transition-transform active:scale-90"
      >
        {isCompleted
          ? <CheckCircle2 size={21} className="text-cyber-green" />
          : <Circle size={21} className="text-cyber-border hover:text-cyber-muted transition-colors" />}
      </button>
      <button onClick={onOpen} className="flex-1 min-w-0 flex items-center gap-2 py-3 pr-3 text-left">
        <span className="flex-1 min-w-0">
          <span className={`block text-sm font-semibold truncate ${isCompleted ? 'text-cyber-muted line-through' : 'text-cyber-text'}`}>
            {title}
          </span>
          <span className="block text-[11px] text-cyber-muted truncate">
            {day.wordTasks.length > 0 ? `${day.wordTasks.length} ${tr ? 'konuşma görevi' : (day.wordTasks.length > 1 ? 'speaking tasks' : 'speaking task')}` : day.examType} · {day.vocabulary.length} {tr ? 'kelime' : 'words'} · {day.functionalPhrases.length} {tr ? 'kalıp' : 'phrases'}
          </span>
        </span>
        {dateLabel && (
          <span className={`text-[11px] font-semibold tabular-nums shrink-0 ${LESSON_TONE[dateLabel.tone]}`}>{dateLabel.text}</span>
        )}
        <ChevronRight size={16} className="text-cyber-muted shrink-0" />
      </button>
    </li>
  );
}
