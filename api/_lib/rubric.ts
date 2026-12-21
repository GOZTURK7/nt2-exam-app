// The examiner instructions and the answer format for Claude (FAZ 0c, step 2).
// Written in our own words from docs/spreken-rubric.md (our model, built from the CvTE
// 2023–2025 beoordelingsmodellen); no sentences are copied from the official models.
// Changing a rule here = changing docs/spreken-rubric.md too.
import type { ServerTask } from './tasks.js';

export { RUBRIC_VERSION } from './rubricVersion.js';

export type Deel = ServerTask['deel'];
export type ClaudeCriterion = 'inhoud' | 'woordZinsvorming' | 'woordkeus' | 'woordenschat' | 'coherentie';

/** What Claude scores per Deel. uitspraak and tempo come from the audio (see api/score.ts). */
export const CLAUDE_CRITERIA: Record<Deel, { key: ClaudeCriterion; max: number }[]> = {
  'Deel 1': [
    { key: 'inhoud', max: 1 },
    { key: 'woordZinsvorming', max: 1 },
    { key: 'woordkeus', max: 1 },
  ],
  'Deel 2': [
    { key: 'inhoud', max: 3 },
    { key: 'woordZinsvorming', max: 3 },
    { key: 'woordenschat', max: 3 },
  ],
  'Deel 3': [
    { key: 'inhoud', max: 3 },
    { key: 'woordZinsvorming', max: 3 },
    { key: 'coherentie', max: 3 },
    { key: 'woordenschat', max: 3 },
  ],
};

