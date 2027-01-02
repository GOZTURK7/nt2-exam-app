// The writing test set's comparison and report, shared by the admin panel
// (SchrijfEvalTestPanel.tsx) and Claude's preview script (scripts/eval-preview.mjs, CLAUDE.md
// 2026-12-30), so both judge a run the same way. A case passes only when every run matches.
// Besides the share of matching cases, a run reports how many of the deliberate errors were
// caught (acceptance rule, user decision 2026-12-21).
// Value imports carry the .ts extension: Node loads this file directly (type stripping).
import { SCHRIJF_TEST_SET, type SchrijfTestCase } from '../data/schrijf-eval-test-set.ts';
import { expectationText, meets } from '../data/eval-test-set.ts';
import { CRITERION_LABEL, type SchrijfCriterionKey } from './schrijfCriteria.ts';
import type { ScoreModel } from '../services/evalService';
import type { SchrijfScore } from '../store/useSchrijfEvalStore';

export interface CaseResult { id: string; rep: number; result?: SchrijfScore; error?: string }
export interface TestRun {
  model: ScoreModel;
  repeats: number;
  host: string;
  startedAt: number;
  finishedAt?: number;
  stopped?: boolean;
  results: CaseResult[];
}

export const SHORT: Record<SchrijfCriterionKey, string> = {
  adequaatheid: 'adeq', grammatica: 'gram', spelling: 'spel', samenhang: 'sam', woordgebruik: 'wg', opbouw: 'opb', tekstverzorging: 'tv',
};
export const taskNr = (taskId: string) => `#${Number(/_(\d+)$/.exec(taskId)?.[1] ?? 0)}`;

export interface CaseOutcome {
  c: SchrijfTestCase;
  runs: CaseResult[];
  checks: { key: SchrijfCriterionKey; expected: string; got: (number | null)[]; ok: boolean[] }[];
  okRuns: number;
  errorRuns: number;
  pass: boolean;
}

export function outcomeOf(c: SchrijfTestCase, runs: CaseResult[]): CaseOutcome {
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

export function summaryOf(run: TestRun) {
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

export const gotText = (got: (number | null)[]) => got.map((g) => g ?? '–').join(',');

/** The run as plain text: the panel's "Copy" and the script's report. */
export function reportText(run: TestRun, modelLabel: string): string {
  const s = summaryOf(run);
  const lines: string[] = [];
  lines.push(`Yazma test seti · ${modelLabel} · ${run.repeats}× · talimat ${s.version ?? '?'} · ${run.host} · ${new Date(run.startedAt).toLocaleString('nl-NL')}`);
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
      const ctx = r.result.context ? `"${r.result.context.after}" ${r.result.context.found ? 'bulundu' : 'bulunmadı'}${r.result.context.note ? `: ${r.result.context.note}` : ''}` : '';
      if (ctx && !seen.has(ctx)) { seen.add(ctx); lines.push(`   bağlam: ${ctx}`); }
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
