import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';

interface Props {
  onBack: () => void;
  /** Title area: a small line above and the title, or any content (e.g. a progress bar). */
  children: ReactNode;
  /** Optional content on the right (a badge). */
  right?: ReactNode;
  /** Optional row under the title (e.g. the steps of a lesson). */
  below?: ReactNode;
}

/**
 * The top bar of a screen opened over the tabs: the back button stays in place while the page
 * scrolls, so going back never needs a scroll to the top. Put it first in a full-width root.
 */
export default function ScreenHeader({ onBack, children, right, below }: Props) {
  const { i18n } = useTranslation();
  const tr = i18n.language === 'tr';
  return (
    <header className="sticky top-0 z-40 bg-cyber-dark/95 backdrop-blur-md border-b border-cyber-border/60">
      <div className="max-w-lg mx-auto px-4 py-2.5 flex items-center gap-3">
        <button
          onClick={onBack}
          aria-label={tr ? 'Geri' : 'Back'}
          className="p-2 rounded-xl border border-cyber-border text-cyber-muted hover:text-cyber-text hover:border-cyber-muted transition-all active:scale-90 shrink-0"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">{children}</div>
        {right}
      </div>
      {below && <div className="max-w-lg mx-auto px-4 pb-2.5">{below}</div>}
    </header>
  );
}
