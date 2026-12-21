// Shared loader for the B2 spreken simulation sets, used by the media scripts.
// Node strips the TypeScript types when it imports the data files directly.
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ASSET_IMG_DIR = path.join(ROOT, 'src/assets/sim');
export const PIPELINE_DIR = path.join(ROOT, 'content-pipeline');

const dataUrl = (f) => pathToFileURL(path.join(ROOT, 'src/data', f)).href;

/** All sets in app order: [{ key, label, tasks }]. key is used on the command line.
 *  Comes from src/data/b2-spreken-sets.ts: the exams the app shows, then the training sets
 *  (their tasks are in the practice per Deel). */
export async function loadSets() {
  const { b2SprekenSets, b2SprekenTrainingSets } = await import(dataUrl('b2-spreken-sets.ts'));
  return [...b2SprekenSets, ...b2SprekenTrainingSets].map((s) => ({ key: s.key, label: s.title, tasks: s.tasks }));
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

// Labels that describe written content (boards, notices, times, quotes).
export const TEXT_HINT = /bord|aankondiging|poster|folder|affiche|rooster|schema|menu|bericht|briefje|formulier|prijs|€|"|“|„|\d/i;

export const stripPrefix = (label) => label.replace(/^(?:Plaatje|Stap)\s*\d+\s*(\([^)]*\))?\s*:\s*/i, '');
