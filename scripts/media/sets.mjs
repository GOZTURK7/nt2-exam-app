// Shared loader for the B2 spreken simulation sets, used by the media scripts.
// Node strips the TypeScript types when it imports the data files directly.
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ASSET_IMG_DIR = path.join(ROOT, 'src/assets/sim');
export const PIPELINE_DIR = path.join(ROOT, 'content-pipeline');

const dataUrl = (f) => pathToFileURL(path.join(ROOT, 'src/data', f)).href;

const slug = (s) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** All sets in app order: [{ key, label, tasks }]. key is used on the command line. */
export async function loadSets() {
  const sim = await import(dataUrl('b2-spreken-sim.ts'));
  const exam = await import(dataUrl('b2-spreken-exam-tasks.ts'));
  return [
    ...sim.b2SprekenSimSets.map((s) => ({ key: slug(s.label), label: s.label, tasks: s.tasks })),
    ...exam.examYears.map((y) => ({ key: `examen-${y.year}`, label: `Examen ${y.year}`, tasks: y.tasks })),
  ];
}

export async function getSet(key) {
  const sets = await loadSets();
  const set = sets.find((s) => s.key === key);
  if (!set) {
    console.error(`Bilinmeyen set: "${key ?? ''}". Geçerli setler:\n  ${sets.map((s) => s.key).join('\n  ')}`);
    process.exit(1);
  }
  return set;
}

/** Picture code inside a set: task number + letter, e.g. "05b". */
export const pictureCode = (taskIdx, imgIdx) =>
  `${String(taskIdx + 1).padStart(2, '0')}${String.fromCharCode(97 + imgIdx)}`;

/** Target asset file name for a picture (matches src/data/simMedia.ts). */
export const assetName = (taskId, imgIdx) => `${taskId}_${imgIdx + 1}.webp`;

/** Set of generated image files currently in src/assets/sim. */
export function existingAssets() {
  return new Set(existsSync(ASSET_IMG_DIR) ? readdirSync(ASSET_IMG_DIR) : []);
}
