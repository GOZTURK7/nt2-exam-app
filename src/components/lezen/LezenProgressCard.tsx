import { useState } from 'react';
import { ChevronRight, TrendingUp } from 'lucide-react';
import type { LezenSet } from '../../types';
import { LEZEN_MAX } from '../../data/b2-lezen-scoring';
import { lezenEstimate, useLezenStore, type LezenResult } from '../../store/useLezenStore';
import { CHART_POINTS, ProgressChart, SERIES_COLOR, dateText, type ChartPoint } from '../study/ProgressCard';

// "My progress" for reading: the estimated vaardigheidsscore of every exam handed in, on the chart
// the other skills use (same scale, pass mark 500), and the list of those exams under it (the
// chart's table view; a row opens the result). An unanswered question is wrong, as in the exam, so
// every point is a whole exam (filled dot). Hidden until an exam has been handed in.

type Lang = 'tr' | 'en';

const PASS = 500;
const SERIES = SERIES_COLOR.lezen;

export default function LezenProgressCard({
  lang, sets, onOpen,
}: { lang: Lang; sets: LezenSet[]; onOpen: (set: LezenSet, r: LezenResult) => void }) {
  const tr = lang === 'tr';
  const results = useLezenStore((s) => s.results);
  const [all, setAll] = useState(false);
  const titles = new Map(sets.map((s) => [s.key, s.title]));

  const rows = results
    .filter((r) => titles.has(r.setKey))
    .sort((p, q) => p.handedInAt - q.handedInAt)
    .map((r) => ({ r, title: titles.get(r.setKey) ?? r.setKey, score: lezenEstimate(r.correct) }));
  if (rows.length === 0) return null;

  const chart: ChartPoint[] = rows.slice(-CHART_POINTS).map((q) => ({
    id: q.r.id, at: q.r.handedInAt, score: q.score, total: q.r.correct, max: LEZEN_MAX, zeroed: 0, title: q.title,
    detail: tr ? `${q.r.correct} doğru cevap` : `${q.r.correct} right answers`,
  }));
  const lastScore = chart[chart.length - 1].score;
  const newest = [...rows].reverse();
  const shown = all ? newest : newest.slice(0, 3);
  const open = (r: LezenResult) => {
    const set = sets.find((s) => s.key === r.setKey);
    if (set) onOpen(set, r);
  };

  return (
    <section className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <TrendingUp size={16} className="text-cyber-green" />
        <div>
          <h3 className="text-sm font-bold text-cyber-text">{tr ? 'Gelişimim' : 'My progress'}</h3>
          <p className="tabular-nums text-[11px] text-cyber-muted">
            {tr ? 'Tahmini yetkinlik puanın (500 = B2)' : 'Your estimated skill score (500 = B2)'}
            {rows.length > CHART_POINTS && (tr ? ` · son ${CHART_POINTS}` : ` · last ${CHART_POINTS}`)}
          </p>
        </div>
      </div>

      <ProgressChart
        points={chart}
        lang={lang}
        color={SERIES}
        ariaLabel={tr
          ? `Son ${chart.length} okuma sınavının tahmini yetkinlik puanı; son değer ${lastScore}, B2 sınırı ${PASS}`
          : `Estimated skill score of the last ${chart.length} reading exams; latest ${lastScore}, B2 mark ${PASS}`}
      />

      {/* The chart's table view, newest first */}
      <div className="flex flex-col">
        {shown.map((q) => (
          <button
            key={q.r.id}
            onClick={() => open(q.r)}
            className="flex items-center gap-2 py-2 border-t border-cyber-border/50 text-left first:border-t-0"
          >
            <span className="flex-1 min-w-0 flex flex-col">
              <span className="text-xs text-cyber-text truncate">{q.title}</span>
              <span className="tabular-nums text-[11px] text-cyber-muted truncate">{dateText(q.r.handedInAt, lang, true)}</span>
            </span>
            <span className="tabular-nums text-xs font-bold text-cyber-text shrink-0">
              {q.r.correct}<span className="text-[11px] font-normal text-cyber-muted"> / {q.r.total}</span>
            </span>
            <span className={`tabular-nums text-[10px] font-bold shrink-0 ${q.score >= PASS ? 'text-cyber-green' : 'text-cyber-warn'}`}>
              ≈ {q.score}
            </span>
            <ChevronRight size={12} className="text-cyber-muted shrink-0" />
          </button>
        ))}
        {rows.length > 3 && (
          <button onClick={() => setAll((v) => !v)} className="self-start tabular-nums text-[10px] text-cyber-green pt-1">
            {all ? (tr ? 'Daha az göster' : 'Show less') : (tr ? `Tümünü göster (${rows.length})` : `Show all (${rows.length})`)}
          </button>
        )}
      </div>

      <p className="tabular-nums text-[10px] text-cyber-muted leading-relaxed">
        {tr
          ? 'Tahmini puanlar, resmî değil. Boş bırakılan soru, sınavdaki gibi yanlış sayılır.'
          : 'Estimates, not official. A question left empty counts as wrong, as in the exam.'}
      </p>
    </section>
  );
}
