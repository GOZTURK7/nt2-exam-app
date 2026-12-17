import type { ExamSimTask } from '../types';

// Generated media is picked up by file name, so data files never need editing.
// Images: src/assets/sim/{taskId}_{n}.webp  (n = 1-based picture number)
// Add them with `npm run images:import <set>`; check coverage with `npm run content:check`.
const imageFiles = import.meta.glob('../assets/sim/*.{webp,png,jpg}', {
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

/** Returns the task with generated images replacing placeholders / older images. */
export function withMedia(task: ExamSimTask): ExamSimTask {
  const imgs = imagesByTask[task.id];
  if (!imgs) return task;
  const imageUrls = [...task.imageUrls];
  imgs.forEach((url, i) => {
    imageUrls[i] = url;
  });
  return { ...task, imageUrls };
}
