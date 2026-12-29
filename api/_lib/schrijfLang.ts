// A rough check that Claude wrote the learner's text in the language asked (Turkish or English),
// not in Dutch. Haiku drifted into Dutch in 4 of 20 tasks on 2026-12-29, mostly after copying a
// Dutch part name from the scoring information. Used for the log, the admin report and the test
// panel only: it changes no score.

/** Quotes of the candidate's Dutch are allowed in any language: leave them out before counting. */
const QUOTED = /"[^"]*"|“[^”]*”|‘[^’]*’|«[^»]*»|(^|[\s(])'[^']{1,80}'(?=[\s.,;:)!?]|$)/g;
const TURKISH_LETTERS = /[ıİşŞğĞçÇöÖüÜ]/;
const DUTCH_WORDS = /\b(de|het|een|zijn|is|en|van|niet|geen|er|ook|wordt|maar|met|voor|dat|goed|deze|staat|past)\b/gi;
const ENGLISH_WORDS = /\b(the|and|is|are|of|to|an?|not|no|with|for|this|that|good|well)\b/gi;

function fieldIsDutch(text: string, lang: 'tr' | 'en'): boolean {
  const t = text.replace(QUOTED, ' ');
  const dutch = (t.match(DUTCH_WORDS) ?? []).length;
  if (lang === 'tr') return !TURKISH_LETTERS.test(t) && dutch >= 2;
  return dutch >= 3 && dutch > (t.match(ENGLISH_WORDS) ?? []).length;
}

/** True when the feedback, or at least two reasons, read as Dutch rather than the language asked. */
export function wrongLanguage(feedback: string, reasons: string[], lang: 'tr' | 'en'): boolean {
  if (fieldIsDutch(feedback, lang)) return true;
  return reasons.filter((r) => fieldIsDutch(r, lang)).length >= 2;
}
