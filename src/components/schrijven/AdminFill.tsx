// Admin only (lazy chunk): fill the exam with ready-made answers, so a test of the whole path
// (hand-in → evaluation → report) does not need ten answers typed again on every preview
// (user request, 2026-12-29). The server still checks every scoring call on its own.
import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { sampleAttempts, type SampleAttempt } from '../../data/schrijf-sample-attempts';
import type { SchrijfSet } from '../../types';

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';
const SECONDARY = 'flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-cyber-border text-cyber-text text-sm font-semibold hover:border-cyber-muted transition-all active:scale-[0.99]';

export default function AdminFill({ set, lang, hasAttempt, onFill }: {
  set: SchrijfSet;
  lang: 'tr' | 'en';
  /** An attempt exists: filling replaces it, so ask first. */
  hasAttempt: boolean;
  onFill: (answers: Record<string, string>) => void;
}) {
  const tr = lang === 'tr';
  const [pending, setPending] = useState<SampleAttempt | null>(null);
  const samples = sampleAttempts(set);

  const pick = (s: SampleAttempt) => (hasAttempt ? setPending(s) : onFill(s.answers));

  return (
    <section className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
      <div className="flex items-center gap-2">
        <FlaskConical size={16} className="text-cyber-blue shrink-0" />
        <p className="text-sm font-bold text-cyber-text">{tr ? 'Hazır cevaplarla dene (yönetici)' : 'Try with ready-made answers (admin)'}</p>
      </div>
      <p className="text-xs text-cyber-muted leading-relaxed">
        {tr
          ? 'Sınavı hazır cevaplarla doldurur ve sınav ekranını açar. Sonra "Teslim et" → "Sınavı değerlendir" → "Raporu kopyala".'
          : 'Fills the exam with ready-made answers and opens the exam screen. Then "Hand in" → "Evaluate the exam" → "Copy the report".'}
      </p>
      {pending ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-cyber-text">
            {tr
              ? `Bu sınavdaki cevapların silinir, yerine "${pending.label.tr}" gelir. Değerlendirdiğin denemeler geçmişte kalır.`
              : `Your answers in this exam are replaced by "${pending.label.en}". Evaluated attempts stay in your history.`}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPending(null)} className={`${SECONDARY} flex-1`}>{tr ? 'Vazgeç' : 'Cancel'}</button>
            <button onClick={() => onFill(pending.answers)} className={`${SECONDARY} flex-1 !border-cyber-warn !text-cyber-warn`}>
              {tr ? 'Doldur' : 'Fill'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {samples.map((s) => (
            <button key={s.id} onClick={() => pick(s)} className={SECONDARY}>
              {s.label[lang]} <span className="text-cyber-muted font-normal tabular-nums">· {tr ? 'beklenen' : 'expected'} {s.expected}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
