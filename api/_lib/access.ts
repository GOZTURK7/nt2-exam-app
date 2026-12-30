// Shared by the evaluation functions: JSON replies and the access code check.
// See api/transcribe.ts for the order of the checks (code first, then size, then work).
import { createHash, timingSafeEqual } from 'node:crypto';

export function reply(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

export const fail = (status: number, error: string, message?: string) => reply(status, { error, message });

const digest = (s: string) => createHash('sha256').update(s).digest();

/**
 * EVAL_ACCESS_CODES = "name:code,name:code". Returns the holder's name, null for a wrong or
 * missing code, or undefined when the variable is not set. Compares every entry in constant time.
 * EVAL_TEST_CODES has the same form and is set in Vercel for Preview only: the code of Claude's
 * test script (scripts/eval-preview.mjs; CLAUDE.md 2026-12-30). It works on no production
 * deployment and, unless its name is in EVAL_PREMIUM_HOLDERS, only with Haiku.
 */
export function codeHolder(request: Request): string | null | undefined {
  if (!process.env.EVAL_ACCESS_CODES) return undefined;
  const raw = [process.env.EVAL_ACCESS_CODES, process.env.EVAL_TEST_CODES].filter(Boolean).join(',');
  const given = (request.headers.get('x-access-code') ?? '').trim();
  if (!given || given.length > 200) return null;
  const givenHash = digest(given);
  let holder: string | null = null;
  for (const entry of raw.split(',')) {
    const sep = entry.indexOf(':');
    if (sep < 1) continue;
    const name = entry.slice(0, sep).trim();
    const code = entry.slice(sep + 1).trim();
    if (code.length < 16) continue; // ignore half-typed entries rather than accept weak codes
    if (timingSafeEqual(givenHash, digest(code))) holder = name;
  }
  return holder;
}

/**
 * Admins (EVAL_PREMIUM_HOLDERS = "gokhan,ayse"): the code holders who may use the costlier
 * models and the admin tools (calibration, the scoring test set). Unset = nobody.
 */
export function isAdmin(holder: string): boolean {
  const names = (process.env.EVAL_PREMIUM_HOLDERS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return names.includes(holder);
}

/** Reads a text body, giving up as soon as it passes `limit` bytes. */
export async function readText(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    parts.push(value);
  }
  return Buffer.concat(parts).toString('utf8');
}
