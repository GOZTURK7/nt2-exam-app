import { useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ClipboardCopy, FlaskConical, Loader2, Play, Square, X } from 'lucide-react';
import { b2SprekenSets } from '../../data/b2-spreken-sets';
import {
  EVAL_TEST_SET, expectationText, meets, testWords,
  type EvalTestCase, type TestCriterion,
} from '../../data/eval-test-set';
import {
  EvalError, SCORE_MODELS, scoreTestText,
  type ScoreModel, type ScoreResult,
} from '../../services/evalService';
import { CRITERION_LABEL, MODEL_LABEL } from '../study/ScorePanel';

// Admin tool (More → Admin): runs the scoring test set (src/data/eval-test-set.ts) through
// /api/score with one model and shows which scores match the expected ones. A model may score
// the same answer differently from one call to the next, so each case can run three times; a
// case passes only when every run matches. Nothing is stored but the last run, in localStorage,
// so it can be compared after the next change. "Copy" gives a text to paste into the chat.

type Lang = 'tr' | 'en';

interface CaseResult {
  id: string;
  rep?: number; // which run of the case (0-based); missing in runs saved before repeats existed
  result?: ScoreResult;
  error?: string;
}

interface Run {
  model: ScoreModel;
  repeats?: number;
  host: string;
  startedAt: number;
  finishedAt?: number;
  stopped?: boolean;
  results: CaseResult[];
}

const LAST_RUN_KEY = 'nt2-evaltest-last';
const PARALLEL = 2;
const REPEAT_CHOICES = [1, 3] as const;
/** Rough cost of one case, in USD, for the estimate before a run. */
const CASE_COST: Record<ScoreModel, number> = { haiku: 0.002, sonnet: 0.025, opus: 0.05 };
/** These failures hit every case: the run stops instead of sending the rest. */
const FATAL = ['no-code', 'bad-code', 'model-not-allowed', 'llm-auth', 'llm-error', 'not-configured'];

const TASKS = new Map(b2SprekenSets.flatMap((s) => s.tasks).map((t) => [t.id, t]));
const shortTask = (taskId: string) => {
  const m = /_(\d{4})_(\d+)$/.exec(taskId);
  return m ? `${m[1]} #${Number(m[2])}` : taskId;
};

function loadLastRun(): Run | null {
  try {
    const raw = localStorage.getItem(LAST_RUN_KEY);
    return raw ? (JSON.parse(raw) as Run) : null;
  } catch {
    return null;
  }
}

function saveRun(run: Run) {
  try {
    localStorage.setItem(LAST_RUN_KEY, JSON.stringify(run));
  } catch {
    // storage full or private mode: the run is still on screen
  }
}

const SHORT: Record<TestCriterion, string> = {
  inhoud: 'inh', woordZinsvorming: 'wz', woordkeus: 'wk', woordenschat: 'ws', coherentie: 'coh',
};

/** How one case did over its runs. */
interface CaseOutcome {
  c: EvalTestCase;
  runs: CaseResult[];
  /** Per expected criterion: the expectation and the score of every scored run. */
  checks: { key: TestCriterion; expected: string; got: (number | null)[]; ok: boolean[] }[];
  okRuns: number;
  errorRuns: number;
  /** All runs scored and every one matched. */
  pass: boolean;
}

function outcomeOf(c: EvalTestCase, runs: CaseResult[]): CaseOutcome {
  const scored = runs.filter((r) => r.result);
  const checks = (Object.keys(c.expect) as TestCriterion[]).map((key) => {
    const e = c.expect[key]!;
    const got = scored.map((r) => r.result!.criteria.find((x) => x.key === key)?.score ?? null);
    return { key, expected: expectationText(e), got, ok: got.map((g) => g !== null && meets(g, e)) };
  });
  const okRuns = scored.filter((_, i) => checks.every((k) => k.ok[i])).length;
  const errorRuns = runs.length - scored.length;
  return { c, runs, checks, okRuns, errorRuns, pass: errorRuns === 0 && okRuns === scored.length && scored.length > 0 };
}

function outcomesOf(run: Run): CaseOutcome[] {
  return EVAL_TEST_SET
    .map((c) => outcomeOf(c, run.results.filter((r) => r.id === c.id)))
    .filter((o) => o.runs.length > 0);
}

