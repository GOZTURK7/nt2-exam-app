import { useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ClipboardCopy, FlaskConical, Loader2, Play, Square, X } from 'lucide-react';
import { SCHRIJF_TEST_SET, type SchrijfTestCase } from '../../data/schrijf-eval-test-set';
import { expectationText, meets } from '../../data/eval-test-set';
import { CRITERION_LABEL, type SchrijfCriterionKey } from '../../lib/schrijfCriteria';
import { EvalError, SCORE_MODELS, type ScoreModel } from '../../services/evalService';
import { keepScreenOn, scoreWriting } from '../../services/schrijfEvalService';
import type { SchrijfScore } from '../../store/useSchrijfEvalStore';
import { MODEL_LABEL } from '../study/ScorePanel';

// Admin tool (More → Admin → Writing): runs the writing test set (src/data/schrijf-eval-test-set.ts)
// through /api/score-writing with one model, as EvalTestPanel does for speaking. A case passes
// only when every run matches. Besides the share of matching cases, the run reports how many of
// the deliberate errors were caught (acceptance rule, user decision 2026-12-21). Only the last run
// is kept, in localStorage. "Copy" gives a text to paste into the chat.

type Lang = 'tr' | 'en';

interface CaseResult { id: string; rep: number; result?: SchrijfScore; error?: string }
interface Run {
  model: ScoreModel;
  repeats: number;
  host: string;
  startedAt: number;
  finishedAt?: number;
  stopped?: boolean;
  results: CaseResult[];
}

const LAST_RUN_KEY = 'nt2-schrijf-evaltest-last';
const PARALLEL = 2;
const REPEAT_CHOICES = [1, 3] as const;
/** Rough cost of one case, in USD, for the estimate before a run. */
const CASE_COST: Record<ScoreModel, number> = { haiku: 0.0013, sonnet: 0.03, opus: 0.06 };
const FATAL = ['no-code', 'bad-code', 'model-not-allowed', 'llm-auth', 'llm-error', 'not-configured'];

const SHORT: Record<SchrijfCriterionKey, string> = {
  adequaatheid: 'adeq', grammatica: 'gram', spelling: 'spel', samenhang: 'sam', woordgebruik: 'wg', opbouw: 'opb', tekstverzorging: 'tv',
};
const taskNr = (taskId: string) => `#${Number(/_(\d+)$/.exec(taskId)?.[1] ?? 0)}`;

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

interface CaseOutcome {
  c: SchrijfTestCase;
  runs: CaseResult[];
  checks: { key: SchrijfCriterionKey; expected: string; got: (number | null)[]; ok: boolean[] }[];
  okRuns: number;
  errorRuns: number;
  pass: boolean;
}

function outcomeOf(c: SchrijfTestCase, runs: CaseResult[]): CaseOutcome {
  const scored = runs.filter((r) => r.result);
  const checks = (Object.keys(c.expect) as SchrijfCriterionKey[]).map((key) => {
    const e = c.expect[key]!;
    const got = scored.map((r) => r.result!.criteria.find((x) => x.key === key)?.score ?? null);
    return { key, expected: expectationText(e), got, ok: got.map((g) => g !== null && meets(g, e)) };
  });
  // Evidence checks: every part done, and no correct form listed as an error.
  const evidenceOk = scored.map((r) =>
    (!c.allPartsDone || r.result!.parts.every((p) => p.done === 'yes')) &&
    (!c.notAnError || !r.result!.errors.some((e) => c.notAnError!.test(e.fragment))));
  const okRuns = scored.filter((_, i) => checks.every((k) => k.ok[i]) && evidenceOk[i]).length;
  const errorRuns = runs.length - scored.length;
  return { c, runs, checks, okRuns, errorRuns, pass: errorRuns === 0 && okRuns === scored.length && scored.length > 0 };
}

