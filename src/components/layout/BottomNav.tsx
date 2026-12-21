import { Home, BookOpen, ClipboardCheck, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type MainTab = 'home' | 'study' | 'exams' | 'more';

const NAV_ITEMS: { tab: MainTab; Icon: LucideIcon; label: { tr: string; en: string } }[] = [
  { tab: 'home',  Icon: Home,           label: { tr: 'Ana sayfa', en: 'Home' } },
  { tab: 'study', Icon: BookOpen,       label: { tr: 'Çalış',     en: 'Study' } },
  { tab: 'exams', Icon: ClipboardCheck, label: { tr: 'Sınavlar',  en: 'Exams' } },
  { tab: 'more',  Icon: MoreHorizontal, label: { tr: 'Diğer',     en: 'More' } },
];

interface BottomNavProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  lang: 'tr' | 'en';
}

export default function BottomNav({ activeTab, onTabChange, lang }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-cyber-card/95 backdrop-blur-md border-t border-cyber-border safe-area-inset-bottom">
      <div className="flex items-stretch max-w-lg mx-auto">
        {NAV_ITEMS.map(({ tab, Icon, label }) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              aria-current={isActive ? 'page' : undefined}
              className={`
                relative flex-1 flex flex-col items-center justify-center gap-1
                py-2.5 transition-colors duration-200 active:scale-95
                ${isActive ? 'text-cyber-brand' : 'text-cyber-muted hover:text-cyber-text'}
              `}
            >
              <Icon size={21} strokeWidth={isActive ? 2.4 : 1.8} />
              <span className={`text-[11px] ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {lang === 'tr' ? label.tr : label.en}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
