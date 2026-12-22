import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ProgramDay, Skill } from '../../types';
import { useProgressStore, buildDayId } from '../../store/useProgressStore';
import { useBackHandler } from '../../hooks/useBackLayers';
import ScreenHeader from '../ui/ScreenHeader';
import { SKILL_STYLE } from '../../lib/skills';
import FlashcardTab from './FlashcardTab';
import ExamTab from './ExamTab';
import WordTasks from './WordTasks';

interface StudyScreenProps {
  day: ProgramDay;
  skill: Skill;
  onBack: () => void;
}

/**
 * One day of the program as a short lesson in two steps: ① the words and phrases, ② a speaking
 * task, then "finish the day". The bar at the bottom moves between the steps (within thumb reach);
 * the steps at the top can be tapped too.
 */
export default function StudyScreen({ day, skill, onBack }: StudyScreenProps) {
  const { i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';
  const [step, setStep] = useState<0 | 1>(0);

  const currentLevel = useProgressStore((s) => s.currentLevel);
  const completeDay = useProgressStore((s) => s.completeDay);
  const isDayCompleted = useProgressStore((s) => s.isDayCompleted);

  const dayId = buildDayId(currentLevel, skill, day.dayNumber);
  const isCompleted = isDayCompleted(dayId);
  const title = day.titleTranslations[lang] ?? day.titleTranslations.en ?? '';

  const goStep = (s: 0 | 1) => {
    setStep(s);
    window.scrollTo(0, 0);
  };

  // The phone's back gesture on the speaking step goes back to the words first.
  useBackHandler(() => {
    if (step === 1) {
      goStep(0);
      return true;
    }
    return false;
  });

  const steps: { label: string }[] = [
    { label: tr ? 'Kelimeler' : 'Words' },
    { label: tr ? 'Konuşma' : 'Speaking' },
  ];

  const stepBar = (
    <ol className="flex items-center gap-2" aria-label={tr ? 'Dersin adımları' : 'Lesson steps'}>
      {steps.map((s, i) => {
        const active = i === step;
        const passed = i < step;
        return (
          <li key={s.label} className="flex items-center gap-2 flex-1 min-w-0">
            <button
              onClick={() => goStep(i as 0 | 1)}
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-1.5 min-w-0 text-xs font-semibold transition-colors ${
                active ? 'text-cyber-brand' : passed ? 'text-cyber-text' : 'text-cyber-muted'}`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                active ? 'bg-cyber-brand text-cyber-surface' : 'bg-cyber-border/70 text-cyber-muted'}`}>
                {i + 1}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
            <span className="flex-1 h-px bg-cyber-border" />
          </li>
        );
      })}
      <li className="shrink-0" title={isCompleted ? (tr ? 'Ders tamamlandı' : 'Lesson done') : undefined}>
        <CheckCircle2 size={18} className={isCompleted ? 'text-cyber-green' : 'text-cyber-border'} />
      </li>
    </ol>
  );

  return (
    <div>
      <ScreenHeader onBack={onBack} below={stepBar}>
        <p className="text-[11px] text-cyber-muted">
          {tr ? SKILL_STYLE[skill].label.tr : SKILL_STYLE[skill].label.en}
          {isCompleted && <span className="ml-1.5 text-cyber-green">✓ {tr ? 'tamamlandı' : 'done'}</span>}
        </p>
        <h2 className="text-sm font-bold text-cyber-text leading-snug truncate">{title}</h2>
      </ScreenHeader>

      <div className="pb-28">
        {step === 0
          ? <FlashcardTab day={day} />
          : day.wordTasks.length > 0 ? <WordTasks day={day} /> : <ExamTab day={day} />}
      </div>

      {/* Bottom bar: the next move, within thumb reach */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-cyber-card/95 backdrop-blur-md border-t border-cyber-border safe-area-inset-bottom">
        <div className="max-w-lg mx-auto px-4 py-3 flex gap-3">
          {step === 0 ? (
            <button
              onClick={() => goStep(1)}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
            >
              {tr ? 'Konuşmaya geç' : 'Go to speaking'}
              <ArrowRight size={17} />
            </button>
          ) : (
            <>
              <button
                onClick={() => goStep(0)}
                className="flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-2xl border border-cyber-border text-cyber-text text-sm font-semibold hover:border-cyber-muted transition-all active:scale-[0.99]"
              >
                <ArrowLeft size={16} />
                {tr ? 'Kelimeler' : 'Words'}
              </button>
              {isCompleted ? (
                <button
                  onClick={onBack}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-cyber-green/50 text-cyber-green text-sm font-bold active:scale-[0.99]"
                >
                  <CheckCircle2 size={17} />
                  {tr ? 'Ders tamamlandı · Kapat' : 'Lesson done · Close'}
                </button>
              ) : (
                // Not orange: on this step the screen's main button is "record" (one orange button per screen).
                <button
                  onClick={() => { completeDay(dayId); onBack(); }}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-cyber-green/60 bg-cyber-green/10 text-cyber-green text-sm font-bold hover:bg-cyber-green/20 transition-all active:scale-[0.99]"
                >
                  <CheckCircle2 size={17} />
                  {tr ? 'Dersi bitir' : 'Finish the lesson'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
