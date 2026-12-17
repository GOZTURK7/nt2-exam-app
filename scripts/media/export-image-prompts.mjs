// Writes a ready-to-use ChatGPT prompt list for every picture in one set.
// Usage: npm run images:prompts <set-key>     (no key → lists the sets)
// Output: content-pipeline/images/<set-key>.md and <set-key>.codes.json
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { getSet, loadSets, pictureCode, assetName, PIPELINE_DIR } from './sets.mjs';

const key = process.argv[2];
if (!key) {
  const sets = await loadSets();
  console.log('Kullanım: npm run images:prompts <set>\nSetler:');
  for (const s of sets) {
    const n = s.tasks.reduce((a, t) => a + t.imageLabels.length, 0);
    console.log(`  ${s.key.padEnd(18)} ${n} resim`);
  }
  process.exit(0);
}
const set = await getSet(key);

// One style for every picture, so all sets look alike.
export const STYLE =
  'Simple, clear illustration like the pictures in a Dutch language exam: flat colours, ' +
  'clean dark outlines, plain light background, friendly everyday adults, no clutter. ' +
  'Landscape format (3:2). One single scene, no panels, no frame, no watermark. ' +
  'No real logos, emblems or brand marks: if an organisation appears, use a simple generic icon (such as a heart).';

const NO_TEXT = 'Do not put any text, letters or numbers in the image.';
const WITH_TEXT =
  'The description mentions written information (a sign, board, schedule, note…): show it legibly, ' +
  'in Dutch, spelled exactly as in the description, and add no other text.';

// Labels that describe written content (boards, notices, times, quotes).
const TEXT_HINT = /bord|aankondiging|poster|folder|affiche|rooster|schema|menu|bericht|briefje|formulier|prijs|€|"|“|„|\d/i;

const stripPrefix = (label) => label.replace(/^(?:Plaatje|Stap)\s*\d+\s*(\([^)]*\))?\s*:\s*/i, '');
const situation = (instr) => instr.split('\n')[0].split(/(?<=\.)\s+/).slice(0, 2).join(' ');

const codes = {};
let md = `# Resim listesi — ${set.label}\n\n`;
md += `> Bu dosya otomatik üretildi: \`npm run images:prompts ${set.key}\`. Elle düzenleme, yeniden üret.\n\n`;
md += `## Nasıl çalışılır\n\n`;
md += `1. **Her görev için ChatGPT'de yeni bir sohbet aç.** Aynı görevin resimleri (a, b, c) aynı sohbette sırayla üretilsin ki karakterler ve ortam tutarlı kalsın. Bir görevi yeniden ürettirirken de yeni sohbet aç: eski resimler yenilerini kendine benzetir.\n`;
md += `2. Prompt'u kopyala, yapıştır, resmi indir.\n`;
md += `3. Dosyayı **koduyla** kaydet: \`content-pipeline/inbox/${set.key}/<kod>.png\` (örnek: \`05b.png\`). png, jpg veya webp olabilir.\n`;
md += `4. Hepsi bitince Claude'a söyle ya da kendin çalıştır: \`npm run images:import ${set.key}\`\n\n`;
md += `⚠ işaretli resimlerde yazı var (tahta, afiş, saat…). Yazı bozuk çıkarsa not al; bu resimler için yazıyı uygulamada resmin üstüne koyabiliriz.\n\n`;

let count = 0;
set.tasks.forEach((t, ti) => {
  if (!t.imageLabels.length) return;
  md += `---\n\n## Görev ${String(ti + 1).padStart(2, '0')} — ${t.topic} (${t.deel})\n\n`;
  md += `_${situation(t.instructionNl)}_\n\n`;
  t.imageLabels.forEach((label, ii) => {
    const code = pictureCode(ti, ii);
    const hasText = TEXT_HINT.test(stripPrefix(label));
    codes[code] = { taskId: t.id, file: assetName(t.id, ii) };
    // In a picture story the situation is usually a conversation *about* the pictures. ChatGPT drew
    // that conversation instead of the story (Oefenexamen 1 #7), even when told not to, so series
    // get no situation at all: only their own moment.
    const n = t.imageLabels.length;
    const parts = [
      STYLE,
      n > 1
        ? `Picture ${ii + 1} of ${n} in a short picture story (Dutch exam task "${t.topic}"). Show only this moment:`
        : `Situation (Dutch exam task "${t.topic}"): ${situation(t.instructionNl)}`,
      `Picture: ${stripPrefix(label)}`,
      hasText ? WITH_TEXT : NO_TEXT,
    ];
    if (ii > 0) parts.push('Same characters, setting and style as the previous picture in this chat; only the moment changes.');
    md += `### ${hasText ? '⚠ ' : ''}\`${code}\` — ${label}\n\n`;
    md += '```text\n' + parts.join('\n') + '\n```\n\n';
    count++;
  });
});

mkdirSync(path.join(PIPELINE_DIR, 'images'), { recursive: true });
mkdirSync(path.join(PIPELINE_DIR, 'inbox', set.key), { recursive: true });
const mdPath = path.join(PIPELINE_DIR, 'images', `${set.key}.md`);
writeFileSync(mdPath, md);
writeFileSync(path.join(PIPELINE_DIR, 'images', `${set.key}.codes.json`), JSON.stringify(codes, null, 2) + '\n');
console.log(`${count} resim prompt'u yazıldı → ${path.relative(process.cwd(), mdPath)}`);
