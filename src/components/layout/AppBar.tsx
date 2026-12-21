import Logo from '../ui/Logo';
import { useProgressStore } from '../../store/useProgressStore';
import type { Level } from '../../types';

// The header shows only the app's name and the exam programme of the chosen level (the app
// prepares for both: Programma I = B1, Programma II = B2). Language, theme and level are in "More".
const PROGRAMMA: Record<Level, string> = { B1: 'Programma I', B2: 'Programma II' };

export default function AppBar() {
  const currentLevel = useProgressStore((s) => s.currentLevel);

  return (
    <header className="sticky top-0 z-50 bg-cyber-dark/95 backdrop-blur-md border-b border-cyber-border/60">
      <div className="flex items-center gap-2.5 max-w-lg mx-auto px-4 py-2.5">
        <Logo className="w-9 h-9 shrink-0" />
        <div className="leading-tight">
          <h1 className="text-sm font-bold text-cyber-text">NT2 Prep</h1>
          <p className="text-[11px] text-cyber-muted">Staatsexamen NT2 · {PROGRAMMA[currentLevel]}</p>
        </div>
      </div>
    </header>
  );
}
