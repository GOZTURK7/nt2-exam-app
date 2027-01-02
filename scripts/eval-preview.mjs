// Runs the writing scoring checks against a Vercel preview from this computer, so Claude runs
// them instead of the admin pasting reports into the chat (user decision, CLAUDE.md 2026-12-30).
//   testset  the writing test set (src/data/schrijf-eval-test-set.ts), as More → Admin runs it
//   fill     a ready-made attempt (src/data/schrijf-sample-attempts.ts), as "Hazır cevaplarla dene"
//            → Teslim et → Sınavı değerlendir does it, scored task by task
// Limits, fixed here: only Haiku, only a preview (the test code is in EVAL_TEST_CODES, set in
// Vercel for Preview only, and is no admin), at most MAX_CALLS calls per run, a fatal error
// (code, key, credit) stops the run, no retry. Without --yes it only checks (free) and prints the plan.
//
// Secrets: a file outside the repo, written by the user, never printed by this script:
//   %USERPROFILE%\.nt2-test\erisim.txt
//     kod=<the code after "claude:" in EVAL_TEST_CODES>
//     bypass=<Vercel → Deployment Protection → Protection Bypass for Automation>
//
// Usage: npm run eval:preview -- [testset|fill|all] [--branch <git branch>] [--host <preview host>]
//          [--set <schrijf set key>] [--attempt errors|model] [--repeats 1|3] [--cases id,id] [--yes]
//        --cases runs only these test-set cases (e.g. the ones a network error left unscored).
// Reports are printed and kept in content-pipeline/eval-runs/ (not in git).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECRETS = path.join(os.homedir(), '.nt2-test', 'erisim.txt');
const OUT_DIR = path.join(ROOT, 'content-pipeline', 'eval-runs');
const REPO = 'GOZTURK7/nt2-exam-app';
const VERCEL_SCOPE = 'gozturk7s-projects';
const MODEL = 'haiku';
const MODEL_LABEL = 'Haiku 5.5';
const LANG = 'tr';
const MAX_CALLS = 150;
/** Rough USD per call, from the runs of 2026-12-29 (test set ≈ 0.043 for 40, exam ≈ 0.03 for 10). */
const COST = { testset: 0.0013, fill: 0.003 };
/** Same as the app: the test panel sends 2 at a time, the exam evaluation 4. */
const PARALLEL = { testset: 2, fill: 4 };
const FATAL = ['bad-code', 'not-configured', 'llm-auth', 'llm-error', 'model-not-allowed', 'no-access'];

const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

// ── Arguments ────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const a = { what: 'all', repeats: 1, attempt: 'errors', yes: false };
  for (let i = 0; i < argv.length; i++) {
    const v = argv[i];
    const next = () => {
      const n = argv[++i];
      if (!n) throw new Error(`${v} bir değer ister`);
      return n;
    };
    if (v === 'testset' || v === 'fill' || v === 'all') a.what = v;
    else if (v === '--branch') a.branch = next();
    else if (v === '--host') a.host = next();
    else if (v === '--set') a.set = next();
    else if (v === '--attempt') a.attempt = next();
    else if (v === '--repeats') a.repeats = Number(next());
    else if (v === '--cases') a.cases = next().split(',').map((s) => s.trim()).filter(Boolean);
    else if (v === '--yes') a.yes = true;
    else throw new Error(`bilinmeyen argüman: ${v}`);
  }
  if (![1, 3].includes(a.repeats)) throw new Error('--repeats 1 ya da 3 olmalı');
  if (!['errors', 'model'].includes(a.attempt)) throw new Error('--attempt errors ya da model olmalı');
  return a;
}

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

/** Vercel's branch alias: lowercase, anything but letters and digits becomes "-". */
const branchHost = (branch) =>
  `nt2-exam-app-git-${branch.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${VERCEL_SCOPE}.vercel.app`;

// ── Secrets (never printed) ──────────────────────────────────────────────────

