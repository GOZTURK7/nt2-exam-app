// Shows how complete each B2 spreken set is: pictures, the other person's lines, audio,
// and the per-task scoring info (src/data/b2-spreken-scoring.ts).
// Usage: npm run content:check
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadSets, loadWordTaskSet, existingAssets, assetName, ROOT } from './media/sets.mjs';

const images = existingAssets();
const audioDir = path.join(ROOT, 'src/assets/audio');
const audio = new Set(existsSync(audioDir) ? readdirSync(audioDir) : []);
const { interlocutorLines } = await import(pathToFileURL(path.join(ROOT, 'src/data/b2-spreken-interlocutor.ts')).href);
const { taskScoring } = await import(pathToFileURL(path.join(ROOT, 'src/data/b2-spreken-scoring.ts')).href);
const sets = await loadSets();

const W = [18, 6, 7, 6, 5, 7, 10, 8, 10, 10, 8];
const row = (cols) => cols.map((c, i) => String(c).padEnd(W[i])).join('');
console.log(row(['Set', 'Görev', 'Resim', 'Yeni', 'SVG', 'Eksik', 'Replik', 'Taslak', 'Ses', 'Puanlama', 'Taslak']));
const T = { tasks: 0, need: 0, gen: 0, svg: 0, missing: 0, lines: 0, needLines: 0, draft: 0, audio: 0, needAudio: 0, scoring: 0, scoringDraft: 0 };
for (const s of sets) {
  const c = { need: 0, gen: 0, svg: 0, missing: 0, lines: 0, needLines: 0, draft: 0, audio: 0, needAudio: 0, scoring: 0, scoringDraft: 0 };
  for (const t of s.tasks) {
    t.imageLabels.forEach((_, i) => {
      c.need++;
      const url = t.imageUrls[i];
      if (images.has(assetName(t.id, i))) c.gen++;
      else if (url && !url.includes('picsum.photos')) c.svg++;
      else c.missing++;
    });
    const line = interlocutorLines[t.id];
    if (t.deel !== 'Deel 3') {
      c.needLines++;
      if (line) c.lines++;
    }
    if (line?.status === 'draft') c.draft++;
    // audio: instruction for every task + the line where there is one
    c.needAudio += 1 + (line ? 1 : 0);
    c.audio += (audio.has(`${t.id}_instr.mp3`) ? 1 : 0) + (line && audio.has(`${t.id}_prompt.mp3`) ? 1 : 0);
    const sc = taskScoring[t.id];
    if (sc) c.scoring++;
    if (sc?.status === 'draft') c.scoringDraft++;
  }
  console.log(row([s.key, s.tasks.length, c.need, c.gen, c.svg, c.missing, `${c.lines}/${c.needLines}`, c.draft, `${c.audio}/${c.needAudio}`, `${c.scoring}/${s.tasks.length}`, c.scoringDraft]));
  T.tasks += s.tasks.length;
  for (const k of Object.keys(c)) T[k] += c[k];
}
console.log(row(['TOPLAM', T.tasks, T.need, T.gen, T.svg, T.missing, `${T.lines}/${T.needLines}`, T.draft, `${T.audio}/${T.needAudio}`, `${T.scoring}/${T.tasks}`, T.scoringDraft]));
console.log(
  '\nResim: Yeni = üretilmiş (src/assets/sim) · SVG = geçici çizim · Eksik = yok/stok foto' +
    '\nReplik = karşı tarafın cümlesi (Deel 3 hariç) · Taslak = henüz onaylanmamış · Ses = üretilmiş/gereken mp3' +
    '\nPuanlama = görev bilgisi (src/data/b2-spreken-scoring.ts) · Taslak = henüz onaylanmamış' +
    '\n(Ses sütunu, repliği henüz yazılmamış görevlerde sadece görev metnini sayar.)',
);

// Word tasks (speaking step of a day's lesson): how many of the program's words they cover.
{
  const wt = await loadWordTaskSet();
  const { b2SprekenWords } = await import(pathToFileURL(path.join(ROOT, 'src/data/extracted-b2-spreken.ts')).href);
  const known = new Set(b2SprekenWords.map((w) => w.id));
  const covered = new Set(wt.tasks.flatMap((t) => t.targetWords));
  const unknown = [...covered].filter((id) => !known.has(id));
  const withAudio = wt.tasks.filter((t) => audio.has(`${t.id}_instr.mp3`)).length;
  const pics = wt.tasks.flatMap((t) => t.imageLabels.map((_, i) => assetName(t.id, i)));
  const picsDone = pics.filter((f) => images.has(f)).length;
  const tables = wt.tasks.filter((t) => t.tableData).length;
  const noVisual = wt.tasks.filter((t) => !t.imageLabels.length && !t.tableData).map((t) => t.id);
  const firstGap = b2SprekenWords.findIndex((w) => !covered.has(w.id));
  console.log(
    `\nKelime görevleri: ${wt.tasks.length} görev · kelimelerin ${[...covered].filter((id) => known.has(id)).length}/${known.size}'i kapsanıyor` +
      ` · resim ${picsDone}/${pics.length} · tablo ${tables}` +
      ` · ses ${withAudio}/${wt.tasks.length}` +
      (firstGap >= 0 ? ` · görevi olmayan ilk kelime: ${b2SprekenWords[firstGap].id} (${b2SprekenWords[firstGap].nl})` : ''),
  );
  if (unknown.length) console.log(`⚠ Kelime listesinde olmayan kimlikler: ${unknown.join(', ')}`);
  if (noVisual.length) console.log(`⚠ Resmi ya da tablosu olmayan görevler: ${noVisual.join(', ')}`);
}

// The scoring functions read their own copy of the task data (api/_lib/tasks.ts for speaking,
// api/_lib/schrijfTasks.ts for writing).
const { buildScoreData, buildSchrijfScoreData } = await import('./export-score-data.mjs');
const readServer = (rel) => {
  const f = path.join(ROOT, rel);
  return existsSync(f) ? readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : '';
};
console.log('');
for (const [rel, build] of [['api/_lib/tasks.ts', buildScoreData], ['api/_lib/schrijfTasks.ts', buildSchrijfScoreData]]) {
  console.log(
    readServer(rel) === (await build()).text
      ? `Sunucu görev verisi (${rel}): güncel`
      : `⚠ Sunucu görev verisi (${rel}) güncel değil → npm run score:data`,
  );
}