function summaryOf(run: Run) {
  const outcomes = outcomesOf(run);
  const entries = outcomes.flatMap((o) => o.checks.flatMap((k) => k.ok));
  return {
    outcomes,
    casesOk: outcomes.filter((o) => o.pass).length,
    unstable: outcomes.filter((o) => o.okRuns > 0 && !o.pass).length,
    critOk: entries.filter(Boolean).length,
    critAll: entries.length,
    errors: outcomes.reduce((s, o) => s + o.errorRuns, 0),
    cost: run.results.reduce((s, r) => s + (r.result?.usage?.costUsd ?? 0), 0),
    version: run.results.find((r) => r.result)?.result?.rubricVersion,
  };
}

const gotText = (got: (number | null)[]) => got.map((g) => g ?? '–').join(',');

/** The text for the chat: a summary, every case that missed with its reasons and errors, the passes in one line. */
function reportText(run: Run): string {
  const s = summaryOf(run);
  const repeats = run.repeats ?? 1;
  const lines: string[] = [];
  lines.push(`Test seti · ${MODEL_LABEL[run.model]} · ${repeats}× · talimat ${s.version ?? '?'} · ${run.host} · ${new Date(run.startedAt).toLocaleString('nl-NL')}`);
  lines.push(`Uyum: ${s.casesOk}/${s.outcomes.length} vaka${repeats > 1 ? ` (her turda)` : ''}, ${s.critOk}/${s.critAll} ölçüt${s.unstable ? ` · kararsız ${s.unstable}` : ''}${s.errors ? ` · hata ${s.errors}` : ''} · ≈ $${s.cost.toFixed(3)}${run.stopped ? ' · yarıda durduruldu' : ''}`);
  const passed: string[] = [];
  for (const o of s.outcomes) {
    if (o.pass) { passed.push(o.c.id); continue; }
    const n = o.runs.length;
    lines.push(`✗ ${o.c.id} (${shortTask(o.c.taskId)})${n > 1 ? ` — ${o.okRuns}/${n} uyumlu` : ''} — ${o.checks.map((k) => `${SHORT[k.key]} ${k.expected}→${gotText(k.got)}${k.ok.every(Boolean) ? '' : ' ✗'}`).join(', ')}`);
    for (const r of o.runs.filter((x) => x.error)) lines.push(`   hata: ${r.error}`);
    // Reasons and errors of each missed run, once per distinct text.
    const seen = new Set<string>();
    o.runs.forEach((r) => {
      if (!r.result) return;
      for (const k of o.checks) {
        const got = r.result.criteria.find((x) => x.key === k.key)?.score;
        if (got === undefined || got === null || meets(got, o.c.expect[k.key]!)) continue;
        const reason = r.result.criteria.find((x) => x.key === k.key)?.reason ?? '';
        const line = `   ${CRITERION_LABEL[k.key]} ${got}: ${reason}`;
        if (!seen.has(line)) { seen.add(line); lines.push(line); }
        const errs = r.result.errors.map((e) => `"${e.fragment}" → "${e.correction}" (${e.category})`).join('; ');
        if (errs && !seen.has(errs)) { seen.add(errs); lines.push(`   hatalar: ${errs}`); }
      }
    });
  }
  if (passed.length) lines.push(`✓ ${passed.join(', ')}`);
  return lines.join('\n');
}

