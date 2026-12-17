// Shows how complete each B2 spreken set is (pictures now; audio will be added here too).
// Usage: npm run content:check
import { loadSets, existingAssets, assetName } from './media/sets.mjs';

const assets = existingAssets();
const sets = await loadSets();

const row = (cols) => cols.map((c, i) => String(c).padEnd([18, 7, 9, 8, 10, 8][i])).join('');
console.log(row(['Set', 'Görev', 'Resim', 'Yeni', 'Eski SVG', 'Eksik']));
let total = { need: 0, gen: 0, svg: 0, missing: 0 };
for (const s of sets) {
  let need = 0, gen = 0, svg = 0, missing = 0;
  for (const t of s.tasks) {
    t.imageLabels.forEach((_, i) => {
      need++;
      const url = t.imageUrls[i];
      if (assets.has(assetName(t.id, i))) gen++;
      else if (url && !url.includes('picsum.photos')) svg++;
      else missing++;
    });
  }
  console.log(row([s.key, s.tasks.length, need, gen, svg, missing]));
  total.need += need; total.gen += gen; total.svg += svg; total.missing += missing;
}
console.log(row(['TOPLAM', '', total.need, total.gen, total.svg, total.missing]));
console.log('\nYeni = üretilmiş resim (src/assets/sim) · Eski SVG = geçici çizim · Eksik = resim yok/stok foto');
