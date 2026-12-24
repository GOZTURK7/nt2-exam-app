import type { ExamSimTask, SchrijfTask, WordTask } from '../types';
import { interlocutorLines } from './b2-spreken-interlocutor';

// Generated media is picked up by file name, so data files never need editing.
// Images: src/assets/sim/{taskId}_{n}.webp   (n = 1-based picture number) → npm run images:import <set>
// Audio:  src/assets/audio/{taskId}_instr.mp3 / {taskId}_prompt.mp3        → npm run audio:generate <set>
// Coverage per set: npm run content:check
const imageFiles = import.meta.glob('../assets/sim/*.{webp,png,jpg}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const audioFiles = import.meta.glob('../assets/audio/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const imagesByTask: Record<string, string[]> = {};
for (const [path, url] of Object.entries(imageFiles)) {
  const m = path.match(/\/([^/]+)_(\d+)\.\w+$/);
  if (!m) continue;
  const [, taskId, n] = m;
  (imagesByTask[taskId] ??= [])[Number(n) - 1] = url;
}

const audioByName: Record<string, string> = {};
for (const [path, url] of Object.entries(audioFiles)) {
  audioByName[path.slice(path.lastIndexOf('/') + 1)] = url;
}

/** A word task with its pictures (npm run images:import kelime-gorevleri) and its instruction
 *  read aloud (npm run audio:generate kelime-gorevleri). A picture not made yet stays undefined. */
export function withWordTaskMedia(task: WordTask): WordTask {
  const n = task.imageLabels?.length ?? 0;
  const imageUrls = Array.from({ length: n }, (_, i) => imagesByTask[task.id]?.[i]);
  return { ...task, imageUrls, audioInstrUrl: audioByName[`${task.id}_instr.mp3`] };
}

/** Returns the task with its generated images, audio and the other person's line. */
export function withMedia(task: ExamSimTask): ExamSimTask {
  const imageUrls = [...task.imageUrls];
  imagesByTask[task.id]?.forEach((url, i) => {
    imageUrls[i] = url;
  });
  return {
    ...task,
    imageUrls,
    promptNl: interlocutorLines[task.id]?.text,
    audioInstrUrl: audioByName[`${task.id}_instr.mp3`],
    audioPromptUrl: audioByName[`${task.id}_prompt.mp3`],
  };
}

/** A writing task with its picture (npm run images:import schrijven-examen-2025). A picture not
 *  made yet stays undefined: the screen then shows what it will show. */
export function withSchrijfMedia(task: SchrijfTask): SchrijfTask {
  if (task.material?.kind !== 'image') return task;
  return { ...task, material: { ...task.material, imageUrl: imagesByTask[task.id]?.[0] } };
}
