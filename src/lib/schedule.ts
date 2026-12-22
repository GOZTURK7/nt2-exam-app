import type { Word, Phrase, ProgramDay, ExamSchedule, Skill, WordTask } from '../types';
import { withWordTaskMedia } from '../data/simMedia';
import { categoryLabel } from './categoryLabel';

export const WORDS_PER_HOUR = 8;
const MIN_WORDS = 5;
const MAX_WORDS = 30;

// ── Deel classification ───────────────────────────────────────────────────────
// Deel 1: kort monoloog, situatie beschrijven, instructie geven, klacht melden
const DEEL1_CATS = new Set([
  'sabah ruti̇ni̇', 'gi̇ysi̇ eylemleri̇', 'ev i̇şleri̇', 'elektroni̇k',
  'telefoon kaliplari', 'telefon açma / kapama', 'kantoor / werk',
  'bezorgdienst / pakket', 'klantenservice / wachttijden [2025]',
  'brandveiligheid [2025]', 'siralamali eylemler',
  'zi̇ekenhui̇s / tali̇mat', 'arbo / nek & rug [2025]',
  'kelime atlatma (stres strateji̇si̇)',
  'şi̇kayet di̇li̇ (yeni̇)', 'konut problemleri̇', 'buurt & gemeente',
]);

// Deel 2: categories that used to get a picture task (now experience/opinion, see DEEL2)
const DEEL2_CATS = new Set([
  'gi̇ysi̇ parçalari', 'aksesuar', 'vücut parçalari', 'blessure',
  'zi̇ekenhui̇s', 'hareket fi̇i̇lleri̇', 'ulaşim araçlari',
  'trendeki̇ detaylar', 'ki̇nderen & vri̇je ti̇jd [2025 deel 3]',
  'gönüllüleri̇ çalişma',
]);

// Everything else → Deel 3: mening geven, vergelijken, discussie

type DeelType = 1 | 2 | 3;

interface TaskTemplate {
  deel: DeelType;
  deelLabel: string;
  prepSeconds: number;
  speakSeconds: number;
  nl: string;
  tr: string;
  en: string;
}

const DEEL1: TaskTemplate[] = [
  {
    deel: 1, deelLabel: 'Deel 1 – Situatie beschrijven',
    prepSeconds: 5, speakSeconds: 20,
    nl: 'U hebt onlangs iets meegemaakt. Bel een vriend(in) en leg in het kort uit wat er is gebeurd.',
    tr: 'Yakın zamanda bir şey yaşadınız. Bir arkadaşınızı arayın ve kısaca ne olduğunu anlatın.',
    en: 'You recently experienced something. Call a friend and briefly explain what happened.',
  },
  {
    deel: 1, deelLabel: 'Deel 1 – Instructie geven',
    prepSeconds: 5, speakSeconds: 20,
    nl: 'U moet een collega uitleggen hoe een taak stap voor stap uitgevoerd moet worden. Geef de instructies zo duidelijk mogelijk.',
    tr: 'Bir meslektaşınıza bir görevi adım adım nasıl yapacağını açıklamanız gerekiyor. Talimatları olabildiğince net verin.',
    en: 'You need to explain to a colleague how to perform a task step by step. Give the instructions as clearly as possible.',
  },
  {
    deel: 1, deelLabel: 'Deel 1 – Klacht melden',
    prepSeconds: 5, speakSeconds: 20,
    nl: 'U hebt een probleem en belt de klantenservice of een instantie. Leg het probleem uit en zeg wat u verwacht.',
    tr: 'Bir sorununuz var ve müşteri hizmetlerini ya da bir kurumu arıyorsunuz. Sorunu açıklayın ve ne beklediğinizi söyleyin.',
    en: 'You have a problem and are calling customer service or an organization. Explain the problem and say what you expect.',
  },
  {
    deel: 1, deelLabel: 'Deel 1 – Nieuws vertellen',
    prepSeconds: 5, speakSeconds: 20,
    nl: 'U belt een collega of vriend(in) om nieuws te vertellen. Beschrijf de situatie en geef relevante details.',
    tr: 'Bir haber vermek için bir meslektaşınızı ya da arkadaşınızı arıyorsunuz. Durumu açıklayın ve ilgili ayrıntıları verin.',
    en: 'You call a colleague or friend to share some news. Describe the situation and give relevant details.',
  },
];

// Interim (2026-12-22): the day task has no pictures (the random stock photos had nothing to do
// with the topic), so Deel 2 asks for experience/opinion instead of a picture. Timings as in the
// exam: Deel 2 15/30 s, Deel 3 2/2 min. To be replaced by tasks built on the day's words.
const DEEL2: TaskTemplate[] = [
  {
    deel: 2, deelLabel: 'Deel 2 – Ervaring vertellen',
    prepSeconds: 15, speakSeconds: 30,
    nl: 'Vertel over een ervaring die u zelf hebt gehad met dit onderwerp. Wat gebeurde er en wat vond u ervan?',
    tr: 'Bu konuyla ilgili kendi yaşadığınız bir deneyimi anlatın. Ne oldu ve siz ne düşündünüz?',
    en: 'Tell about an experience you have had yourself with this topic. What happened and what did you think of it?',
  },
  {
    deel: 2, deelLabel: 'Deel 2 – Mening met reden',
    prepSeconds: 15, speakSeconds: 30,
    nl: 'Wat vindt u belangrijk bij dit onderwerp? Geef uw mening en noem een reden.',
    tr: 'Bu konuda sizce önemli olan nedir? Görüşünüzü söyleyin ve bir gerekçe verin.',
    en: 'What do you think is important about this topic? Give your opinion and one reason.',
  },
  {
    deel: 2, deelLabel: 'Deel 2 – Advies geven',
    prepSeconds: 15, speakSeconds: 30,
    nl: 'Een vriend(in) vraagt u om advies over dit onderwerp. Geef twee tips en leg uit waarom ze helpen.',
    tr: 'Bir arkadaşınız bu konuda sizden tavsiye istiyor. İki öneri verin ve neden işe yaradıklarını açıklayın.',
    en: 'A friend asks you for advice on this topic. Give two tips and explain why they help.',
  },
];

