// Generates the spoken audio for one set: the instruction read aloud and the
// other person's opening line (from src/data/b2-spreken-interlocutor.ts).
// Usage: npm run audio:generate <set-key> [--force]
// Output: src/assets/audio/{taskId}_instr.mp3 and {taskId}_prompt.mp3
//
// Only changed texts are regenerated (content-pipeline/audio/manifest.json keeps a hash per file).
// Provider: edge-tts (free, same nl-NL neural voices as Azure). To switch provider later
// (Azure Speech, ElevenLabs…), replace synthesize() and VOICES; nothing else changes.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getSet, ROOT, PIPELINE_DIR } from './sets.mjs';

const PROVIDER = 'edge-tts';
const VOICES = {
  narrator: 'nl-NL-ColetteNeural', // reads the instruction, like the exam's voice-over
  f: 'nl-NL-FennaNeural',
  m: 'nl-NL-MaartenNeural',
};
// Used when a voice keeps failing on one text (edge-tts quirk, e.g. Maarten on
// "Wat vindt u daar eigenlijk van?"). Same gender; Flemish only for the male voice.
const FALLBACK = {
  'nl-NL-ColetteNeural': 'nl-NL-FennaNeural',
  'nl-NL-FennaNeural': 'nl-NL-ColetteNeural',
  'nl-NL-MaartenNeural': 'nl-BE-ArnaudNeural',
};
const PYTHON = process.env.PYTHON ?? (process.platform === 'win32' ? 'py' : 'python3');

// edge-tts sometimes drops a connection (close code 1006); a retry fixes it.
function synthesize(text, voice, outFile) {
  const args = [...(PYTHON === 'py' ? ['-3'] : []), '-m', 'edge_tts', '--voice', voice, '--text', text, '--write-media', outFile];
  let last = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = spawnSync(PYTHON, args, { encoding: 'utf8' });
    if (r.status === 0 && existsSync(outFile) && statSync(outFile).size > 0) return;
    last = (r.stderr || r.error?.message || '').trim().split('\n').pop();
    if (existsSync(outFile)) rmSync(outFile);
    if (attempt < 3) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, attempt * 2000);
  }
  throw new Error(`edge-tts 3 denemede başarısız (${voice}): ${last}\nKurulum: ${PYTHON} -m pip install --user edge-tts`);
}

/** Tries the voice, then its fallback. Returns the voice actually used. */
function synthesizeWithFallback(text, voice, outFile) {
  try {
    synthesize(text, voice, outFile);
    return voice;
  } catch (e) {
    if (!FALLBACK[voice]) throw e;
    synthesize(text, FALLBACK[voice], outFile);
    return FALLBACK[voice];
  }
}

// The exam reads the instruction as prose: drop list dashes, keep sentences.
const speakable = (s) => s.replace(/^\s*-\s+/gm, '').replace(/\n{2,}/g, '\n').trim();

const key = process.argv[2];
const force = process.argv.includes('--force');
if (!key) {
  console.error('Kullanım: npm run audio:generate <set> [--force]');
  process.exit(1);
}
const set = await getSet(key);
const { interlocutorLines } = await import(pathToFileURL(path.join(ROOT, 'src/data/b2-spreken-interlocutor.ts')).href);

const outDir = path.join(ROOT, 'src/assets/audio');
const manifestPath = path.join(PIPELINE_DIR, 'audio', 'manifest.json');
mkdirSync(outDir, { recursive: true });
mkdirSync(path.dirname(manifestPath), { recursive: true });
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};

const jobs = [];
for (const t of set.tasks) {
  jobs.push({ file: `${t.id}_instr.mp3`, text: speakable(t.instructionNl), voice: VOICES.narrator });
  const line = interlocutorLines[t.id];
  if (line) jobs.push({ file: `${t.id}_prompt.mp3`, text: line.text, voice: VOICES[line.voice] });
}

let made = 0, skipped = 0;
const fallbacks = [];
for (const job of jobs) {
  const hash = createHash('sha1').update(`${PROVIDER}|${job.voice}|${job.text}`).digest('hex').slice(0, 12);
  const out = path.join(outDir, job.file);
  if (!force && manifest[job.file] === hash && existsSync(out)) {
    skipped++;
    continue;
  }
  process.stdout.write(`… ${job.file}`);
  const used = synthesizeWithFallback(job.text, job.voice, out);
  manifest[job.file] = hash; // hash of the request, so a fallback file is not retried every run
  if (used !== job.voice) fallbacks.push(`${job.file} (${used})`);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n'); // keep progress if a later file fails
  made++;
  process.stdout.write(`\r✓ ${job.file}\n`);
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

// Word tasks have no other person's line.
const missingLines = set.wordTasks ? [] : set.tasks.filter((t) => t.deel !== 'Deel 3' && !interlocutorLines[t.id]);
console.log(`\n${made} ses üretildi, ${skipped} değişmediği için atlandı.`);
if (fallbacks.length) console.log(`Yedek sesle üretilenler: ${fallbacks.join(', ')}`);
if (missingLines.length) console.log(`Repliği olmayan görevler: ${missingLines.map((t) => t.id).join(', ')}`);