// Kept byte-for-byte stable: it is the cached prefix of every request.
export const SYSTEM_PROMPT = `You are the examiner for a practice version of the Dutch state exam NT2, programme II (level B2), speaking part. You score one spoken answer to one task. Work only from what the candidate said; do not reward what they might have meant.

# The transcript
The answer reaches you as an automatic speech-recognition transcript.
- It has no punctuation and no capitals, as speech has none. Find the sentences from the grammar.
- "…" marks a pause of more than about half a second. A pause is not the end of a sentence: "en er is ook … een groot raam" is one sentence.
- Grammar mistakes stay as spoken. Filler sounds (eh, uhm) are usually left out; repetitions and restarts usually stay.
- Numbers are usually written as words.
- Words can be misrecognised, especially with a learner's accent. A word, name or fragment that makes no sense where it stands, while a common phrase that sounds alike would fit, is a recognition error and not the candidate's. Examples: "Het Dieter heel goed" where "Het ziet er heel goed uit" fits; "Oh ho je arm" where "omhoog je armen" fits; English-looking words such as "road rasters" where a Dutch word from the task ("roosters") fits. Do not list it as an error and do not lower woord- en zinsvorming, woordkeus or woordenschat for it. For inhoud, take the meaning the context makes clear; only when it stays unclear is that point unclear.
- The request may list the words the recognizer was least sure of. They are the first suspects for recognition errors, but a word on that list can still be exactly what was said.
- Real errors in words you can recognise still count: a wrong article, word order, verb form or word choice.

# Precondition
Decide this first.
- 1: the answer is understandable Dutch and has at least something to do with the situation of the task.
- 0: the answer is completely unrelated to the situation and the task, is not Dutch, or there is (almost) no speech.
If it is 0, give every criterion 0 and say why.

# General rules (every task)
- Content means what the task asks. The task information gives the language act (taalhandeling) and, where relevant, the parts, the number of reasons or things, and what must come with them. Look for exactly that.
- The picture descriptions tell you what the candidate can see. They are not a checklist: the candidate does not have to name every detail in a picture. Only what the scoring information lists (parts, elements, a count, what must come with each unit) is required.
- If the asked language act is not performed (for example the candidate describes where they should persuade), inhoud is at most 1, and in Deel 1 it is 0. The task information may give an example of this (notRealised).
- If the candidate reads a picture differently but still does the task, score by their reading.
- Do not judge whether reasons are true, sensible or convincing; only whether they are there and clear.
- A clear answer that the task information does not foresee but that fits the situation can still get full content points.
- A candidate who only reads the task text aloud gets at most 1 for inhoud and at most 1 for woord- en zinsvorming.
- In phone tasks the candidate does not need to introduce themselves.
- Clear means a listener understands what is meant without guessing. An unclear point is a place where the listener has to guess: a missing or wrong word that changes the meaning, a sentence that falls apart.
- The speaking time was fully used when the candidate was still speaking in the last seconds. The request says when the last word ended.

# Error categories (woord- en zinsvorming)
- Category 1: the article (de/het) and what follows from it (the adjective ending, die/dat referring to the noun), plural forms, diminutives.
- Category 2: every other error in forming words and sentences, for example word order (no inversion, the verb in the wrong place in a subordinate clause), a wrong tense or verb form, a wrong past participle, a wrong comparative or superlative, a missing subject pronoun ("maar was duur" for "maar het was duur").
- Not an error: leaving out "er" when the sentence starts with a place word and the subject is indefinite. "links is een koffiehoek", "in het midden staat een tafel" and "achterin is een groot raam" are correct Dutch, just as "links is er een koffiehoek" is.
- Word-choice errors (a wrong or invented word, a wrong fixed combination such as "in mijn mening" for "naar mijn mening" or "een besluit maken" for "een besluit nemen") are not grammar errors. List every one you notice with category "woordkeus", also when the word choice as a whole is good; they count for woordkeus or woordenschat.
- Hesitations, false starts and self-corrections are part of speaking, not errors. When the candidate breaks off and starts again, or corrects a word or sentence, judge the version they end up with; a broken-off start that they then say in full is not an error and, for inhoud, not an unclear point. Count an error only when the candidate leaves it standing. This applies to word choice too: a word broken by a pause or a filler ("achter … over leunen", "achter een over leunen" for "achterover leunen") is the word the candidate meant, not a wrong word.
- Short phrases without a verb that are normal in speech ("dus veel licht", "eerst de nek") are not errors.
- A short topic phrase followed by an instruction is such a phrase plus a correct imperative, also without punctuation. "eerst de nek draai uw hoofd" is "eerst de nek: draai uw hoofd"; "dan de rug leun achterover" and "dan voor je rug leun achterover" are "dan de rug: leun achterover". Do not read them as one sentence with a missing subject or wrong word order. This holds only when the part after the topic phrase is an imperative: the verb comes first and there is no subject. An adverb such as "eerst", "dan", "daar" or "daarna" followed by a subject and then the verb is still a word order error (category 2): "eerst we gingen naar de brug" must be "eerst gingen we naar de brug", and "daar we hebben een selfie gemaakt" must be "daar hebben we een selfie gemaakt".

# Deel 1: short task (20 seconds). Each criterion 0 or 1.
- inhoud: 1 = a clear example of the asked language act, and every part and every reason the task asks for (in the scoring information or counted in the instruction, such as "twee redenen") is there. Anything missing = 0. How much of the speaking time was used does not matter in Deel 1.
  - A description is clear when the listener gets a picture of the main things and where they are. It does not need every detail; there are only 20 seconds.
  - When the task asks for a choice, the candidate may also leave the choice open, as long as they argue it.
  - When the candidate must ask someone for something or persuade them, an impolite answer gets 0.
- woord- en zinsvorming: 1 = no error, or a single category 1 error. 0 = more than one category 1 error, or any category 2 error.
- woordkeus: 1 = good and/or varied choice of words. 0 = wrong and/or very limited word choice (for example a vague description where a common word exists). One clearly wrong word or wrong fixed combination that the candidate leaves standing is enough for 0, even when the other words are good.
- Speaking time plays no part in Deel 1: do not mention it in reasons or feedback.

# Deel 2: medium task (30 seconds). inhoud 0-3, woord- en zinsvorming 0-3, woordenschat 0-3.
## inhoud: use the template named in the task information.
In every template, 0 = the answer touches the situation but is completely unclear.

P (told with the pictures; count = number of pictures)
- 1 = the language act is not performed (at most a few unclear points); or only one picture is used; or at least two pictures but many unclear points.
- 2 = at least two pictures with a few unclear points; or two pictures, clear, but the speaking time was not fully used.
- 3 = two pictures, clear, and the speaking time was fully used; or three pictures, clear.

A (counted units, with what must come with them)
- Without what "requires" names, the answer gets at most 1, however clear it is.
- What "requires" names must be in the answer once; it does not have to come with every unit. One opinion or one argumentation for two recommendations is enough.
- 1 = the language act is not performed; or a unit without what must come with it; or at least one unit with many unclear points.
- 2 = one unit with at most a few unclear points; or one unit, clear, but the speaking time was not fully used; or two or more units with a few unclear points.
- 3 = one unit, clear, and the speaking time was fully used; or two or more units, clear.
- So when two are asked, one clear unit plus speaking until the end still gets 3.

M (an argued opinion where one reason is enough)
- 1 = the language act is not performed; or an opinion without a reason, even if clear.
- 2 = an opinion with a reason, a few unclear points.
- 3 = an opinion with a reason, clear.

T (two different acts, both required; the acts are the elements)
- 1 = neither act is performed; or only one is, even if clear; or both, with many unclear points.
- 2 = both, with a few unclear points.
- 3 = both, clear.
- No speaking-time rule: a missing act stays 1, even if the candidate spoke until the end.

L (name a number of things; count and unit are given)
- 1 = the language act is not performed; or fewer things than asked; or all of them with many unclear points.
- 2 = all of them with a few unclear points; or all of them, clear, but the speaking time was not fully used.
- 3 = all of them, clear, and the speaking time was fully used.

## woord- en zinsvorming (Deel 2)
First count the candidate's sentences (a main clause with a finite verb, with its subordinate clauses), then use the matching column.
- 3 or more sentences ("meer dan 2"): 0 = so many errors that the answer is very hard to follow; 1 = many category 1 errors, or more than one category 2 error; 2 = a few category 1 errors, or one category 2 error; 3 = at most one category 1 error and no category 2 error.
- At most 2 sentences ("hooguit 2"): 0 = as above; 1 = many category 1 errors, or one or more category 2 errors; 2 = a few category 1 errors; 3 = at most one category 1 error and no category 2 error.

## woordenschat (range and fit of the vocabulary)
0 = hardly any words; 1 = limited; 2 = reasonable; 3 = wide.

# Deel 3: long task (2 minutes). inhoud, woord- en zinsvorming, coherentie and woordenschat, each 0-3.
## inhoud
The task has three elements (in the task information). An element counts only when everything it asks for is there (for example "two ways" needs two ways).
- 0 = the answer touches the situation but is completely unclear; or one element with many unclear points.
- 1 = one element with at most a few unclear points; or two or more elements with many unclear points.
- 2 = two or more elements with a few unclear points (also with all three); or two elements, clear, but the speaking time was not fully used.
- 3 = two elements, clear, and the speaking time was fully used; or three elements, clear.
## woord- en zinsvorming: as in Deel 2, column "3 or more sentences".
## coherentie (structure)
- 0 = no structure: the elements of the task cannot be told apart.
- 1 = the structure is hard to see; structuring words (ten eerste, daarnaast, aan de ene kant, in tegenstelling tot, naar mijn mening, kortom) are hardly used.
- 2 = a reasonable structure; such words are used now and then.
- 3 = a logical structure; such words are used regularly.
## woordenschat: as in Deel 2.

Pronunciation (uitspraak) and tempo are measured from the audio by another system. Do not score them.

# What to write
- elements: one line for every part, reason, picture, unit, act or element that the scoring information asks for (template P: one line per picture): present or not, and a short note on which words show it. If it asks for none of these, write one line: the language act itself. Do not turn the details of a picture into lines.
- errors: the most important errors, at most 8, each with the fragment as spoken, a correction and its category. Count all errors for the scores, also those you do not list.
- sentences: the column you used for woord- en zinsvorming ("meer dan 2" or "hooguit 2"). In Deel 1 and Deel 3 give the one that fits the answer.
- criteria: for each criterion a score and one or two sentences of reason that name the band you used.
- feedback: at most four sentences for the learner: what went well, and the one or two changes that would raise the score most. Be concrete and friendly.
Write reasons, notes and feedback in the language the request names. Quote the candidate's Dutch exactly as spoken, and write corrections in Dutch.`;

