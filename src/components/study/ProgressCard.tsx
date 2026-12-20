import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronRight, TrendingUp } from 'lucide-react';
import type { SetEvalResult, SimSet } from '../../types';
import { listSetResults } from '../../services/evalService';
import { vaardigheidsscoreTable } from '../../data/b2-spreken-scoring';
import { PASS_TOTAL } from './SetEvalCard';

// Progress over set evaluations: a line of the share of points per evaluation with the B2
// pass mark, and the list of evaluations under it (the chart's table view; a row opens the
// result as it was then).

type Lang = 'tr' | 'en';

const FULL = vaardigheidsscoreTable.length - 1; // 132
/** The pass mark as a share of a full set: 74 of 132 ≈ 56%. */
const PASS_PCT = Math.round((PASS_TOTAL / FULL) * 100);
const CHART_POINTS = 12;

const share = (r: SetEvalResult) => (r.max > 0 ? Math.round((r.total / r.max) * 100) : 0);
const pctText = (n: number, lang: Lang) => (lang === 'tr' ? `%${n}` : `${n}%`);
const isFull = (r: SetEvalResult) => r.scored === r.tasks.length;
const dateText = (ms: number, lang: Lang, time = false) =>
  new Date(ms).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'short', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}),
  });

// ── Chart ────────────────────────────────────────────────────────────────────

const PAD = { left: 30, right: 10, top: 18, bottom: 20 };
const PLOT_H = 120;
const HEIGHT = PAD.top + PLOT_H + PAD.bottom;
const SERIES = 'rgb(var(--c-chart))';
const SURFACE = 'rgb(var(--c-card))';

interface Box { x0: number; x1: number; y0: number; y1: number }
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

