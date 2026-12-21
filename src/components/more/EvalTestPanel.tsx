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
// /api/score with one model and shows which scores match the expected ones. Nothing is stored
// but the last run, in localStorage, so it can be compared after the next change. "Copy"
// gives a text to paste into the chat with Claude Code.

type Lang = 'tr' | 'en';

interface CaseResult {
  id: string;
  result?: ScoreResult;
  error?: string;
}

interface Run {
  model: ScoreModel;
  host: string;
  startedAt: number;
  finishedAt?: number;
  stopped?: boolean;
  results: CaseResult[];
}

const LAST_RUN_KEY = 'nt2-evaltest-last';
const PARALLEL = 2;
/** Rough cost of one case, in USD, for the estimate before a run. */
const CASE_COST: Record<ScoreModel, number> = { haiku: 0.002, sonnet: 0.025, opus: 0.05 };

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

interface CaseCheck { key: TestCriterion; expected: string; got: number | null; ok: boolean }

function checksOf(c: EvalTestCase, r: ScoreResult | undefined): CaseCheck[] {
  return (Object.keys(c.expect) as TestCriterion[]).map((key) => {
    const e = c.expect[key]!;
    const got = r?.criteria.find((x) => x.key === key)?.score ?? null;
    return { key, expected: expectationText(e), got, ok: got !== null && meets(got, e) };
  });
}

const SHORT: Record<TestCriterion, string> = {
  inhoud: 'inh', woordZinsvorming: 'wz', woordkeus: 'wk', woordenschat: 'ws', coherentie: 'coh',
};

/** The text for the chat: a summary, every mismatch with its reasons and errors, the matches in one line. */
function reportText(run: Run): string {
  const lines: string[] = [];
  const done = run.results.filter((x) => x.result);
  const version = done[0]?.result?.rubricVersion ?? '?';
  const cost = done.reduce((s, x) => s + (x.result?.usage?.costUsd ?? 0), 0);
  let casesOk = 0;
  let critOk = 0;
  let critAll = 0;
  const body: string[] = [];
  const matched: string[] = [];
  for (const c of EVAL_TEST_SET) {
    const cr = run.results.find((x) => x.id === c.id);
    if (!cr) continue;
    if (cr.error) {
      body.push(`! ${c.id} (${shortTask(c.taskId)}): hata ${cr.error}`);
      continue;
    }
    const checks = checksOf(c, cr.result);
    critAll += checks.length;
    critOk += checks.filter((k) => k.ok).length;
    if (checks.every((k) => k.ok)) {
      casesOk += 1;
      matched.push(c.id);
      continue;
    }
    const r = cr.result!;
    body.push(`✗ ${c.id} (${shortTask(c.taskId)}) — ${checks.map((k) => `${SHORT[k.key]} ${k.expected}→${k.got ?? '–'}${k.ok ? '' : ' ✗'}`).join(', ')}`);
    for (const k of checks.filter((x) => !x.ok)) {
      const reason = r.criteria.find((x) => x.key === k.key)?.reason;
      if (reason) body.push(`   ${CRITERION_LABEL[k.key]}: ${reason}`);
    }
    if (r.errors.length) body.push(`   hatalar: ${r.errors.map((e) => `"${e.fragment}" → "${e.correction}" (${e.category})`).join('; ')}`);
  }
  lines.push(`Test seti · ${MODEL_LABEL[run.model]} · talimat ${version} · ${run.host} · ${new Date(run.startedAt).toLocaleString('nl-NL')}`);
  lines.push(`Uyum: ${casesOk}/${run.results.length} vaka, ${critOk}/${critAll} ölçüt · ≈ $${cost.toFixed(3)}${run.stopped ? ' · yarıda durduruldu' : ''}`);
  lines.push(...body);
  if (matched.length) lines.push(`✓ ${matched.join(', ')}`);
  return lines.join('\n');
}

