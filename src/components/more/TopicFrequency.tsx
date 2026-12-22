import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { topicFrequency } from '../../data/topicFrequency';
import type { FreqTier, SkillCode } from '../../data/topicFrequency';
import { SKILLS, SKILL_STYLE } from '../../lib/skills';
import type { Skill } from '../../types';

// Which exam topics come up how often (an estimate; the source note is in the section above
// this card, in MoreScreen). Skills in the colors used everywhere else (SKILL_STYLE).

const TIER_LABEL: Record<FreqTier, { tr: string; en: string }> = {
  3: { tr: 'Çok sık', en: 'Very often' },
  2: { tr: 'Sık',     en: 'Often' },
  1: { tr: 'Ara sıra', en: 'Sometimes' },
};

const SKILL_OF: Record<SkillCode, Skill> = { sp: 'spreken', sw: 'schrijven', lz: 'lezen', ls: 'luisteren' };

function Dots({ tier }: { tier: FreqTier }) {
  return (
    <div className="flex gap-0.5 items-center shrink-0" aria-hidden>
      {([1, 2, 3] as FreqTier[]).map((t) => (
        <span
          key={t}
          className={`w-2 h-2 rounded-full ${t <= tier ? 'bg-cyber-brand' : 'bg-cyber-border'}`}
        />
      ))}
    </div>
  );
}

export default function TopicFrequency({ lang }: { lang: 'tr' | 'en' }) {
  const tr = lang === 'tr';
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold text-cyber-text">
            {tr ? 'Konular ve sıklıkları' : 'Topics and how often they come up'}
          </p>
          <p className="text-xs text-cyber-muted mt-0.5">
            {tr
              ? `${topicFrequency.length} konu · B2 · hangi becerilerde çıktığıyla`
              : `${topicFrequency.length} topics · B2 · with the skills they come up in`}
          </p>
        </div>
        {open
          ? <ChevronUp size={16} className="text-cyber-muted shrink-0" />
          : <ChevronDown size={16} className="text-cyber-muted shrink-0" />}
      </button>

      {open && (
        <>
          {/* Legend: frequency, then skills */}
          <div className="flex flex-col gap-1.5 px-4 py-2.5 border-t border-cyber-border/70">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {([3, 2, 1] as FreqTier[]).map((t) => (
                <div key={t} className="flex items-center gap-1.5">
                  <Dots tier={t} />
                  <span className="text-[11px] text-cyber-muted">{tr ? TIER_LABEL[t].tr : TIER_LABEL[t].en}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {SKILLS.map((s) => {
                const { Icon, label, text } = SKILL_STYLE[s];
                return (
                  <span key={s} className="flex items-center gap-1 text-[11px] text-cyber-muted">
                    <Icon size={12} className={text} />
                    {tr ? label.tr : label.en}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Topic rows; a tap shows example subtopics */}
          <ul className="divide-y divide-cyber-border/70 border-t border-cyber-border/70">
            {topicFrequency.map((topic) => (
              <li key={topic.id}>
                <button
                  onClick={() => setExpanded(expanded === topic.id ? null : topic.id)}
                  aria-expanded={expanded === topic.id}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left"
                >
                  <Dots tier={topic.tier} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-cyber-text leading-snug">{topic.nl}</p>
                    <p className="text-xs text-cyber-muted mt-0.5">{tr ? topic.tr : topic.en}</p>
                  </div>
                  <div
                    className="flex gap-1 shrink-0"
                    aria-label={SKILLS.filter((s) => topic.skills.some((c) => SKILL_OF[c] === s))
                      .map((s) => (tr ? SKILL_STYLE[s].label.tr : SKILL_STYLE[s].label.en)).join(', ')}
                  >
                    {SKILLS.map((s) => {
                      const { Icon, text } = SKILL_STYLE[s];
                      const on = topic.skills.some((c) => SKILL_OF[c] === s);
                      return <Icon key={s} size={13} className={on ? text : 'text-cyber-border'} aria-hidden />;
                    })}
                  </div>
                </button>
                {expanded === topic.id && (
                  <p className="px-4 pb-3 -mt-1 ml-[46px] text-xs text-cyber-muted italic leading-relaxed">
                    {topic.examplesNl}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