function summaryOf(run: Run) {
  const outcomes = SCHRIJF_TEST_SET.map((c) => outcomeOf(c, run.results.filter((r) => r.id === c.id))).filter((o) => o.runs.length > 0);
  const deliberate = outcomes.filter((o) => o.c.error);
  return {
    outcomes,
    casesOk: outcomes.filter((o) => o.pass).length,
    errorsCaught: deliberate.filter((o) => o.pass).length,
    errorsAll: deliberate.length,
    unstable: outcomes.filter((o) => o.okRuns > 0 && !o.pass).length,
    failures: outcomes.reduce((s, o) => s + o.errorRuns, 0),
    /** Scorings whose feedback or reasons came back in Dutch (from talimat 2026-12-29.1); does not change a case's pass. */
    wrongLang: run.results.filter((r) => r.result?.wrongLanguage).map((r) => r.id),
    cost: run.results.reduce((s, r) => s + (r.result?.usage?.costUsd ?? 0), 0),
    version: run.results.find((r) => r.result)?.result?.rubricVersion,
  };
}

const gotText = (got: (number | null)[]) => got.map((g) => g ?? '–').join(',');

function reportText(run: Run): string {
  const s = summaryOf(run);
  const lines: string[] = [];
  lines.push(`Yazma test seti · ${MODEL_LABEL[run.model]} · ${run.repeats}× · talimat ${s.version ?? '?'} · ${run.host} · ${new Date(run.startedAt).toLocaleString('nl-NL')}`);
  lines.push(`Uyum: ${s.casesOk}/${s.outcomes.length} vaka · bilerek konan hata ${s.errorsCaught}/${s.errorsAll} yakalandı${s.unstable ? ` · kararsız ${s.unstable}` : ''}${s.failures ? ` · hata ${s.failures}` : ''}${s.wrongLang.length ? ` · yanlış dil ${s.wrongLang.length}` : ''} · ≈ $${s.cost.toFixed(3)}${run.stopped ? ' · yarıda durduruldu' : ''}`);
  const passed: string[] = [];
  for (const o of s.outcomes) {
    if (o.pass) { passed.push(o.c.id); continue; }
    lines.push(`✗ ${o.c.id} (${taskNr(o.c.taskId)})${o.c.error ? ' [bilerek hata]' : ''}${o.runs.length > 1 ? ` — ${o.okRuns}/${o.runs.length} uyumlu` : ''} — ${o.checks.map((k) => `${SHORT[k.key]} ${k.expected}→${gotText(k.got)}${k.ok.every(Boolean) ? '' : ' ✗'}`).join(', ')}`);
    for (const r of o.runs.filter((x) => x.error)) lines.push(`   hata: ${r.error}`);
    if (o.c.allPartsDone && o.runs.some((r) => r.result?.parts.some((p) => p.done !== 'yes'))) lines.push('   ✗ bölümlerin hepsi "yes" olmalıydı');
    if (o.c.notAnError && o.runs.some((r) => r.result?.errors.some((e) => o.c.notAnError!.test(e.fragment)))) lines.push(`   ✗ doğru biçim hata sayıldı (${o.c.notAnError})`);
    const seen = new Set<string>();
    for (const r of o.runs) {
      if (!r.result) continue;
      for (const k of o.checks) {
        const crit = r.result.criteria.find((x) => x.key === k.key);
        if (!crit || meets(crit.score, o.c.expect[k.key]!)) continue;
        const line = `   ${CRITERION_LABEL[k.key].nl} ${crit.score}: ${crit.reason}`;
        if (!seen.has(line)) { seen.add(line); lines.push(line); }
      }
      const errs = r.result.errors.map((e) => `"${e.fragment}" → "${e.correction}" (${e.kind})`).join('; ');
      if (errs && !seen.has(errs)) { seen.add(errs); lines.push(`   hatalar: ${errs}`); }
      const parts = r.result.parts.map((p) => `${p.done}: ${p.part}`).join(' | ');
      if (parts && !seen.has(parts)) { seen.add(parts); lines.push(`   bölümler: ${parts}`); }
      const clauses = (r.result.clauses ?? []).map((c) => `${c.text} [${c.subordinate ? 'bijzin' : 'hoofdzin'} · ${c.subject || '–'} + ${c.finiteVerb || '–'} · ${c.verbPlace}${c.agrees ? '' : ' · vorm ✗'}${c.tenseFits ? '' : ' · tijd ✗'}]`).join(' | ');
      if (clauses && !seen.has(clauses)) { seen.add(clauses); lines.push(`   cümlecikler: ${clauses}`); }
      if (r.result.adjusted.length) lines.push(`   sunucu kuralı: ${r.result.adjusted.join(', ')}`);
    }
  }
  if (passed.length) lines.push(`✓ ${passed.join(', ')}`);
  if (s.wrongLang.length) lines.push(`Dil ✗ (açıklama Felemenkçe): ${s.wrongLang.join(', ')}`);
  for (const r of run.results.filter((x) => x.result?.wrongLanguage)) {
    lines.push(`   ${r.id}: geri bildirim: ${r.result!.feedback}`);
    lines.push(`   ${r.id}: gerekçeler: ${r.result!.criteria.map((c) => `${c.key} ${c.reason}`).join(' | ')}`);
    const parts = r.result!.parts.map((x) => x.part).join(' | ');
    if (parts) lines.push(`   ${r.id}: bölümler: ${parts}`);
  }
  return lines.join('\n');
}

