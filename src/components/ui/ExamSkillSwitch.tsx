import { SKILL_STYLE } from '../../lib/skills';
import type { Skill } from '../../types';

/** The skills that have exams, side by side in the Exams tab. */
export const EXAM_SKILLS: Skill[] = ['spreken', 'schrijven', 'lezen'];

export default function ExamSkillSwitch({ value, onChange, lang }: {
  value: Skill;
  onChange: (skill: Skill) => void;
  lang: 'tr' | 'en';
}) {
  return (
    <div role="tablist" className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-cyber-card border border-cyber-border/70 shadow-card">
      {EXAM_SKILLS.map((sk) => {
        const { Icon, label, text } = SKILL_STYLE[sk];
        const on = sk === value;
        return (
          <button
            key={sk}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(sk)}
            className={`flex items-center justify-center gap-1.5 min-[360px]:gap-2 py-2 rounded-xl text-[13px] min-[360px]:text-sm font-semibold transition-all ${
              on ? 'bg-cyber-brandsoft text-cyber-brand' : 'text-cyber-muted hover:text-cyber-text'}`}
          >
            <Icon size={15} className={on ? text : ''} />
            {lang === 'tr' ? label.tr : label.en}
          </button>
        );
      })}
    </div>
  );
}
