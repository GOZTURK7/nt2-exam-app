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

/** Word tasks (the speaking step of a day's lesson) as a set for the media scripts:
 *  npm run audio:generate kelime-gorevleri. Not in loadSets: they have no scoring and no
 *  server copy. */
export const WORD_TASK_SET = 'kelime-gorevleri';
export async function loadWordTaskSet() {
  const { b2SprekenWordTasks } = await import(dataUrl('b2-spreken-word-tasks.ts'));
  return {
    key: WORD_TASK_SET,
    label: 'Kelime görevleri',
    wordTasks: true,
    tasks: b2SprekenWordTasks.map((t) => ({
      id: t.id, topic: t.topicNl, instructionNl: t.situationNl, targetWords: t.targetWords,
      deel: `Deel ${t.deel}`, imageLabels: t.imageLabels ?? [], imageUrls: [], tableData: t.tableData ?? null,
    })),
  };
}

/** Schrijven sets (src/data/b2-schrijven-sets.ts; the exams and the extra tasks of the task
 *  practice, key 'schrijven-oefentaken') for the picture scripts: only text tasks with a
 *  picture have one. Their picture prompt is written in the data (`imagePrompt`), because a
 *  process diagram does not fit the one-scene style of the spreken pictures. */
export async function loadSchrijvenSets() {
  const { b2SchrijvenTaskSets } = await import(dataUrl('b2-schrijven-sets.ts'));
  return b2SchrijvenTaskSets.map((s) => ({
    key: s.key,
    label: `Schrijven ${s.title}`,
    tasks: s.tasks.map((t) => {
      const img = t.material?.kind === 'image' ? t.material : null;
      return {
        id: t.id, topic: t.title, instructionNl: t.situationNl, deel: `Opdracht ${t.nr}`,
        imageLabels: img ? [img.label] : [], imagePrompt: img?.imagePrompt, imageUrls: [],
        tableData: t.material?.kind === 'table'
          ? [t.material.caption, ...t.material.rows.map((r) => r.map((c) => c.replace(/\n/g, ' / ')).join(': '))].join('\n')
          : null,
      };
    }),
  }));
}

export async function getSet(key) {
  if (key === WORD_TASK_SET) return loadWordTaskSet();
  if (key?.startsWith('schrijven-')) {
    const sw = (await loadSchrijvenSets()).find((s) => s.key === key);
    if (sw) return sw;
  }
  const sets = await loadSets();
  const set = sets.find((s) => s.key === key);
  if (!set) {
    const sw = (await loadSchrijvenSets()).map((s) => s.key);
    console.error(`Bilinmeyen set: "${key ?? ''}". Geçerli setler:\n  ${[...sets.map((s) => s.key), WORD_TASK_SET, ...sw].join('\n  ')}`);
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
