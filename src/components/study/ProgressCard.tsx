import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight, TrendingUp } from 'lucide-react';
import type { SetEvalResult, SimSet } from '../../types';
import { listSetResults } from '../../services/evalService';
import { estimatedScore, type ScoreEstimate } from '../../services/setEvalService';

// Progress over set evaluations: a line of the estimated vaardigheidsscore per evaluation (the
// scale of the real exam) with the B2 pass mark at 500, and the list of evaluations under it
// (the chart's table view; a row opens the result as it was then). The chart itself is shared:
// the writing card (schrijven/SchrijfProgressCard.tsx) draws its exams with it.

type Lang = 'tr' | 'en';

const PASS = 500;
/** The scale runs 268 (0 points) to 716 (132 points). */
const LO = 250;
const HI = 750;
const TICKS = [300, 400, 500, 600, 700];

interface Point { r: SetEvalResult; est: ScoreEstimate }
/** One evaluation on the chart, whatever the skill. */
export interface ChartPoint {
  id: string;
  at: number;
  /** The estimated vaardigheidsscore. */
  score: number;
  total: number;
  max: number;
  /** Tasks counted as 0 because they have no score; more than 0 draws a hollow dot. */
  zeroed: number;
  title: string;
  /** The tooltip's last line in place of the tasks line (reading: no task is counted as 0). */
  detail?: string;
}
export const CHART_POINTS = 12;
const isFull = (r: SetEvalResult) => r.scored === r.tasks.length;
export const dateText = (ms: number, lang: Lang, time = false) =>
  new Date(ms).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'short', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
  });

// ── Chart ────────────────────────────────────────────────────────────────────

const PAD = { left: 30, right: 10, top: 18, bottom: 20 };
const PLOT_H = 140;
const HEIGHT = PAD.top + PLOT_H + PAD.bottom;
/** The series color of a skill: speaking violet, writing blue, reading green (all ≥ 3:1 on the card). */
export const SERIES_COLOR = { spreken: 'rgb(var(--c-chart))', schrijven: 'rgb(var(--c-blue))', lezen: 'rgb(var(--c-green))' } as const;
const SERIES = SERIES_COLOR.spreken;
export const SURFACE = 'rgb(var(--c-card))';

interface Box { x0: number; x1: number; y0: number; y1: number }
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