export default function SchrijfEvalTestPanel({ lang }: { lang: Lang }) {
  const tr = lang === 'tr';
  const [model, setModel] = useState<ScoreModel>('haiku');
  const [repeats, setRepeats] = useState<number>(1);
  const [run, setRun] = useState<Run | null>(loadLastRun);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<'ok' | 'failed' | null>(null);
  const stopRef = useRef(false);

  // The empty case costs nothing (no call to Claude); it is still counted in the total.
  const total = SCHRIJF_TEST_SET.length * repeats;
  const estimate = (SCHRIJF_TEST_SET.filter((c) => c.text.trim()).length * repeats * CASE_COST[model]).toFixed(2);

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
    // A locked phone screen breaks the requests in flight ("Load failed"), as in the run of 2026-12-28.
    const lock = await keepScreenOn();
    const queue = Array.from({ length: repeats }, (_, rep) => SCHRIJF_TEST_SET.map((c) => ({ c, rep }))).flat();
    const worker = async () => {
      for (;;) {
        if (stopRef.current) return;
        const next = queue.shift();
        if (!next) return;
        const { c, rep } = next;
        let entry: CaseResult;
        try {
          entry = { id: c.id, rep, result: await scoreWriting(c.taskId, c.text, model, lang, true) };
        } catch (e) {
          entry = { id: c.id, rep, error: e instanceof EvalError ? `${e.code}: ${e.message}` : String(e) };
          if (e instanceof EvalError && FATAL.includes(e.code)) stopRef.current = true;
        }
        current.results.push(entry);
        setRun({ ...current, results: [...current.results] });
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, worker));
    lock?.release().catch(() => {});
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
  const rows = useMemo(() => {
    if (!summary) return [];
    const rank = (o: CaseOutcome) => (o.pass ? 2 : o.errorRuns === o.runs.length ? 1 : 0);
    return [...summary.outcomes].sort((a, b) => rank(a) - rank(b));
  }, [summary]);

  return (
    <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card px-4 py-3.5 flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <FlaskConical size={17} className="text-cyber-blue shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-cyber-text">{tr ? 'Yazma puanlama test seti' : 'Writing scoring test set'}</p>
          <p className="text-xs text-cyber-muted leading-relaxed">
            {tr
              ? `Beklenen puanı bilinen ${SCHRIJF_TEST_SET.length} sabit cevap (Examen 2025 görevleri). Kabul: vakaların en az %90'ı uyumlu ve bilerek konan hataların hepsi yakalanmış.`
              : `${SCHRIJF_TEST_SET.length} fixed answers with known expected scores (Examen 2025 tasks). Accepted: at least 90% of cases match and every deliberate error is caught.`}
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
              model === m ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/10' : 'border-cyber-border text-cyber-muted'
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
              repeats === n ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/10' : 'border-cyber-border text-cyber-muted'
            }`}
          >
            {n}×
          </button>
        ))}
        <span className="text-[10px] text-cyber-muted leading-snug">
          {tr ? '3× yalnızca bir vaka kararsız görünüyorsa (masraf üç kat)' : '3× only if a case looks unstable (three times the cost)'}
        </span>
      </div>

      {running ? (
        <button
          onClick={() => { stopRef.current = true; }}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-cyber-warn/60 text-cyber-warn bg-cyber-warn/10 text-xs font-bold"
        >
          <Square size={13} />
          {tr ? `Durdur · ${run?.results.length ?? 0}/${total}` : `Stop · ${run?.results.length ?? 0}/${total}`}
        </button>
      ) : (
        <button onClick={start} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyber-accent text-cyber-onaccent text-xs font-bold">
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
                {tr ? `${summary.casesOk}/${summary.outcomes.length} vaka uyumlu` : `${summary.casesOk}/${summary.outcomes.length} cases match`}
                <span className={summary.errorsCaught < summary.errorsAll ? 'text-cyber-warn' : ''}>
                  {tr ? ` · bilerek hata ${summary.errorsCaught}/${summary.errorsAll}` : ` · deliberate errors ${summary.errorsCaught}/${summary.errorsAll}`}
                </span>
                {summary.unstable > 0 && <span className="text-cyber-warn">{tr ? ` · ${summary.unstable} kararsız` : ` · ${summary.unstable} unstable`}</span>}
                {summary.failures > 0 && <span className="text-cyber-warn">{tr ? ` · ${summary.failures} hata` : ` · ${summary.failures} errors`}</span>}
                {summary.wrongLang.length > 0 && <span className="text-cyber-warn">{tr ? ` · ${summary.wrongLang.length} yanlış dil` : ` · ${summary.wrongLang.length} wrong language`}</span>}
              </p>
              <p className="text-[11px] text-cyber-muted tabular-nums">
                {MODEL_LABEL[run.model]}
                {run.repeats > 1 && ` · ${run.repeats}×`}
                {summary.version && ` · ${tr ? 'talimat' : 'instructions'} ${summary.version}`}
                {` · ≈ $${summary.cost.toFixed(3)}`}
                {run.stopped && (tr ? ' · yarıda kaldı' : ' · stopped')}
              </p>
            </div>
            {!running && (
              <button onClick={copy} className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyber-border text-[11px] font-semibold text-cyber-text">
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
              const scored = runs.filter((x) => x.result);
              const missIdx = scored.findIndex((_, i) => !checks.every((k) => k.ok[i]));
              const r = (missIdx >= 0 ? scored[missIdx] : scored[0])?.result;
              return (
                <li key={c.id} className="py-2">
                  <button onClick={() => setOpen(isOpen ? null : c.id)} className="w-full flex items-start gap-2 text-left">
                    {o.pass ? <Check size={14} className="shrink-0 mt-0.5 text-cyber-green" /> : <X size={14} className="shrink-0 mt-0.5 text-cyber-warn" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-cyber-text truncate">
                        {c.id} <span className="font-normal text-cyber-muted">· {taskNr(c.taskId)}{c.error ? (tr ? ' · bilerek hata' : ' · deliberate error') : ''}</span>
                        {runs.length > 1 && <span className={`ml-1.5 tabular-nums ${o.pass ? 'text-cyber-green' : 'text-cyber-warn'}`}>{o.okRuns}/{runs.length}</span>}
                      </p>
                      {o.errorRuns === runs.length ? (
                        <p className="text-[11px] text-cyber-warn break-all">{runs[0].error}</p>
                      ) : (
                        <p className="text-[11px] tabular-nums text-cyber-muted">
                          {checks.map((k, i) => (
                            <span key={k.key} className={k.ok.every(Boolean) ? '' : 'text-cyber-warn font-semibold'}>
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
                      <p className="text-cyber-text/80 italic whitespace-pre-line">{c.text || (tr ? '(boş)' : '(empty)')}</p>
                      {r?.criteria.map((x) => (
                        <p key={x.key} className="text-cyber-text/85">
                          <span className="font-semibold">{CRITERION_LABEL[x.key].nl} {x.score}/{x.max}:</span> {x.reason}
                        </p>
                      ))}
                      {r && r.errors.length > 0 && (
                        <ul className="flex flex-col gap-0.5">
                          {r.errors.map((e, i) => (
                            <li key={i}>
                              <span className="text-cyber-warn line-through decoration-cyber-warn/50">{e.fragment}</span>
                              <span className="text-cyber-muted"> → </span>
                              <span className="text-cyber-green">{e.correction}</span>
                              <span className="text-cyber-muted"> ({e.kind})</span>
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