function readSecrets() {
  if (!existsSync(SECRETS)) throw new Error(`gizli dosya yok: ${SECRETS}`);
  const out = {};
  for (const line of readFileSync(SECRETS, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = /^\s*(kod|bypass)\s*=\s*(.*?)\s*$/i.exec(line);
    if (m) out[m[1].toLowerCase()] = m[2];
  }
  if (!out.kod || out.kod.length < 16) throw new Error(`${SECRETS}: "kod=" satırı eksik ya da kısa`);
  if (!out.bypass || out.bypass.length < 16) throw new Error(`${SECRETS}: "bypass=" satırı eksik ya da kısa`);
  return out;
}

// ── HTTP ─────────────────────────────────────────────────────────────────────

class CallError extends Error {
  constructor(code, detail) {
    super(detail ?? code);
    this.code = code;
  }
}

async function call(base, secrets, method, route, body) {
  let res;
  try {
    res = await fetch(`${base}${route}`, {
      method,
      redirect: 'manual',
      signal: AbortSignal.timeout(180_000),
      headers: {
        'x-vercel-protection-bypass': secrets.bypass,
        'x-access-code': secrets.kod,
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new CallError('network', e?.name === 'TimeoutError' ? 'zaman aşımı' : String(e?.message ?? e));
  }
  const type = res.headers.get('content-type') ?? '';
  // Vercel's login wall answers with a redirect or an HTML page, not with our JSON.
  if ((res.status >= 300 && res.status < 400) || !type.includes('application/json')) {
    throw new CallError('no-access', `Vercel girişi geçilemedi (HTTP ${res.status}): bypass anahtarı yanlış ya da eksik olabilir`);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new CallError(data?.error ?? 'server', data?.message ?? `HTTP ${res.status}`);
  return data;
}

/** Runs jobs with at most `limit` at a time; a fatal error stops the ones not yet started. */
async function pool(jobs, limit, onFatal) {
  const queue = [...jobs];
  let stopped = false;
  const worker = async () => {
    for (;;) {
      if (stopped) return;
      const job = queue.shift();
      if (!job) return;
      const fatal = await job();
      if (fatal) {
        stopped = true;
        onFatal(fatal);
      }
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return { stopped, left: queue.length };
}

// ── Reports ──────────────────────────────────────────────────────────────────

const stamp = (d) => d.toISOString().slice(0, 16).replace(/[:T]/g, (c) => (c === 'T' ? '_' : ''));

function save(name, run, text) {
  mkdirSync(OUT_DIR, { recursive: true });
  const base = path.join(OUT_DIR, name);
  writeFileSync(`${base}.json`, JSON.stringify(run, null, 2));
  writeFileSync(`${base}.txt`, `${text}\n`);
  return `${base}.txt`;
}

/** "8-9/10: four spelling slips …" → { min: 8, max: 9, of: 10 }. */
function parseExpected(s) {
  const m = /^\s*(\d+)\s*(?:[-–]\s*(\d+))?\s*\/\s*(\d+)/.exec(s ?? '');
  return m ? { min: Number(m[1]), max: Number(m[2] ?? m[1]), of: Number(m[3]) } : null;
}

function fillReport(set, attempt, run, table) {
  const lines = [];
  const scored = run.tasks.filter((t) => t.score);
  const total = scored.reduce((s, t) => s + t.score.total, 0);
  const max = table.length - 1;
  const estimate = table[Math.min(total, max)];
  const range = /(\d+)\s*[–-]\s*(\d+)\s*\/\s*(\d+)/.exec(attempt.expected);
  const totalOk = range ? total >= Number(range[1]) && total <= Number(range[2]) : null;
  let tasksOk = 0;
  const body = [];
  for (const t of set.tasks) {
    const r = run.tasks.find((x) => x.taskId === t.id);
    const expText = attempt.expect?.[t.id];
    const exp = parseExpected(expText);
    const sc = r?.score;
    const ok = sc && exp ? sc.total >= exp.min && sc.total <= exp.max : null;
    if (ok) tasksOk++;
    const mark = ok === null ? '·' : ok ? '✓' : '✗';
    body.push(`${mark} ${t.nr}. ${t.title}: ${sc ? `${sc.total}/${sc.max}` : (r?.error ?? 'puanlanmadı')}${expText ? ` (beklenen ${expText})` : ''}${sc?.wrongLanguage ? ' · dil ✗' : ''}`);
    if (!sc || ok) continue;
    for (const c of sc.criteria) body.push(`   ${c.key} ${c.score}/${c.max}: ${c.reason}`);
    if (sc.errors.length) body.push(`   hatalar: ${sc.errors.map((e) => `"${e.fragment}" → "${e.correction}" (${e.kind})`).join('; ')}`);
    if (sc.parts.length) body.push(`   bölümler: ${sc.parts.map((p) => `${p.done}: ${p.part}`).join(' | ')}`);
    if (sc.context) body.push(`   bağlam: "${sc.context.after}" ${sc.context.found ? 'bulundu' : 'bulunmadı'}${sc.context.note ? `: ${sc.context.note}` : ''}`);
    if (sc.clauses?.length) body.push(`   cümlecikler: ${sc.clauses.map((c) => `${c.text} [${c.subordinate ? 'bijzin' : 'hoofdzin'} · ${c.subject || '–'} + ${c.finiteVerb || '–'} · ${c.verbPlace}${c.agrees ? '' : ' · vorm ✗'}${c.tenseFits ? '' : ' · tijd ✗'}]`).join(' | ')}`);
    if (sc.adjusted.length) body.push(`   sunucu kuralı: ${sc.adjusted.join(', ')}`);
  }
  const flagged = run.tasks.filter((t) => t.score?.wrongLanguage);
  for (const t of flagged) body.push(`   ${t.taskId}: geri bildirim (dil ✗): ${t.score.feedback}`);
  const cost = run.tasks.reduce((s, t) => s + (t.score?.usage?.costUsd ?? 0), 0);
  const version = scored[0]?.score.rubricVersion ?? '?';
  lines.push(`Hazır deneme · ${set.title} · ${attempt.label.tr} · ${MODEL_LABEL} · talimat ${version} · ${run.host} · ${new Date(run.startedAt).toLocaleString('nl-NL')}`);
  lines.push(`Toplam: ${total}/${max} ≈ ${estimate} (beklenen ${attempt.expected})${totalOk === null ? '' : totalOk ? ' ✓' : ' ✗'} · beklenen aralıkta ${tasksOk}/${set.tasks.length} görev` +
    `${run.tasks.some((t) => t.error) ? ` · hata ${run.tasks.filter((t) => t.error).length}` : ''}${flagged.length ? ` · yanlış dil ${flagged.length}` : ''} · ≈ $${cost.toFixed(3)}${run.stopped ? ' · yarıda durdu' : ''}`);
  return [...lines, ...body].join('\n');
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const branch = args.branch ?? git('rev-parse', '--abbrev-ref', 'HEAD');
  if (branch === 'main' && !args.host) throw new Error('main canlı sitedir; bu script yalnızca preview içindir');
  const host = args.host ?? branchHost(branch);
  if (!host.endsWith('.vercel.app') || host === 'nt2-exam-app.vercel.app') throw new Error(`preview adresi değil: ${host}`);
  const base = `https://${host}`;

  // 1. The preview is built from the branch's last commit (free).
  const gh = await fetch(`https://api.github.com/repos/${REPO}/commits/${encodeURIComponent(branch)}/status`, {
    headers: { accept: 'application/vnd.github+json', 'user-agent': 'nt2-eval-preview' },
  }).then((r) => r.json());
  const sha = gh.sha?.slice(0, 7) ?? '?';
  let local = '';
  try { local = git('rev-parse', 'HEAD').slice(0, 7); } catch { /* not needed */ }
  console.log(`Preview: ${host} · dal ${branch} · commit ${sha} · yayın durumu ${gh.state ?? '?'}`);
  if (gh.state !== 'success') throw new Error('preview yayını hazır değil (GitHub durumu success değil); biraz sonra tekrar dene');
  if (local && !args.branch && local !== sha) console.log(`Uyarı: yerel HEAD ${local}, preview ${sha} (push edilmemiş commit olabilir)`);

  // 2. The code works there (free: /api/access calls no paid service).
  const secrets = readSecrets();
  const access = await call(base, secrets, 'GET', '/api/access').catch((e) => {
    if (e.code === 'bad-code') throw new Error('kod preview\'da geçersiz: EVAL_TEST_CODES bu yayından önce mi eklendi? (değişken yeni yayında geçerli olur)');
    throw e;
  });
  console.log(`Erişim: kod sahibi "${access.holder}"${access.admin ? ' (yönetici)' : ''}`);

  // 3. Plan.
  const { SCHRIJF_TEST_SET } = await load('src/data/schrijf-eval-test-set.ts');
  const { b2SchrijvenSets } = await load('src/data/b2-schrijven-sets.ts');
  const { sampleAttempts } = await load('src/data/schrijf-sample-attempts.ts');
  const { schrijfVaardigheidsTable } = await load('src/data/b2-schrijven-scoring.ts');
  const unknown = (args.cases ?? []).filter((id) => !SCHRIJF_TEST_SET.some((c) => c.id === id));
  if (unknown.length) throw new Error(`bilinmeyen vaka: ${unknown.join(', ')}`);
  const CASES = args.cases ? SCHRIJF_TEST_SET.filter((c) => args.cases.includes(c.id)) : SCHRIJF_TEST_SET;
  const plans = [];
  if (args.what !== 'fill') plans.push({ kind: 'testset', calls: CASES.length * args.repeats, paid: CASES.filter((c) => c.text.trim()).length * args.repeats });
  if (args.what !== 'testset') {
    const sets = b2SchrijvenSets.filter((s) => (args.set ? s.key === args.set : true));
    if (args.set && !sets.length) throw new Error(`bilinmeyen set: ${args.set}`);
    for (const set of sets) {
      const attempt = sampleAttempts(set).find((a) => a.id === args.attempt);
      if (!attempt) continue;
      const written = set.tasks.filter((t) => (attempt.answers[t.id] ?? '').trim());
      plans.push({ kind: 'fill', set, attempt, calls: written.length, paid: written.length });
    }
  }
  const calls = plans.reduce((s, p) => s + p.calls, 0);
  const estimate = plans.reduce((s, p) => s + p.paid * COST[p.kind], 0);
  for (const p of plans) {
    console.log(p.kind === 'testset'
      ? `Plan: test seti · ${CASES.length}${args.cases ? ` / ${SCHRIJF_TEST_SET.length}` : ''} vaka × ${args.repeats} · ${PARALLEL.testset} paralel`
      : `Plan: ${p.set.title} · ${p.attempt.label.tr} · ${p.calls} görev · ${PARALLEL.fill} paralel`);
  }
  console.log(`Toplam ${calls} çağrı · ${MODEL_LABEL} · ≈ $${estimate.toFixed(2)}`);
  if (calls > MAX_CALLS) throw new Error(`en çok ${MAX_CALLS} çağrı`);
  if (!args.yes) {
    console.log('Gönderilmedi: göndermek için --yes ekle.');
    return;
  }

  const startedAt = new Date();
  const outputs = [];
  for (const p of plans) {
    if (p.kind === 'testset') {
      const { reportText } = await load('src/lib/schrijfTestReport.ts');
      const run = { model: MODEL, repeats: args.repeats, host, startedAt: Date.now(), results: [] };
      const jobs = Array.from({ length: args.repeats }, (_, rep) => CASES.map((c) => async () => {
        try {
          const result = await call(base, secrets, 'POST', '/api/score-writing', { taskId: c.taskId, model: MODEL, lang: LANG, text: c.text, test: true });
          run.results.push({ id: c.id, rep, result });
        } catch (e) {
          run.results.push({ id: c.id, rep, error: `${e.code}: ${e.message}` });
          if (FATAL.includes(e.code)) return e.code;
        }
        process.stdout.write('.');
        return null;
      })).flat();
      const { stopped } = await pool(jobs, PARALLEL.testset, (code) => console.log(`\nDurdu: ${code}`));
      run.finishedAt = Date.now();
      run.stopped = stopped || run.results.length < jobs.length;
      process.stdout.write('\n');
      const text = reportText(run, MODEL_LABEL);
      outputs.push({ file: save(`${stamp(startedAt)}-${branch}-testset`, run, text), text });
      if (stopped) break;
    } else {
      const { set, attempt } = p;
      const run = { setKey: set.key, attempt: attempt.id, host, startedAt: Date.now(), tasks: [] };
      let fatalStop = false;
      const jobs = set.tasks.filter((t) => (attempt.answers[t.id] ?? '').trim()).map((t) => async () => {
        try {
          const score = await call(base, secrets, 'POST', '/api/score-writing', { taskId: t.id, model: MODEL, lang: LANG, text: attempt.answers[t.id], test: true });
          run.tasks.push({ taskId: t.id, score });
        } catch (e) {
          run.tasks.push({ taskId: t.id, error: `${e.code}: ${e.message}` });
          if (FATAL.includes(e.code)) return e.code;
        }
        process.stdout.write('.');
        return null;
      });
      const { stopped } = await pool(jobs, PARALLEL.fill, (code) => { fatalStop = true; console.log(`\nDurdu: ${code}`); });
      run.finishedAt = Date.now();
      run.stopped = stopped;
      process.stdout.write('\n');
      const text = fillReport(set, attempt, run, schrijfVaardigheidsTable);
      outputs.push({ file: save(`${stamp(startedAt)}-${branch}-fill-${set.key}-${attempt.id}`, run, text), text });
      if (fatalStop) break;
    }
  }
  for (const o of outputs) {
    console.log(`\n${o.text}\n(${path.relative(ROOT, o.file)})`);
  }
}

main().catch((e) => {
  console.error(`Hata: ${e.message}`);
  process.exit(1);
});