export function ProgressChart({ points, lang, color, ariaLabel }: {
  points: ChartPoint[];
  lang: Lang;
  color: string;
  ariaLabel: string;
}) {
  const tr = lang === 'tr';
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = points.length;
  const left = PAD.left + 8;
  const right = width - PAD.right - 8;
  const x = (i: number) => (n === 1 ? (left + right) / 2 : left + ((right - left) * i) / (n - 1));
  // A score outside the scale (reading runs 222–766) sits on its edge; its label keeps the value.
  const y = (v: number) => PAD.top + PLOT_H * (1 - (Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO));
  const pts = points.map((pt, i) => ({ pt, x: x(i), y: y(pt.score), p: pt.score }));
  const yPass = y(PASS);
  const last = pts[n - 1];

  // Labels go where the line does not run. Where the series is at x (null outside it):
  const seriesY = (xq: number): number | null => {
    if (n === 1) return Math.abs(xq - pts[0].x) <= 7 ? pts[0].y : null;
    for (let i = 1; i < n; i++) {
      const p = pts[i - 1], q = pts[i];
      if (xq >= p.x && xq <= q.x) return p.y + ((q.y - p.y) * (xq - p.x)) / (q.x - p.x || 1);
    }
    return null;
  };
  const hitsSeries = (b: Box, gap = 6) => {
    for (let xq = b.x0 - 4; xq <= b.x1 + 4; xq += 2) {
      const yq = seriesY(xq);
      if (yq !== null && yq > b.y0 - gap && yq < b.y1 + gap) return true;
    }
    return false;
  };
  // The pass mark is named at one of its ends, above or below the line.
  const passText = tr ? `B2 sınırı ${PASS}` : `B2 mark ${PASS}`;
  const passW = passText.length * 5.6;
  const passSpots = [
    { anchor: 'end' as const, x: width - PAD.right, base: yPass - 4 },
    { anchor: 'start' as const, x: PAD.left + 4, base: yPass - 4 },
    { anchor: 'end' as const, x: width - PAD.right, base: yPass + 12 },
    { anchor: 'start' as const, x: PAD.left + 4, base: yPass + 12 },
  ].map((c) => ({ ...c, box: { x0: c.anchor === 'end' ? c.x - passW : c.x, x1: c.anchor === 'end' ? c.x : c.x + passW, y0: c.base - 9, y1: c.base } }));
  const passLabel = passSpots.find((c) => !hitsSeries(c.box)) ?? passSpots[0];
  // The latest value: above or below its dot, where neither the line, the pass mark and its
  // name nor the axis are; with no such place it is left out (the tooltip and the list have it).
  const lastText = String(last.p);
  const lastW = lastText.length * 6.4;
  const lastSpots = [last.y - 9, last.y + 17].flatMap((base) =>
    (n === 1 ? ['middle' as const] : ['end' as const, 'middle' as const]).map((anchor) => ({
      base,
      anchor,
      x: anchor === 'end' ? last.x + 6 : last.x,
      box: anchor === 'end'
        ? { x0: last.x + 6 - lastW, x1: last.x + 6, y0: base - 10, y1: base }
        : { x0: last.x - lastW / 2, x1: last.x + lastW / 2, y0: base - 10, y1: base },
    })));
  const lastLabel = lastSpots.find((c) =>
    c.box.y0 >= 0 && c.box.y1 <= HEIGHT - 13 && c.box.x1 <= width
    && !(yPass > c.box.y0 - 2 && yPass < c.box.y1 + 3)
    && !overlaps(c.box, passLabel.box) && !hitsSeries(c.box, 3)) ?? null;
  const linePath = pts.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
  const a = active !== null ? pts[active] : null;
  const tipLeft = a ? Math.min(Math.max(a.x - 96, 0), width - 192) : 0;
  const tipTop = a ? (a.y - 92 >= 0 ? a.y - 92 : a.y + 14) : 0;

  return (
    <div ref={boxRef} className="relative" onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null); }}>
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label={ariaLabel}
        className="block select-none"
      >
        {/* Grid and y axis */}
        {TICKS.filter((v) => v !== PASS).map((p) => (
          <g key={p}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(p)} y2={y(p)} strokeWidth={1} style={{ stroke: 'rgb(var(--c-border))' }} />
            <text x={PAD.left - 6} y={y(p) + 3} textAnchor="end" fontSize={9} className="tabular-nums tabular-nums" style={{ fill: 'rgb(var(--c-muted))' }}>
              {p}
            </text>
          </g>
        ))}
        <text x={PAD.left - 6} y={yPass + 3} textAnchor="end" fontSize={9} className="tabular-nums tabular-nums" style={{ fill: 'rgb(var(--c-muted))' }}>
          {PASS}
        </text>

        {/* Pass mark */}
        <line
          x1={PAD.left} x2={width - PAD.right} y1={yPass} y2={yPass}
          strokeWidth={1.5} strokeDasharray="6 4" style={{ stroke: 'rgb(var(--c-muted))' }}
        />
        <text x={passLabel.x} y={passLabel.base} textAnchor={passLabel.anchor} fontSize={9} className="tabular-nums" style={{ fill: 'rgb(var(--c-muted))' }}>
          {passText}
        </text>

        {/* Crosshair */}
        {a && <line x1={a.x} x2={a.x} y1={PAD.top} y2={PAD.top + PLOT_H} strokeWidth={1} style={{ stroke: 'rgb(var(--c-muted) / 0.5)' }} />}

        {/* Series */}
        {n > 1 && <path d={linePath} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: color }} />}
        {pts.map((q, i) => {
          const big = i === active;
          return (
            <g key={q.pt.id}>
              <circle cx={q.x} cy={q.y} r={big ? 7 : 6} style={{ fill: SURFACE }} />
              {q.pt.zeroed === 0
                ? <circle cx={q.x} cy={q.y} r={big ? 5 : 4} style={{ fill: color }} />
                : <circle cx={q.x} cy={q.y} r={big ? 4 : 3} strokeWidth={2} style={{ fill: SURFACE, stroke: color }} />}
            </g>
          );
        })}

        {/* The latest value */}
        {lastLabel && <text
          x={lastLabel.x}
          y={lastLabel.base}
          textAnchor={lastLabel.anchor}
          fontSize={10}
          fontWeight={700}
          className="tabular-nums"
          style={{ fill: 'rgb(var(--c-text))' }}
        >
          {lastText}
        </text>}

        {/* X axis: first and last date */}
        <text x={n === 1 ? pts[0].x : pts[0].x - 4} y={HEIGHT - 4} textAnchor={n === 1 ? 'middle' : 'start'} fontSize={9} className="tabular-nums" style={{ fill: 'rgb(var(--c-muted))' }}>
          {dateText(pts[0].pt.at, lang)}
        </text>
        {n > 1 && (
          <text x={last.x + 4} y={HEIGHT - 4} textAnchor="end" fontSize={9} className="tabular-nums" style={{ fill: 'rgb(var(--c-muted))' }}>
            {dateText(last.pt.at, lang)}
          </text>
        )}

        {/* Hit areas: the whole column of each point, so the pointer only has to be near it */}
        {pts.map((q, i) => {
          const from = i === 0 ? PAD.left : (pts[i - 1].x + q.x) / 2;
          const to = i === n - 1 ? width - PAD.right : (q.x + pts[i + 1].x) / 2;
          return (
            <rect
              key={q.pt.id}
              x={from}
              y={0}
              width={Math.max(to - from, 24)}
              height={PAD.top + PLOT_H + 6}
              fill="transparent"
              tabIndex={0}
              aria-label={`${q.pt.title}, ${dateText(q.pt.at, lang)}: ≈ ${q.p}`}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i); }}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive((v) => (v === i ? null : v))}
              style={{ outline: 'none', cursor: 'pointer' }}
            />
          );
        })}
      </svg>

      {a && (
        <div
          className="pointer-events-none absolute z-10 w-48 bg-cyber-surface border border-cyber-border rounded-lg shadow-lg px-2.5 py-2"
          style={{ left: tipLeft, top: tipTop }}
        >
          <p className="tabular-nums text-sm font-bold text-cyber-text">
            ≈ {a.p}
            <span className="text-[10px] font-normal text-cyber-muted"> · {a.pt.total} / {a.pt.max} {tr ? 'puan' : 'points'}</span>
          </p>
          <p className="text-xs text-cyber-text/90 truncate">{a.pt.title}</p>
          <p className="tabular-nums text-[11px] text-cyber-muted">{dateText(a.pt.at, lang, true)}</p>
          <p className="tabular-nums text-[11px] text-cyber-muted">
            {a.pt.detail ?? (a.pt.zeroed > 0
              ? (tr ? `${a.pt.zeroed} görev 0 sayıldı` : `${a.pt.zeroed} task(s) counted as 0`)
              : (tr ? 'bütün görevler' : 'every task'))}
          </p>
        </div>
      )}
    </div>
  );
}

