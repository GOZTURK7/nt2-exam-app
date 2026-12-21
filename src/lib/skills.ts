import { Mic2, PenLine, BookOpen, Headphones } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Skill } from '../types';

export const SKILLS: Skill[] = ['spreken', 'schrijven', 'lezen', 'luisteren'];

/**
 * One color per skill, used the same way on every screen and only on small elements
 * (icon, thin bar, tag): Spreken violet, Schrijven blue, Lezen green, Luisteren orange.
 * Full class names, so Tailwind keeps them.
 */
export const SKILL_STYLE: Record<Skill, {
  Icon: LucideIcon;
  label: { tr: string; en: string };
  text: string;   // icon and tag text
  bar: string;    // bar fill
  soft: string;   // icon tile background
  chip: string;   // selected chip: border + text + background
}> = {
  spreken: {
    Icon: Mic2, label: { tr: 'Konuşma', en: 'Speaking' },
    text: 'text-cyber-purple', bar: 'bg-cyber-purple', soft: 'bg-cyber-purple/10',
    chip: 'border-cyber-purple/40 text-cyber-purple bg-cyber-purple/10',
  },
  schrijven: {
    Icon: PenLine, label: { tr: 'Yazma', en: 'Writing' },
    text: 'text-cyber-blue', bar: 'bg-cyber-blue', soft: 'bg-cyber-blue/10',
    chip: 'border-cyber-blue/40 text-cyber-blue bg-cyber-blue/10',
  },
  lezen: {
    Icon: BookOpen, label: { tr: 'Okuma', en: 'Reading' },
    text: 'text-cyber-green', bar: 'bg-cyber-green', soft: 'bg-cyber-green/10',
    chip: 'border-cyber-green/40 text-cyber-green bg-cyber-green/10',
  },
  luisteren: {
    Icon: Headphones, label: { tr: 'Dinleme', en: 'Listening' },
    text: 'text-cyber-orange', bar: 'bg-cyber-orange', soft: 'bg-cyber-orange/10',
    chip: 'border-cyber-orange/40 text-cyber-orange bg-cyber-orange/10',
  },
};
