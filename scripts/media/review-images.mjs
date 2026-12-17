// Contact sheets for checking a set's pictures before it goes live.
// Usage: npm run images:review <set-key>
// Output: content-pipeline/review/<set-key>-<n>.png: one row per task, its pictures in order,
// each tile tagged with its code. Uses the inbox file if there is one, else the imported webp.
// Prints every label, so each picture can be held against what it should show.
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { getSet, pictureCode, assetName, ASSET_IMG_DIR, PIPELINE_DIR, TEXT_HINT, stripPrefix } from './sets.mjs';

const key = process.argv[2];
if (!key) {
  console.log('Kullanım: npm run images:review <set>');
  process.exit(0);
}
const set = await getSet(key);
const inbox = path.join(PIPELINE_DIR, 'inbox', set.key);
const outDir = path.join(PIPELINE_DIR, 'review');
mkdirSync(outDir, { recursive: true });
for (const f of readdirSync(outDir)) if (f.startsWith(`${set.key}-`)) rmSync(path.join(outDir, f));

const W = 480, H = 320, GAP = 6, COLS = 3, ROWS_PER_SHEET = 4;
const esc = (s) => s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);

function source(code, taskId, ii) {
  if (existsSync(inbox)) {
    const f = readdirSync(inbox).find((n) => n.toLowerCase().startsWith(code + '.'));
    if (f) return path.join(inbox, f);
  }
  const asset = path.join(ASSET_IMG_DIR, assetName(taskId, ii));
  return existsSync(asset) ? asset : null;
}

async function tile(file, code) {
  const tag = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
      `<rect width="62" height="30" fill="#000"/><text x="7" y="22" font-size="20" font-family="Arial" fill="#ff0">${code}</text>` +
      (file ? '' : `<text x="${W / 2}" y="${H / 2}" font-size="28" font-family="Arial" fill="#900" text-anchor="middle">eksik</text>`) +
      `</svg>`,
  );
  const base = file
    ? sharp(file).resize(W, H, { fit: 'contain', background: '#fff' })
    : sharp({ create: { width: W, height: H, channels: 3, background: '#ddd' } });
  return base.composite([{ input: tag }]).png().toBuffer();
}

// One row per task with pictures; tasks with more than three pictures wrap.
const rows = [];
set.tasks.forEach((t, ti) => {
  if (!t.imageLabels.length) return;
  console.log(`\nGörev ${String(ti + 1).padStart(2, '0')} — ${t.topic}${t.imageLabels.length > 1 ? ' (seri)' : ''}`);
  const items = t.imageLabels.map((label, ii) => {
    const code = pictureCode(ti, ii);
    const warn = TEXT_HINT.test(stripPrefix(label)) ? '⚠ ' : '  ';
    console.log(`  ${warn}${code}  ${label}`);
    return { code, file: source(code, t.id, ii) };
  });
  for (let i = 0; i < items.length; i += COLS) rows.push(items.slice(i, i + COLS));
});

const sheets = [];
for (let s = 0; s < rows.length; s += ROWS_PER_SHEET) {
  const chunk = rows.slice(s, s + ROWS_PER_SHEET);
  const tiles = [];
  for (const [r, row] of chunk.entries())
    for (const [c, it] of row.entries())
      tiles.push({ input: await tile(it.file, it.code), left: c * (W + GAP), top: r * (H + GAP) });
  const out = path.join(outDir, `${set.key}-${sheets.length + 1}.png`);
  await sharp({ create: { width: COLS * (W + GAP), height: chunk.length * (H + GAP), channels: 3, background: '#888' } })
    .composite(tiles)
    .png()
    .toFile(out);
  sheets.push(path.relative(process.cwd(), out));
}

console.log(`\nIzgaralar:\n  ${sheets.join('\n  ')}`);
console.log(`
Kontrol listesi (her resim için):
  1. Kendi etiketindeki anı mı gösteriyor? Seride sıra doğru mu, sonuç erken görünüyor mu?
  2. ⚠ resimlerde yazı ve rakamlar etiketle birebir aynı mı?
  3. Gerçek logo, marka ya da amblem var mı (yelek, kart, ekran, tabela, araç)?
  4. Seride karakterler ve ortam tutarlı mı?
  Sorunlu resim: küçükse üstüne çizerek düzelt, değilse yeni ChatGPT sohbetinde yeniden ürettir.`);
