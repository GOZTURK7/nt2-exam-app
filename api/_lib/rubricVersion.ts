// Its own file, with no imports, so the app can read it too: a score stored on the device under an
// older version can then be scored again (once per version) after the instructions change.

/**
 * Stored with every score, so results scored under different instructions can be told apart
 * when the calibration compares them. Raise it whenever SYSTEM_PROMPT, the schema or the
 * request changes in a way that can change a score.
 */
export const RUBRIC_VERSION = '2026-12-20.3';
