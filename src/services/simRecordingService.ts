import type { SimRecording } from '../types';

// Simulation recordings, kept per set + task so they can be evaluated later (FAZ 0c).
// Separate database from the day-plan recordings in audioService.ts.
const DB_NAME = 'nt2-sim';
const STORE = 'recordings';
const BY_TASK = 'byTask';
const DB_VERSION = 1;

/** Older recordings of a task beyond this many are deleted. */
export const KEEP_PER_TASK = 3;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const store = req.result.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex(BY_TASK, ['setKey', 'taskId']);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
  }
  return dbPromise;
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const newestFirst = (a: SimRecording, b: SimRecording) => b.createdAt - a.createdAt;

/** Ask the browser not to clear our storage when space runs low (best effort). */
function requestPersistence() {
  navigator.storage?.persist?.().catch(() => undefined);
}

/** Saves a recording and deletes the task's older ones beyond KEEP_PER_TASK. */
export async function saveSimRecording(
  setKey: string,
  taskId: string,
  blob: Blob,
  durationMs: number,
): Promise<SimRecording> {
  const createdAt = Date.now();
  const rec: SimRecording = {
    id: `${setKey}/${taskId}/${createdAt}`,
    setKey,
    taskId,
    createdAt,
    durationMs,
    mimeType: blob.type,
    blob,
  };
  const db = await openDB();
  const tx = db.transaction(STORE, 'readwrite');
  const store = tx.objectStore(STORE);
  store.put(rec);
  // Prune inside the success callback, not after an await: older Safari closes the
  // transaction between microtasks.
  const sameTask = store.index(BY_TASK).getAll([setKey, taskId]) as IDBRequest<SimRecording[]>;
  sameTask.onsuccess = () => {
    sameTask.result
      .sort(newestFirst)
      .slice(KEEP_PER_TASK)
      .forEach((old) => store.delete(old.id));
  };
  await done(tx);
  requestPersistence();
  return rec;
}

/** All saved recordings of a set, newest first. */
export async function listSimRecordings(setKey: string): Promise<SimRecording[]> {
  const db = await openDB();
  const range = IDBKeyRange.bound([setKey, ''], [setKey, '￿']);
  const all = await request(
    db.transaction(STORE, 'readonly').objectStore(STORE).index(BY_TASK).getAll(range) as IDBRequest<SimRecording[]>,
  );
  return all.sort(newestFirst);
}

/** The newest recording of each task in a set (what a set evaluation will use). */
export async function latestSimRecordings(setKey: string): Promise<Record<string, SimRecording>> {
  const latest: Record<string, SimRecording> = {};
  for (const rec of await listSimRecordings(setKey)) {
    if (!latest[rec.taskId]) latest[rec.taskId] = rec;
  }
  return latest;
}