function ProgressChart({ results, lang, titles }: { results: SetEvalResult[]; lang: Lang; titles: Map<string, string> }) {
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

  const n = results.length;
  const left = PAD.left + 8;
  const right = width - PAD.right - 8;
  const x = (i: number) => (n === 1 ? (left + right) / 2 : left + ((right - left) * i) / (n - 1));
  const y = (p: number) => PAD.top + PLOT_H * (1 - p / 100);
  const pts = results.map((r, i) => ({ r, x: x(i), y: y(share(r)), p: share(r) }));
  const yPass = y(PASS_PCT);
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
  const passText = tr ? `B2 sınırı ${pctText(PASS_PCT, lang)}` : `B2 mark ${pctText(PASS_PCT, lang)}`;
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
  const lastText = pctText(last.p, lang);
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
        aria-label={tr
          ? `Son ${n} set değerlendirmesinin puan yüzdesi; son değer ${pctText(last.p, lang)}, B2 sınırı ${pctText(PASS_PCT, lang)}`
          : `Share of points in the last ${n} set evaluations; latest ${pctText(last.p, lang)}, B2 mark ${pctText(PASS_PCT, lang)}`}
        className="block select-none"
      >
        {/* Grid and y axis */}
        {[0, 50, 100].map((p) => (
          <g key={p}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(p)} y2={y(p)} strokeWidth={1} style={{ stroke: 'rgb(var(--c-border))' }} />
            <text x={PAD.left - 6} y={y(p) + 3} textAnchor="end" fontSize={9} className="font-mono tabular-nums" style={{ fill: 'rgb(var(--c-muted))' }}>
              {pctText(p, lang)}
            </text>
          </g>
        ))}

        {/* Pass mark */}
        <line
          x1={PAD.left} x2={width - PAD.right} y1={yPass} y2={yPass}
          strokeWidth={1.5} strokeDasharray="6 4" style={{ stroke: 'rgb(var(--c-muted))' }}
        />
        <text x={passLabel.x} y={passLabel.base} textAnchor={passLabel.anchor} fontSize={9} className="font-mono" style={{ fill: 'rgb(var(--c-muted))' }}>
          {passText}
        </text>

        {/* Crosshair */}
        {a && <line x1={a.x} x2={a.x} y1={PAD.top} y2={PAD.top + PLOT_H} strokeWidth={1} style={{ stroke: 'rgb(var(--c-muted) / 0.5)' }} />}

        {/* Series */}
        {n > 1 && <path d={linePath} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" style={{ stroke: SERIES }} />}
        {pts.map((q, i) => {
          const big = i === active;
          return (
            <g key={q.r.id}>
              <circle cx={q.x} cy={q.y} r={big ? 7 : 6} style={{ fill: SURFACE }} />
              {isFull(q.r)
                ? <circle cx={q.x} cy={q.y} r={big ? 5 : 4} style={{ fill: SERIES }} />
                : <circle cx={q.x} cy={q.y} r={big ? 4 : 3} strokeWidth={2} style={{ fill: SURFACE, stroke: SERIES }} />}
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
          className="font-mono"
          style={{ fill: 'rgb(var(--c-text))' }}
        >
          {lastText}
        </text>}

        {/* X axis: first and last date */}
        <text x={n === 1 ? pts[0].x : pts[0].x - 4} y={HEIGHT - 4} textAnchor={n === 1 ? 'middle' : 'start'} fontSize={9} className="font-mono" style={{ fill: 'rgb(var(--c-muted))' }}>
          {dateText(pts[0].r.createdAt, lang)}
        </text>
        {n > 1 && (
          <text x={last.x + 4} y={HEIGHT - 4} textAnchor="end" fontSize={9} className="font-mono" style={{ fill: 'rgb(var(--c-muted))' }}>
            {dateText(last.r.createdAt, lang)}
          </text>
        )}

        {/* Hit areas: the whole column of each point, so the pointer only has to be near it */}
        {pts.map((q, i) => {
          const from = i === 0 ? PAD.left : (pts[i - 1].x + q.x) / 2;
          const to = i === n - 1 ? width - PAD.right : (q.x + pts[i + 1].x) / 2;
          return (
            <rect
              key={q.r.id}
              x={from}
              y={0}
              width={Math.max(to - from, 24)}
              height={PAD.top + PLOT_H + 6}
              fill="transparent"
              tabIndex={0}
              aria-label={`${titles.get(q.r.setKey) ?? q.r.setKey}, ${dateText(q.r.createdAt, lang)}: ${pctText(q.p, lang)}`}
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
          <p className="font-mono text-sm font-black text-cyber-text">
            {pctText(a.p, lang)}
            <span className="text-[10px] font-normal text-cyber-muted"> · {a.r.total} / {isFull(a.r) ? a.r.fullMax : a.r.max}</span>
          </p>
          <p className="text-xs text-cyber-text/90 truncate">{titles.get(a.r.setKey) ?? a.r.setKey}</p>
          <p className="font-mono text-[9px] text-cyber-muted">{dateText(a.r.createdAt, lang, true)}</p>
          <p className="font-mono text-[9px] text-cyber-muted">
            {a.r.vaardigheidsscore !== null
              ? (tr ? `tahmini yetkinlik puanı ≈ ${a.r.vaardigheidsscore}` : `estimated skill score ≈ ${a.r.vaardigheidsscore}`)
              : !isFull(a.r)
                ? (tr ? `${a.r.scored}/${a.r.tasks.length} görev değerlendirildi` : `${a.r.scored}/${a.r.tasks.length} tasks evaluated`)
                : null}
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
            <span className="font-mono text-[9px] text-cyber-muted truncate">
              {titles ? dateText(r.createdAt, lang, true) : null}
              {!isFull(r) && <>{titles ? ' · ' : ''}{tr ? `${r.scored}/${r.tasks.length} görev` : `${r.scored}/${r.tasks.length} tasks`}</>}
              {isFull(r) && !titles && (tr ? 'bütün görevler' : 'every task')}
            </span>
          </span>
          <span className="font-mono text-xs font-bold text-cyber-text tabular-nums shrink-0">
            {r.total}<span className="text-[9px] font-normal text-cyber-muted"> / {isFull(r) ? r.fullMax : r.max}</span>
          </span>
          {r.vaardigheidsscore !== null && (
            <span className={`font-mono text-[10px] font-bold shrink-0 ${r.vaardigheidsscore >= 500 ? 'text-cyber-green' : 'text-cyber-orange'}`}>
              ≈ {r.vaardigheidsscore}
            </span>
          )}
          <ChevronRight size={12} className="text-cyber-muted shrink-0" />
        </button>
      ))}
      {rows.length > limit && (
        <button onClick={() => setAll((v) => !v)} className="self-start font-mono text-[10px] text-cyber-blue pt-1">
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
  const chart = results.slice(-CHART_POINTS);
  const anyPartial = chart.some((r) => !isFull(r));
  const open = (r: SetEvalResult) => {
    const set = sets.find((s) => s.key === r.setKey);
    if (set) onOpen(set, r);
  };

  return (
    <section className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <TrendingUp size={14} className="text-cyber-blue" />
        <div>
          <h3 className="text-sm font-bold text-cyber-text">{tr ? 'Gelişimim' : 'My progress'}</h3>
          <p className="font-mono text-[9px] text-cyber-muted">
            {tr ? 'Set değerlendirmelerinde aldığın puanın yüzdesi' : 'Share of points in your set evaluations'}
            {results.length > CHART_POINTS && (tr ? ` · son ${CHART_POINTS}` : ` · last ${CHART_POINTS}`)}
          </p>
        </div>
      </div>

      <ProgressChart results={chart} lang={lang} titles={titles} />

      {anyPartial && (
        <div className="flex items-center gap-3 font-mono text-[9px] text-cyber-muted">
          <span className="flex items-center gap-1">
            <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="4" style={{ fill: SERIES }} /></svg>
            {tr ? 'bütün görevler' : 'every task'}
          </span>
          <span className="flex items-center gap-1">
            <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="3" strokeWidth={2} style={{ fill: SURFACE, stroke: SERIES }} /></svg>
            {tr ? 'bir kısmı değerlendirildi' : 'some tasks evaluated'}
          </span>
        </div>
      )}

      <HistoryList results={results} lang={lang} titles={titles} onOpen={open} />

      <p className="font-mono text-[8px] text-cyber-muted leading-relaxed">
        {tr
          ? 'Tahmini puanlar. Kısmi değerlendirmede yüzde yalnızca değerlendirilen görevlerden; B2 sınırı bütün set için.'
          : 'Estimates. For a partial evaluation the share covers only the tasks evaluated; the B2 mark is for a full set.'}
      </p>
    </section>
  );
}