const DEEL3: TaskTemplate[] = [
  {
    deel: 3, deelLabel: 'Deel 3 – Mening geven',
    prepSeconds: 120, speakSeconds: 120,
    nl: 'Geef uw mening over dit onderwerp. Gebruik minstens twee argumenten. Sluit af met een duidelijke conclusie.',
    tr: 'Bu konu hakkındaki görüşünüzü belirtin. En az iki argüman kullanın. Net bir sonuçla bitirin.',
    en: 'Give your opinion on this topic. Use at least two arguments. End with a clear conclusion.',
  },
  {
    deel: 3, deelLabel: 'Deel 3 – Overtuigen',
    prepSeconds: 120, speakSeconds: 120,
    nl: 'U moet iemand overtuigen van uw standpunt. Presenteer uw argumenten en kom tot een aanbeveling.',
    tr: 'Birini kendi görüşünüze ikna etmeniz gerekiyor. Argümanlarınızı sunun ve bir öneriyle bitirin.',
    en: 'You need to convince someone of your point of view. Present your arguments and end with a recommendation.',
  },
];

function getDeelType(category: string): DeelType {
  if (DEEL1_CATS.has(category)) return 1;
  if (DEEL2_CATS.has(category)) return 2;
  return 3;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function dominantCategory(words: Word[]): string {
  const counts: Record<string, number> = {};
  for (const w of words) counts[w.category] = (counts[w.category] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
}

/**
 * Word tasks go to the day that holds most of their target words; a tie goes to the earlier
 * day. So every task lands on exactly one day, whatever the number of words per day.
 */
function assignWordTasks(chunks: Word[][], tasks: WordTask[]): WordTask[][] {
  const dayOf = new Map<string, number>();
  chunks.forEach((c, i) => c.forEach((w) => dayOf.set(w.id, i)));
  const out = chunks.map(() => [] as WordTask[]);
  for (const t of tasks) {
    const counts = new Map<number, number>();
    for (const id of t.targetWords) {
      const d = dayOf.get(id);
      if (d !== undefined) counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    let best = -1;
    let bestN = 0;
    for (const [d, n] of counts) {
      if (n > bestN || (n === bestN && d < best)) { best = d; bestN = n; }
    }
    if (best >= 0) out[best].push(withWordTaskMedia(t));
  }
  // Within a day the tasks go Deel 1 → 2 → 3, as in the exam (sort is stable: data order stays).
  return out.map((day) => day.sort((a, b) => a.deel - b.deel));
}

export function computeDays(
  words: Word[],
  phrases: Phrase[],
  skill: Skill,
  schedule?: ExamSchedule,
  wordTasks: WordTask[] = [],
): ProgramDay[] {
  if (words.length === 0) return [];

  const wordsPerDay = schedule
    ? Math.min(MAX_WORDS, Math.max(MIN_WORDS, Math.round(schedule.dailyStudyHours * WORDS_PER_HOUR)))
    : 15;

  const wordChunks = chunk(words, wordsPerDay);
  const tasksByDay = assignWordTasks(wordChunks, wordTasks);
  const phrasesPerDay = Math.max(3, Math.ceil(phrases.length / wordChunks.length));

  // Track cycling index per deel type so templates rotate across days
  const deelCount: Record<DeelType, number> = { 1: 0, 2: 0, 3: 0 };

  return wordChunks.map((slice, i) => {
    const dayNumber = i + 1;
    const cat = dominantCategory(slice);
    const deelType = getDeelType(cat);

    const templates = deelType === 1 ? DEEL1 : deelType === 2 ? DEEL2 : DEEL3;
    const template = templates[deelCount[deelType] % templates.length];
    deelCount[deelType]++;

    const trLabel = cat ? ` – ${categoryLabel(cat, 'tr')}` : '';
    const enLabel = cat ? ` – ${categoryLabel(cat, 'en')}` : '';

    return {
      dayNumber,
      titleTranslations: {
        tr: `Ders ${dayNumber}${trLabel}`,
        en: `Lesson ${dayNumber}${enLabel}`,
      },
      examType: template.deelLabel,
      vocabulary: slice,
      functionalPhrases: phrases.slice(i * phrasesPerDay, (i + 1) * phrasesPerDay),
      wordTasks: tasksByDay[i],
      examTask: {
        id: `task_${skill}_day${dayNumber}`,
        type: 'audio' as const,
        instructionTranslations: { nl: template.nl, tr: template.tr, en: template.en },
        durationSeconds: template.speakSeconds,
        prepSeconds: template.prepSeconds,
      },
    };
  });
}