export default function EvalTestPanel({ lang }: { lang: Lang }) {
  const tr = lang === 'tr';
  const [model, setModel] = useState<ScoreModel>('haiku');
  const [run, setRun] = useState<Run | null>(loadLastRun);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<'ok' | 'failed' | null>(null);
  const stopRef = useRef(false);

  const estimate = (EVAL_TEST_SET.length * CASE_COST[model]).toFixed(2);

  const start = async () => {
    if (running) return;
    if (model !== 'haiku') {
      const ok = window.confirm(tr
        ? `${MODEL_LABEL[model]} ile ${EVAL_TEST_SET.length} vaka: yaklaşık $${estimate}. Devam edilsin mi?`
        : `${EVAL_TEST_SET.length} cases with ${MODEL_LABEL[model]}: about $${estimate}. Continue?`);
      if (!ok) return;
    }
    stopRef.current = false;
    setRunning(true);
    setOpen(null);
    setCopied(null);
    const current: Run = { model, host: window.location.host, startedAt: Date.now(), results: [] };
    setRun({ ...current });

    const queue = [...EVAL_TEST_SET];
    const worker = async () => {
      for (;;) {
        if (stopRef.current) return;
        const c = queue.shift();
        if (!c) return;
        const task = TASKS.get(c.taskId);
        let entry: CaseResult;
        try {
          if (!task) throw new EvalError('bad-request', `unknown task ${c.taskId}`);
          const result = await scoreTestText(c.taskId, testWords(c, task.speakSeconds), model, lang);
          entry = { id: c.id, result };
        } catch (e) {
          entry = { id: c.id, error: e instanceof EvalError ? `${e.code}: ${e.message}` : String(e) };
          // A code or credit problem fails every case: stop instead of sending the rest.
          if (e instanceof EvalError && ['no-code', 'bad-code', 'model-not-allowed', 'llm-auth', 'llm-error', 'not-configured'].includes(e.code)) {
            stopRef.current = true;
          }
        }
        current.results.push(entry);
        setRun({ ...current, results: [...current.results] });
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    const finished: Run = { ...current, finishedAt: Date.now(), stopped: current.results.length < EVAL_TEST_SET.length };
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

  const summary = useMemo(() => {
    if (!run) return null;
    let casesOk = 0;
    let critOk = 0;
    let critAll = 0;
    let errors = 0;
    let cost = 0;
    for (const cr of run.results) {
      const c = EVAL_TEST_SET.find((x) => x.id === cr.id);
      if (!c) continue;
      if (cr.error) { errors += 1; continue; }
      const checks = checksOf(c, cr.result);
      critAll += checks.length;
      critOk += checks.filter((k) => k.ok).length;
      if (checks.every((k) => k.ok)) casesOk += 1;
      cost += cr.result?.usage?.costUsd ?? 0;
    }
    const version = run.results.find((x) => x.result)?.result?.rubricVersion;
    return { casesOk, critOk, critAll, errors, cost, version };
  }, [run]);

  // Mismatches first, then errors, then matches; cases not run yet are left out.
  const rows = useMemo(() => {
    if (!run) return [];
    return EVAL_TEST_SET
      .map((c) => {
        const cr = run.results.find((x) => x.id === c.id);
        if (!cr) return null;
        const checks = checksOf(c, cr.result);
        const rank = cr.error ? 1 : checks.every((k) => k.ok) ? 2 : 0;
        return { c, cr, checks, rank };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.rank - b.rank);
  }, [run]);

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

      {running ? (
        <button
          onClick={() => { stopRef.current = true; }}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-cyber-orange/60 text-cyber-orange bg-cyber-orange/10 text-xs font-bold"
        >
          <Square size={13} />
          {tr ? `Durdur · ${run?.results.length ?? 0}/${EVAL_TEST_SET.length}` : `Stop · ${run?.results.length ?? 0}/${EVAL_TEST_SET.length}`}
        </button>
      ) : (
        <button
          onClick={start}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyber-accent text-cyber-onaccent text-xs font-bold"
        >
          <Play size={13} />
          {tr ? `Çalıştır · ${MODEL_LABEL[model]} · ≈ $${estimate}` : `Run · ${MODEL_LABEL[model]} · ≈ $${estimate}`}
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
                  ? `${summary.casesOk}/${run.results.length} vaka tam uyumlu · ${summary.critOk}/${summary.critAll} ölçüt`
                  : `${summary.casesOk}/${run.results.length} cases match · ${summary.critOk}/${summary.critAll} criteria`}
                {summary.errors > 0 && <span className="text-cyber-orange">{tr ? ` · ${summary.errors} hata` : ` · ${summary.errors} errors`}</span>}
              </p>
              <p className="text-[11px] text-cyber-muted tabular-nums">
                {MODEL_LABEL[run.model]}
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
            {rows.map(({ c, cr, checks }) => {
              const ok = !cr.error && checks.every((k) => k.ok);
              const isOpen = open === c.id;
              const r = cr.result;
              return (
                <li key={c.id} className="py-2">
                  <button onClick={() => setOpen(isOpen ? null : c.id)} className="w-full flex items-start gap-2 text-left">
                    {ok
                      ? <Check size={14} className="shrink-0 mt-0.5 text-cyber-green" />
                      : <X size={14} className="shrink-0 mt-0.5 text-cyber-orange" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-cyber-text truncate">
                        {c.id} <span className="font-normal text-cyber-muted">· {shortTask(c.taskId)}</span>
                      </p>
                      {cr.error ? (
                        <p className="text-[11px] text-cyber-orange break-all">{cr.error}</p>
                      ) : (
                        <p className="text-[11px] tabular-nums text-cyber-muted">
                          {checks.map((k, i) => (
                            <span key={k.key} className={k.ok ? '' : 'text-cyber-orange font-semibold'}>
                              {i > 0 && ' · '}
                              {SHORT[k.key]} {k.expected}→{k.got ?? '–'}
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
