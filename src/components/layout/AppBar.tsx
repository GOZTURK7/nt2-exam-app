import { BookOpen } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';

// The header shows only the app's name. Language, theme and level are in the "More" tab.
export default function AppBar() {
  const currentLevel = useProgressStore((s) => s.currentLevel);

  return (
    <header className="sticky top-0 z-50 bg-cyber-dark/95 backdrop-blur-md border-b border-cyber-border/60">
      <div className="flex items-center gap-2.5 max-w-lg mx-auto px-4 py-2.5">
        <span className="w-8 h-8 rounded-xl bg-cyber-accent text-cyber-onaccent flex items-center justify-center shrink-0">
          <BookOpen size={17} strokeWidth={2.2} />
        </span>
        <div className="leading-tight">
          <h1 className="text-sm font-bold text-cyber-text">NT2 Prep</h1>
          <p className="text-[11px] text-cyber-muted">Staatsexamen {currentLevel}</p>
        </div>
      </div>
    </header>
  );
}
