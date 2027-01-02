import { useState } from 'react';
import { ChevronRight, TrendingUp } from 'lucide-react';
import type { SchrijfSet } from '../../types';
import { useSchrijfEvalStore, type SchrijfExamResult } from '../../store/useSchrijfEvalStore';
import { summarizeSchrijf } from '../../services/schrijfEvalService';
import { SCHRIJF_MAX } from '../../data/b2-schrijven-scoring';
import { CHART_POINTS, ProgressChart, SERIES_COLOR, SURFACE, dateText, type ChartPoint } from '../study/ProgressCard';

// "My progress" for writing: the estimated vaardigheidsscore of every evaluated writing exam, on
// the chart the speaking card uses (same scale, pass mark 500, filled dot = every task scored,
// hollow = some tasks counted as 0), and the list of those exams under it (the chart's table
// view; a row opens the exam as it was then). Hidden until an exam has been evaluated.

type Lang = 'tr' | 'en';

const PASS = 500;
const SERIES = SERIES_COLOR.schrijven;

interface Row { r: SchrijfExamResult; title: string; score: number; total: number; zeroed: number; tasks: number }

export default function SchrijfProgressCard({
  lang, sets, onOpen,
}: { lang: Lang; sets: SchrijfSet[]; onOpen: (set: SchrijfSet, r: SchrijfExamResult) => void }) {
  const tr = lang === 'tr';
  const results = useSchrijfEvalStore((s) => s.results);
  const [all, setAll] = useState(false);
  const titles = new Map(sets.map((s) => [s.key, s.title]));

  // Oldest first, as the chart reads. An exam counts once one of its tasks has a score; an empty
  // task, a failed call and a task not sent count as 0, as in the exam.
  const rows: Row[] = results
    .filter((r) => titles.has(r.setKey))
    .map((r) => ({ r, s: summarizeSchrijf(r) }))
    .filter(({ s }) => s.scored > 0 && s.estimate !== null)
    .sort((p, q) => p.r.handedInAt - q.r.handedInAt)
    .map(({ r, s }) => ({
      r,
      title: titles.get(r.setKey) ?? r.setKey,
      score: s.estimate!,
      total: s.total,
      zeroed: s.empty + s.zeroed,
      tasks: r.tasks.length,
    }));
  if (rows.length === 0) return null;

  const chart: ChartPoint[] = rows.slice(-CHART_POINTS).map((q) => ({
    id: q.r.id, at: q.r.handedInAt, score: q.score, total: q.total, max: SCHRIJF_MAX, zeroed: q.zeroed, title: q.title,
  }));
  const anyZeroed = chart.some((q) => q.zeroed > 0);
  const lastScore = chart[chart.length - 1].score;
  const newest = [...rows].reverse();
  const shown = all ? newest : newest.slice(0, 3);
  const open = (r: SchrijfExamResult) => {
    const set = sets.find((s) => s.key === r.setKey);
    if (set) onOpen(set, r);
  };

  return (
    <section className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <TrendingUp size={16} className="text-cyber-blue" />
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
          ? `Son ${chart.length} yazma sınavı değerlendirmesinin tahmini yetkinlik puanı; son değer ${lastScore}, B2 sınırı ${PASS}`
          : `Estimated skill score of the last ${chart.length} writing exam evaluations; latest ${lastScore}, B2 mark ${PASS}`}
      />

      {anyZeroed && (
        <div className="flex items-center gap-3 tabular-nums text-[11px] text-cyber-muted">
          <span className="flex items-center gap-1">
            <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="4" style={{ fill: SERIES }} /></svg>
            {tr ? 'bütün görevler' : 'every task'}
          </span>
          <span className="flex items-center gap-1">
            <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="3" strokeWidth={2} style={{ fill: SURFACE, stroke: SERIES }} /></svg>
            {tr ? 'bazı görevler 0 sayıldı' : 'some tasks counted as 0'}
          </span>
        </div>
      )}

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
              <span className="tabular-nums text-[11px] text-cyber-muted truncate">
                {dateText(q.r.handedInAt, lang, true)}
                {q.zeroed > 0 && (tr ? ` · ${q.tasks - q.zeroed}/${q.tasks} görev` : ` · ${q.tasks - q.zeroed}/${q.tasks} tasks`)}
              </span>
            </span>
            <span className="tabular-nums text-xs font-bold text-cyber-text shrink-0">
              {q.total}<span className="text-[11px] font-normal text-cyber-muted"> / {SCHRIJF_MAX}</span>
            </span>
            <span className={`tabular-nums text-[10px] font-bold shrink-0 ${q.score >= PASS ? 'text-cyber-green' : 'text-cyber-warn'}`}>
              ≈ {q.score}
            </span>
            <ChevronRight size={12} className="text-cyber-muted shrink-0" />
          </button>
        ))}
        {rows.length > 3 && (
          <button onClick={() => setAll((v) => !v)} className="self-start tabular-nums text-[10px] text-cyber-blue pt-1">
            {all ? (tr ? 'Daha az göster' : 'Show less') : (tr ? `Tümünü göster (${rows.length})` : `Show all (${rows.length})`)}
          </button>
        )}
      </div>

      <p className="tabular-nums text-[10px] text-cyber-muted leading-relaxed">
        {tr
          ? 'Tahmini puanlar, resmî değil. Boş ya da değerlendirilmemiş görev, sınavdaki gibi 0 puan sayılır.'
          : 'Estimates, not official. An empty task or one not evaluated counts as 0 points, as in the exam.'}
      </p>
    </section>
  );
}