// ── List (the chart's table view) ────────────────────────────────────────────

/** Evaluations, newest first; a row opens the result as it was then. */
export function HistoryList({
  results, lang, titles, onOpen, limit = 3,
}: {
  results: SetEvalResult[];
  lang: Lang;
  /** Set titles by key; given, every row names its set. */
  titles?: Map<string, string>;
  onOpen: (r: SetEvalResult) => void;
  limit?: number;
}) {
  const tr = lang === 'tr';
  const [all, setAll] = useState(false);
  const rows = [...results].sort((p, q) => q.createdAt - p.createdAt);
  const shown = all ? rows : rows.slice(0, limit);
  return (
    <div className="flex flex-col">
      {shown.map((r) => (
        <button
          key={r.id}
          onClick={() => onOpen(r)}
          className="flex items-center gap-2 py-2 border-t border-cyber-border/50 text-left first:border-t-0"
        >
          {/* Name (or date) on top, the rest under it: fits a narrow phone */}
          <span className="flex-1 min-w-0 flex flex-col">
            <span className="text-xs text-cyber-text truncate">
              {titles ? (titles.get(r.setKey) ?? r.setKey) : dateText(r.createdAt, lang, true)}
            </span>
            <span className="tabular-nums text-[11px] text-cyber-muted truncate">
              {titles ? dateText(r.createdAt, lang, true) : null}
              {!isFull(r) && <>{titles ? ' · ' : ''}{tr ? `${r.scored}/${r.tasks.length} görev` : `${r.scored}/${r.tasks.length} tasks`}</>}
              {isFull(r) && !titles && (tr ? 'bütün görevler' : 'every task')}
            </span>
          </span>
          <span className="tabular-nums text-xs font-bold text-cyber-text tabular-nums shrink-0">
            {r.total}<span className="text-[11px] font-normal text-cyber-muted"> / {r.fullMax}</span>
          </span>
          {(() => {
            const est = estimatedScore(r);
            return est && (
              <span className={`tabular-nums text-[10px] font-bold shrink-0 ${est.score >= PASS ? 'text-cyber-green' : 'text-cyber-warn'}`}>
                ≈ {est.score}
              </span>
            );
          })()}
          <ChevronRight size={12} className="text-cyber-muted shrink-0" />
        </button>
      ))}
      {rows.length > limit && (
        <button onClick={() => setAll((v) => !v)} className="self-start tabular-nums text-[10px] text-cyber-blue pt-1">
          {all ? (tr ? 'Daha az göster' : 'Show less') : (tr ? `Tümünü göster (${rows.length})` : `Show all (${rows.length})`)}
        </button>
      )}
    </div>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────────

/** "My progress" on the exam selection screen; hidden until a set has been evaluated. */
export default function ProgressCard({
  lang, sets, onOpen,
}: { lang: Lang; sets: SimSet[]; onOpen: (set: SimSet, r: SetEvalResult) => void }) {
  const tr = lang === 'tr';
  const [results, setResults] = useState<SetEvalResult[]>([]);
  useEffect(() => {
    let alive = true;
    listSetResults()
      .then((rs) => { if (alive) setResults(rs.filter((r) => r.max > 0 && sets.some((s) => s.key === r.setKey))); })
      .catch((e) => console.error('[ProgressCard] reading the history failed', e));
    return () => { alive = false; };
  }, [sets]);

  if (results.length === 0) return null;
  const titles = new Map(sets.map((s) => [s.key, s.title]));
  // Evaluations without an estimate (pronunciation not measured) are not plotted.
  const plotted = results
    .map((r) => ({ r, est: estimatedScore(r) }))
    .filter((q): q is Point => q.est !== null);
  const chart: ChartPoint[] = plotted.slice(-CHART_POINTS).map(({ r, est }) => ({
    id: r.id, at: r.createdAt, score: est.score, total: r.total, max: r.fullMax, zeroed: est.zeroed,
    title: titles.get(r.setKey) ?? r.setKey,
  }));
  const anyZeroed = chart.some((q) => q.zeroed > 0);
  const lastScore = chart.length ? chart[chart.length - 1].score : 0;
  const open = (r: SetEvalResult) => {
    const set = sets.find((s) => s.key === r.setKey);
    if (set) onOpen(set, r);
  };

  return (
    <section className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <TrendingUp size={16} className="text-cyber-purple" />
        <div>
          <h3 className="text-sm font-bold text-cyber-text">{tr ? 'Gelişimim' : 'My progress'}</h3>
          <p className="tabular-nums text-[11px] text-cyber-muted">
            {tr ? 'Tahmini yetkinlik puanın (500 = B2)' : 'Your estimated skill score (500 = B2)'}
            {plotted.length > CHART_POINTS && (tr ? ` · son ${CHART_POINTS}` : ` · last ${CHART_POINTS}`)}
          </p>
        </div>
      </div>

      {chart.length > 0 ? (
        <ProgressChart
          points={chart}
          lang={lang}
          color={SERIES}
          ariaLabel={tr
            ? `Son ${chart.length} set değerlendirmesinin tahmini yetkinlik puanı; son değer ${lastScore}, B2 sınırı ${PASS}`
            : `Estimated skill score of the last ${chart.length} set evaluations; latest ${lastScore}, B2 mark ${PASS}`}
        />
      ) : (
        <p className="text-xs text-cyber-muted leading-relaxed">
          {tr
            ? 'Grafik için telaffuzu ölçülmüş bir set değerlendirmesi gerekiyor.'
            : 'The chart needs a set evaluation with pronunciation measured.'}
        </p>
      )}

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

      <HistoryList results={results} lang={lang} titles={titles} onOpen={open} />

      <p className="tabular-nums text-[10px] text-cyber-muted leading-relaxed">
        {tr
          ? 'Tahmini puanlar, resmî değil. Değerlendirilmemiş görev, sınavdaki gibi 0 puan sayılır.'
          : 'Estimates, not official. A task not evaluated counts as 0 points, as in the exam.'}
      </p>
    </section>
  );
}
