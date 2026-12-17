// Converts generated pictures from the inbox into app assets.
// Usage: npm run images:import <set-key>
// Reads content-pipeline/inbox/<set-key>/<code>.(png|jpg|jpeg|webp),
// writes src/assets/sim/<taskId>_<n>.webp (max 1200px wide, ~100 KB).
import { readFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { PIPELINE_DIR, ASSET_IMG_DIR } from './sets.mjs';

const key = process.argv[2];
if (!key) {
  console.error('Kullanım: npm run images:import <set>');
  process.exit(1);
}
const codesPath = path.join(PIPELINE_DIR, 'images', `${key}.codes.json`);
if (!existsSync(codesPath)) {
  console.error(`Önce prompt listesini üret: npm run images:prompts ${key}`);
  process.exit(1);
}
const codes = JSON.parse(readFileSync(codesPath, 'utf8'));
const inbox = path.join(PIPELINE_DIR, 'inbox', key);
const files = existsSync(inbox) ? readdirSync(inbox) : [];

mkdirSync(ASSET_IMG_DIR, { recursive: true });
const done = new Set();
const unknown = [];
for (const f of files) {
  const m = f.match(/^(\d{2}[a-z])\.(png|jpe?g|webp)$/i);
  const entry = m && codes[m[1].toLowerCase()];
  if (!entry) {
    unknown.push(f);
    continue;
  }
  const out = path.join(ASSET_IMG_DIR, entry.file);
  const info = await sharp(path.join(inbox, f))
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(out);
  done.add(m[1].toLowerCase());
  console.log(`✓ ${f.padEnd(10)} → ${entry.file} (${Math.round(info.size / 1024)} KB)`);
}

const missing = Object.keys(codes).filter((c) => !done.has(c));
console.log(`\n${done.size}/${Object.keys(codes).length} resim içe aktarıldı.`);
if (missing.length) console.log(`Eksik kodlar: ${missing.join(', ')}`);
if (unknown.length) console.log(`Tanınmayan dosyalar (adı <kod>.png olmalı): ${unknown.join(', ')}`);
