// Its own file, with no imports, so the app can read it too (as rubricVersion.ts for speaking).

/**
 * Stored with every writing score, so scores made under different instructions can be told
 * apart. Raise it whenever SCHRIJF_SYSTEM_PROMPT, the schema, the request or the server's
 * score rules (api/score-writing.ts) change in a way that can change a score.
 */
export const SCHRIJF_RUBRIC_VERSION = '2026-12-28.3';