export default function EvalTestPanel({ lang }: { lang: Lang }) {
  const tr = lang === 'tr';
  const [model, setModel] = useState<ScoreModel>('haiku');
  const [repeats, setRepeats] = useState<number>(1);
  const [run, setRun] = useState<Run | null>(loadLastRun);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<'ok' | 'failed' | null>(null);
  const stopRef = useRef(false);

  const total = EVAL_TEST_SET.length * repeats;
  const estimate = (total * CASE_COST[model]).toFixed(2);

  const start = async () => {
    if (running) return;
    if (model !== 'haiku') {
      const ok = window.confirm(tr
        ? `${MODEL_LABEL[model]} ile ${total} puanlama: yaklaşık $${estimate}. Devam edilsin mi?`
        : `${total} scorings with ${MODEL_LABEL[model]}: about $${estimate}. Continue?`);
      if (!ok) return;
    }
    stopRef.current = false;
    setRunning(true);
    setOpen(null);
    setCopied(null);
    const current: Run = { model, repeats, host: window.location.host, startedAt: Date.now(), results: [] };
    setRun({ ...current });

    // Run by run: a stopped run still has whole passes over the set.
    const queue = Array.from({ length: repeats }, (_, rep) => EVAL_TEST_SET.map((c) => ({ c, rep }))).flat();
    const worker = async () => {
      for (;;) {
        if (stopRef.current) return;
        const next = queue.shift();
        if (!next) return;
        const { c, rep } = next;
        const task = TASKS.get(c.taskId);
        let entry: CaseResult;
        try {
          if (!task) throw new EvalError('bad-request', `unknown task ${c.taskId}`);
          const result = await scoreTestText(c.taskId, testWords(c, task.speakSeconds), model, lang);
          entry = { id: c.id, rep, result };
        } catch (e) {
          entry = { id: c.id, rep, error: e instanceof EvalError ? `${e.code}: ${e.message}` : String(e) };
          if (e instanceof EvalError && FATAL.includes(e.code)) stopRef.current = true;
        }
        current.results.push(entry);
        setRun({ ...current, results: [...current.results] });
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    const finished: Run = { ...current, finishedAt: Date.now(), stopped: current.results.length < total };
    setRun(finished);
    saveRun(finished);
    setRunning(false);
  };

  const copy = async () => {
    if (!run) return;
    try {
      await navigator.clipboard.writeText(reportText(run));
      setCopied('ok');
    } catch {
      setCopied('failed');
    }
  };

  const summary = useMemo(() => (run ? summaryOf(run) : null), [run]);

  // Misses first, then errors, then passes.
  const rows = useMemo(() => {
    if (!summary) return [];
    const rank = (o: CaseOutcome) => (o.pass ? 2 : o.errorRuns === o.runs.length ? 1 : 0);
    return [...summary.outcomes].sort((a, b) => rank(a) - rank(b));
  }, [summary]);

  const runRepeats = run?.repeats ?? 1;

  return (
    <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card px-4 py-3.5 flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <FlaskConical size={17} className="text-cyber-purple shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-cyber-text">{tr ? 'Puanlama test seti' : 'Scoring test set'}</p>
          <p className="text-xs text-cyber-muted leading-relaxed">
            {tr
              ? `Beklenen puanı bilinen ${EVAL_TEST_SET.length} sabit cevap, kayıt olmadan doğrudan puanlayıcıya gider. Talimat ya da model değişince önce bunu çalıştır.`
              : `${EVAL_TEST_SET.length} fixed answers with known expected scores go straight to the scorer, no recording. Run it before changing the instructions or the model.`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {SCORE_MODELS.map((m) => (
          <button
            key={m}
            onClick={() => setModel(m)}
            disabled={running}
            className={`py-1.5 rounded-lg border tabular-nums text-[11px] font-bold transition-all disabled:opacity-50 ${
              model === m ? 'border-cyber-purple text-cyber-purple bg-cyber-purple/10' : 'border-cyber-border text-cyber-muted'
            }`}
          >
            {MODEL_LABEL[m]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-cyber-muted">{tr ? 'Her vaka' : 'Each case'}</span>
        {REPEAT_CHOICES.map((n) => (
          <button
            key={n}
            onClick={() => setRepeats(n)}
            disabled={running}
            className={`px-2.5 py-1 rounded-lg border tabular-nums text-[11px] font-bold disabled:opacity-50 ${
              repeats === n ? 'border-cyber-purple text-cyber-purple bg-cyber-purple/10' : 'border-cyber-border text-cyber-muted'
            }`}
          >
            {n}×
          </button>
        ))}
        <span className="text-[10px] text-cyber-muted leading-snug">
          {tr ? '3×: model aynı cevaba hep aynı puanı veriyor mu' : '3×: does the model give the same answer the same score'}
        </span>
      </div>

      {running ? (
        <button
          onClick={() => { stopRef.current = true; }}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-cyber-orange/60 text-cyber-orange bg-cyber-orange/10 text-xs font-bold"
        >
          <Square size={13} />
          {tr ? `Durdur · ${run?.results.length ?? 0}/${total}` : `Stop · ${run?.results.length ?? 0}/${total}`}
        </button>
      ) : (
        <button
          onClick={start}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyber-accent text-cyber-onaccent text-xs font-bold"
        >
          <Play size={13} />
          {tr
            ? `Çalıştır · ${MODEL_LABEL[model]}${repeats > 1 ? ` · ${repeats}×` : ''} · ≈ $${estimate}`
            : `Run · ${MODEL_LABEL[model]}${repeats > 1 ? ` · ${repeats}×` : ''} · ≈ $${estimate}`}
        </button>
      )}
      {running && (
        <p className="flex items-center gap-1.5 text-[11px] text-cyber-muted">
          <Loader2 size={12} className="animate-spin" />
          {tr ? 'Birkaç dakika sürer; ekranı açık tut.' : 'Takes a few minutes; keep the screen on.'}
        </p>
      )}

      {run && summary && (
        <div className="flex flex-col gap-2 pt-2 border-t border-cyber-border/70">
          <div className="flex items-start justify-between gap-2">
            <div className="text-xs text-cyber-text leading-relaxed">
              <p className="font-semibold">
                {tr
                  ? `${summary.casesOk}/${summary.outcomes.length} vaka tam uyumlu · ${summary.critOk}/${summary.critAll} ölçüt`
                  : `${summary.casesOk}/${summary.outcomes.length} cases match · ${summary.critOk}/${summary.critAll} criteria`}
                {summary.unstable > 0 && <span className="text-cyber-orange">{tr ? ` · ${summary.unstable} kararsız` : ` · ${summary.unstable} unstable`}</span>}
                {summary.errors > 0 && <span className="text-cyber-orange">{tr ? ` · ${summary.errors} hata` : ` · ${summary.errors} errors`}</span>}
              </p>
              <p className="text-[11px] text-cyber-muted tabular-nums">
                {MODEL_LABEL[run.model]}
                {runRepeats > 1 && ` · ${runRepeats}×`}
                {summary.version && ` · ${tr ? 'talimat' : 'instructions'} ${summary.version}`}
                {` · ≈ $${summary.cost.toFixed(3)}`}
                {` · ${new Date(run.startedAt).toLocaleString(tr ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
                {run.stopped && (tr ? ' · yarıda kaldı' : ' · stopped')}
              </p>
            </div>
            {!running && (
              <button
                onClick={copy}
                className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyber-border text-[11px] font-semibold text-cyber-text"
              >
                {copied === 'ok' ? <Check size={12} className="text-cyber-green" /> : <ClipboardCopy size={12} />}
                {copied === 'ok' ? (tr ? 'Kopyalandı' : 'Copied') : (tr ? 'Kopyala' : 'Copy')}
              </button>
            )}
          </div>
          {copied === 'failed' && (
            <textarea
              readOnly
              value={reportText(run)}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full h-40 text-[11px] font-mono bg-cyber-dark border border-cyber-border rounded-lg p-2 text-cyber-text"
            />
          )}

          <ul className="flex flex-col divide-y divide-cyber-border/60">
            {rows.map((o) => {
              const { c, runs, checks } = o;
              const isOpen = open === c.id;
              // Details of the first missed run, or of the first run when all matched.
              const scored = runs.filter((x) => x.result);
              const missIdx = scored.findIndex((_, i) => !checks.every((k) => k.ok[i]));
              const r = (missIdx >= 0 ? scored[missIdx] : scored[0])?.result;
              return (
                <li key={c.id} className="py-2">
                  <button onClick={() => setOpen(isOpen ? null : c.id)} className="w-full flex items-start gap-2 text-left">
                    {o.pass
                      ? <Check size={14} className="shrink-0 mt-0.5 text-cyber-green" />
                      : <X size={14} className="shrink-0 mt-0.5 text-cyber-orange" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-cyber-text truncate">
                        {c.id} <span className="font-normal text-cyber-muted">· {shortTask(c.taskId)}</span>
                        {runs.length > 1 && (
                          <span className={`ml-1.5 tabular-nums ${o.pass ? 'text-cyber-green' : 'text-cyber-orange'}`}>{o.okRuns}/{runs.length}</span>
                        )}
                      </p>
                      {o.errorRuns === runs.length ? (
                        <p className="text-[11px] text-cyber-orange break-all">{runs[0].error}</p>
                      ) : (
                        <p className="text-[11px] tabular-nums text-cyber-muted">
                          {checks.map((k, i) => (
                            <span key={k.key} className={k.ok.every(Boolean) ? '' : 'text-cyber-orange font-semibold'}>
                              {i > 0 && ' · '}
                              {SHORT[k.key]} {k.expected}→{gotText(k.got)}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                    <ChevronDown size={14} className={`shrink-0 mt-0.5 text-cyber-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="mt-2 ml-6 flex flex-col gap-1.5 text-[11px] leading-relaxed">
                      <p className="text-cyber-muted">{c.checks}</p>
                      <p className="text-cyber-text/80 italic">{c.spoken}</p>
                      {r?.criteria.filter((x) => x.source === 'claude').map((x) => (
                        <p key={x.key} className="text-cyber-text/85">
                          <span className="font-semibold">{CRITERION_LABEL[x.key]} {x.score}/{x.max}:</span> {x.reason}
                        </p>
                      ))}
                      {r && r.errors.length > 0 && (
                        <ul className="flex flex-col gap-0.5">
                          {r.errors.map((e, i) => (
                            <li key={i}>
                              <span className="text-cyber-orange line-through decoration-cyber-orange/50">{e.fragment}</span>
                              <span className="text-cyber-muted"> → </span>
                              <span className="text-cyber-green">{e.correction}</span>
                              <span className="text-cyber-muted"> ({e.category})</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
