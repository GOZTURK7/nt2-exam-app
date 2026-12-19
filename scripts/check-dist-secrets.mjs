// Fails the build if a secret ended up in the browser bundle (dist/).
//
// Always looks for the Anthropic key prefix. Where the build runs with the secrets set
// (Vercel), it also looks for their exact values. It never prints a secret: only the
// variable's name and the file it was found in. See CLAUDE.md, decision 2026-12-19.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';

const patterns = [{ name: 'Anthropic key prefix (sk-ant-)', find: 'sk-ant-' }];
for (const name of ['ANTHROPIC_API_KEY', 'AZURE_SPEECH_KEY']) {
  const value = process.env[name]?.trim();
  if (value && value.length >= 16) patterns.push({ name, find: value });
}
for (const entry of (process.env.EVAL_ACCESS_CODES ?? '').split(',')) {
  const sep = entry.indexOf(':');
  const code = entry.slice(sep + 1).trim();
  if (sep > 0 && code.length >= 16) patterns.push({ name: `EVAL_ACCESS_CODES (${entry.slice(0, sep).trim()})`, find: code });
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

const files = walk(DIST);
let hits = 0;
for (const file of files) {
  const text = readFileSync(file).toString('latin1');
  for (const p of patterns) {
    if (text.includes(p.find)) {
      console.error(`✗ ${p.name} found in ${file}`);
      hits++;
    }
  }
}

if (hits > 0) {
  console.error('Build stopped: a secret is in dist/ and would be public. Remove it (no VITE_ variables for keys).');
  process.exit(1);
}
console.log(`dist secret check: ${files.length} files, ${patterns.length} pattern(s), clean`);