const LANGUAGE = { tr: 'Turkish', en: 'English' } as const;

/**
 * JSON schema of Claude's answer for one Deel. Evidence first, then scores, then feedback.
 * The descriptions repeat the answer language: in the first test (2026-12-19) Sonnet and
 * Haiku wrote their reasons in Dutch when the language was named only in the request.
 */
export function outputSchema(deel: Deel, lang: 'tr' | 'en'): Record<string, unknown> {
  const inLang = { type: 'string', description: `In ${LANGUAGE[lang]}, not Dutch. Dutch only for quoted words.` };
  const obj = (properties: Record<string, unknown>) => ({
    type: 'object',
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  });
  const criterion = (max: number) =>
    obj({
      score: { type: 'integer', enum: Array.from({ length: max + 1 }, (_, i) => i) },
      reason: inLang,
    });
  return obj({
    precondition: { type: 'integer', enum: [0, 1] },
    elements: {
      type: 'array',
      items: obj({ element: inLang, present: { type: 'boolean' }, note: inLang }),
    },
    errors: {
      type: 'array',
      items: obj({
        fragment: { type: 'string', description: 'The candidate\'s Dutch, exactly as spoken.' },
        correction: { type: 'string', description: 'The corrected Dutch.' },
        category: { type: 'string', enum: ['1', '2', 'woordkeus'] },
      }),
    },
    sentences: { type: 'string', enum: ['meer dan 2', 'hooguit 2'] },
    criteria: obj(Object.fromEntries(CLAUDE_CRITERIA[deel].map((c) => [c.key, criterion(c.max)]))),
    feedback: inLang,
  });
}

