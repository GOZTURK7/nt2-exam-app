// Checks one Lezen set (npm run lezen:check -- <year>): 36 questions in order, options, answers,
// evidence (alinea numbers, kopjes), quoted options verbatim in the text, key spread, and whether the
// right option is often the longest (a cue). With the booklet counts (content-pipeline/sources/
// lezen-opgaven/parse.json, not in git) it also compares words and options per text with the booklet.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const year = process.argv[2] ?? '2025';
const repo = fileURLToPath(new URL('..', import.meta.url));
const { b2LezenSets } = await import(pathToFileURL(`${repo}src/data/b2-lezen-sets.ts`).href);
const set = b2LezenSets.find((s) => s.basedOnYear === Number(year));
let parse = null;
try { parse = JSON.parse(readFileSync(`${repo}content-pipeline/sources/lezen-opgaven/parse.json`, 'utf8'))[year]; }
catch { console.log('(no booklet counts: words and options per text are not compared)'); }
const problems = [];
const warn = (m) => problems.push(m);
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const blockText = (b) => b.kind === 'list' ? b.items.join(' ') : b.kind === 'figure' ? Object.values(b.labels).join(' ') + ' ' + b.title : b.text;
if (!set) { console.log(`no set based on ${year}`); process.exit(1); }
if (parse && set.texts.length !== parse.length) warn(`texts ${set.texts.length} vs booklet ${parse.length}`);
const ids = new Set();
let nr = 0;
const letters = 'ABCD';
const key = [];
let longestRight = 0, qCount = 0;
set.texts.forEach((t, i) => {
  const b = parse?.[i] ?? { words: NaN, questions: t.questions.map((q) => ({ opts: q.options.length })) };
  const full = [t.intro, t.title, ...t.blocks.map(blockText)].join(' ');
  const body = t.blocks.map(blockText).join(' ');
  const w = words(body);
  const diff = ((w - b.words) / b.words) * 100;
  console.log(`${t.id}  ${t.kind}/${t.domain}${t.zoektekst ? ' zoek' : ''}  words ${w} (booklet ${b.words}, ${diff >= 0 ? '+' : ''}${diff.toFixed(0)}%)  questions ${t.questions.length} (booklet ${b.questions.length})`);
  if (parse && Math.abs(diff) > 15) warn(`${t.id}: words ${w} vs ${b.words} (${diff.toFixed(0)}%)`);
  if (t.questions.length !== b.questions.length) warn(`${t.id}: question count`);
  const paraNrs = new Set(t.blocks.filter((x) => x.kind === 'p' && x.nr).map((x) => x.nr));
  const heads = new Set(t.blocks.filter((x) => x.kind === 'h').map((x) => x.text));
  for (const id of [t.id]) { if (ids.has(id)) warn(`dup id ${id}`); ids.add(id); }
  t.questions.forEach((q, j) => {
    nr++; qCount++;
    if (ids.has(q.id)) warn(`dup id ${q.id}`); ids.add(q.id);
    if (q.nr !== nr) warn(`${q.id}: nr ${q.nr}, expected ${nr}`);
    const bo = b.questions[j]?.opts;
    if (q.options.length !== bo) warn(`Q${q.nr}: ${q.options.length} options, booklet ${bo}`);
    if (!(q.answer >= 0 && q.answer < q.options.length)) warn(`Q${q.nr}: answer out of range`);
    if (new Set(q.options).size !== q.options.length) warn(`Q${q.nr}: duplicate options`);
    key.push(letters[q.answer]);
    const lens = q.options.map((o) => o.length);
    if (lens[q.answer] === Math.max(...lens) && lens.filter((l) => l === lens[q.answer]).length === 1) longestRight++;
    if (!q.explanation?.tr || !q.explanation?.en) warn(`Q${q.nr}: explanation missing`);
    if (!q.evidence) warn(`Q${q.nr}: evidence missing`);
    // alinea references must exist in numbered texts
    for (const m of q.evidence.matchAll(/alinea (\d+)/g)) if (paraNrs.size && !paraNrs.has(Number(m[1]))) warn(`Q${q.nr}: alinea ${m[1]} not in text`);
    for (const s of [q.stem, ...q.options]) for (const m of s.matchAll(/alinea (\d+)/g)) if (paraNrs.size && !paraNrs.has(Number(m[1]))) warn(`Q${q.nr}: stem/option alinea ${m[1]} not in text`);
    // quoted kopjes in evidence/options must be headings
    for (const s of [q.evidence, ...q.options]) for (const m of s.matchAll(/(?:onder|kopje) ‘([^’]+)’/g)) if (!heads.has(m[1])) warn(`Q${q.nr}: kopje ‘${m[1]}’ not a heading`);
    // quoted options (citaten) must appear verbatim in the text
    for (const o of q.options) {
      const m = o.match(/^‘(.+)’$/s);
      if (m) {
        const inner = m[1].replace(/\s*\(alinea[^)]*\)$/, '').replace(/^‘|’$/g, '');
        const probe = inner.replace(/[‘’]/g, '').replace(/[.,!?]$/, '').slice(0, 60);
        if (!full.replace(/[‘’]/g, '').includes(probe)) warn(`Q${q.nr}: quoted option not in text: ${inner.slice(0, 60)}`);
      }
    }
  });
});
const dist = Object.fromEntries([...letters].map((l) => [l, key.filter((k) => k === l).length]));
console.log(`\nquestions ${qCount}, key ${key.join('')}`);
console.log('key spread', JSON.stringify(dist));
console.log(`correct option is the single longest in ${longestRight}/${qCount}`);
let run = 1, maxRun = 1; for (let i = 1; i < key.length; i++) { run = key[i] === key[i - 1] ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
console.log('longest run of the same letter', maxRun);
console.log(problems.length ? `\nProblems:\n- ${problems.join('\n- ')}` : '\nProblems: none');