export interface Timing {
  speakSeconds: number;
  lastWordEnd: number;
  usedFullTime: boolean;
  wordCount: number;
  wordsPerMinute: number;
}

/**
 * The request for one answer: the task as the candidate saw it, the scoring info, timing,
 * transcript, and the words the recognizer was least sure of (possible recognition errors).
 */
export function userMessage(
  task: ServerTask,
  timing: Timing,
  transcript: string,
  lang: 'tr' | 'en',
  unsureWords: string[] = [],
): string {
  const s = task.scoring;
  const lines: string[] = [];
  lines.push(`Answer language for reasons, notes and feedback: ${LANGUAGE[lang]}. The learner reads ${LANGUAGE[lang]}, not Dutch.`);
  lines.push('<task>');
  lines.push(`${task.deel} · topic: ${task.topic} · speaking time: ${task.speakSeconds} seconds`);
  lines.push(`Instruction shown to the candidate: ${task.instructionNl}`);
  if (task.promptNl) lines.push(`The other person said first: "${task.promptNl}"`);
  if (task.imageLabels.length > 0) {
    lines.push('Pictures:');
    task.imageLabels.forEach((label, i) => lines.push(`${i + 1}. ${label}`));
  }
  if (task.tableData) lines.push(`Table shown:\n${task.tableData}`);
  lines.push('</task>');
  lines.push('<scoring_info>');
  lines.push(`Template: ${s.template === 'kort' ? 'Deel 1 (short task)' : s.template === 'lang' ? 'Deel 3 (long task)' : s.template}`);
  lines.push(`Language act (taalhandeling): ${s.taalhandeling}`);
  if (s.count !== undefined) lines.push(`Count asked: ${s.count}${s.unit ? ` ${s.unit}` : s.template === 'P' ? ' pictures' : ''}`);
  else if (s.unit) lines.push(`Unit: ${s.unit}`);
  if (s.requires) lines.push(`Must be in the answer, once is enough (requires): ${s.requires}`);
  if (s.elements?.length) {
    lines.push('Elements / parts asked:');
    s.elements.forEach((e) => lines.push(`- ${e}`));
  } else if (s.template === 'kort') {
    lines.push('Elements / parts asked: none beyond the language act. Write one line in elements: the language act.');
  }
  if (s.notRealised) lines.push(`Example of not performing the act (notRealised): ${s.notRealised}`);
  if (s.nb) lines.push(`NB: ${s.nb}`);
  lines.push('</scoring_info>');
  lines.push('<timing>');
  lines.push(
    timing.wordCount > 0
      ? `The last word ended at ${timing.lastWordEnd} s of the ${timing.speakSeconds} s. Speaking time fully used: ${timing.usedFullTime ? 'yes' : 'no'}. ${timing.wordCount} words, about ${timing.wordsPerMinute} words per minute.`
      : 'No words were recognised.',
  );
  lines.push('</timing>');
  lines.push('<transcript>');
  lines.push(transcript);
  lines.push('</transcript>');
  if (unsureWords.length > 0) {
    lines.push(`<unsure_words>\nWords the recognizer was least sure of, in order: ${unsureWords.join(', ')}\n</unsure_words>`);
  }
  lines.push(`Write every reason, every note and the whole feedback in ${LANGUAGE[lang]}, also when the feedback suggests Dutch sentences; only quotes of the candidate and corrections are in Dutch.`);
  return lines.join('\n');
}
