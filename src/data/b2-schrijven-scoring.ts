// What each Schrijven task asks for, for the evaluator. Keyed by task id.
// The criteria and bands are the common model in docs/schrijven-rubric.md (built from the CvTE
// Schrijven II beoordelingsmodellen 2023–2025, checked against the regulation). These entries are
// written for OUR task texts (src/data/b2-schrijven-*.ts), not copied from the official models.
// Written in Dutch because the evaluator works in Dutch.
// status: 'draft' = written by Claude, still to be checked by the user; 'approved' = checked.

/**
 * Tasks 1–7 (adequaatheid 0/1 + grammaticale correctheid 0/1):
 *   functie      = the communicative act the sentence must perform. Another answer that also fits
 *                  the context still gets adequaatheid 1 (official rule: a creative but fitting answer).
 *   constructie  = 1–4: the construction the cue asks for; it must be there, and the sentence must
 *                  also be otherwise correct. null = no specific construction (5–7).
 * Tasks 8–10 (holistic adequaatheid + the other criteria):
 *   doel         = the aim of the text, as the task states it.
 *   onderdelen   = what each part must contain; the "minimaal" counts are the task's own.
 *   materiaal    = the table or picture, and how much of it the text must use.
 */
export interface SchrijfScoring {
  functie?: string;
  constructie?: 'bijzin' | 'inversie' | 'te-infinitief' | null;
  doel?: string;
  onderdelen?: string[];
  materiaal?: string;
  /** Task-specific note for the evaluator. */
  nb?: string;
  status: 'draft' | 'approved';
}

export const b2SchrijvenScoring: Record<string, SchrijfScoring> = {
  // ── Examen 2025 ────────────────────────────────────────────────────────────
  sw_b2_2025_01: {
    functie: 'Het doel noemen van vroeg vertrekken bij een bergwandeling.',
    constructie: 'bijzin',
    nb: 'Het antwoord maakt de zin na "zodat" af: persoonsvorm achteraan.',
    status: 'approved',
  },
  sw_b2_2025_02: {
    functie: 'Een gevolg van de verhuizing naar Groningen noemen voor de salsales (bijvoorbeeld niet meer kunnen komen, het lidmaatschap opzeggen).',
    constructie: 'inversie',
    nb: 'Na "Hierdoor" volgt direct de persoonsvorm. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2025_03: {
    functie: 'De bewoners iets vragen over het opknappen van de binnentuin (bijvoorbeeld of ze willen meehelpen).',
    constructie: 'bijzin',
    nb: 'Indirecte vraag na "of": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2025_04: {
    functie: 'Een mededeling doen over een plan van de directie dat past bij de dure diesel en de wens van klanten om schoner te vervoeren.',
    constructie: 'te-infinitief',
    nb: 'Het antwoord maakt de zin na "om" af met "te" + infinitief.',
    status: 'approved',
  },
  sw_b2_2025_05: {
    functie: 'Een reden noemen waarom de schrijver uitstel nodig heeft, passend in de context.',
    constructie: null,
    nb: '"Daardoor" in de volgende zin verwijst naar deze reden: het moet iets zijn waardoor de schrijver achterstand heeft opgelopen (bijvoorbeeld ziekte, familieomstandigheden, werk). De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2025_06: {
    functie: 'Noemen vanaf wanneer het nieuwe systeem voor vakantieaanvragen werkt.',
    constructie: null,
    nb: '"Vanaf dan" in de volgende zin verwijst naar een dag, datum of moment in het antwoord. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2025_07: {
    functie: 'Beschrijven wat er mis is met de dia\'s van de medestudent.',
    constructie: null,
    nb: 'Het probleem moet iets zijn wat de medestudent vanavond nog kan aanpassen. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2025_08: {
    doel: 'De directie informeren over de uitkomsten van het onderzoek en adviseren over het invoeren van twee thuiswerkdagen per week.',
    onderdelen: [
      'Wat er is onderzocht en hoe (bijvoorbeeld methode en aantal deelnemers; mag verzonnen zijn).',
      'De uitkomsten, met minimaal twee voordelen en minimaal twee nadelen van thuiswerken uit de tabel.',
      'Een advies over het invoeren van de thuiswerkdagen dat volgt uit de uitkomsten in de tabel.',
    ],
    // The result rule (user decision B, 2026-12-28): our reading, not in the official models;
    // docs/schrijven-rubric.md §9 e.
    materiaal: 'Tabel. Die komt niet bij de tekst: de uitkomsten die de schrijver gebruikt, staan in woorden in de tekst. Het resultaat zelf moet erin staan: hoeveel werknemers voor en hoeveel tegen zijn, in woorden (bijvoorbeeld "de meerderheid", "een kwart") of in cijfers. Exacte percentages zijn niet verplicht. Alleen "sommigen zijn voor, anderen tegen" is te weinig: dan is dat deel maar gedeeltelijk uitgevoerd.',
    nb: 'E-mail aan de directie: formeel register (u).',
    status: 'approved',
  },
  sw_b2_2025_09: {
    doel: 'De eigen mening geven over online onderwijs, in een reactie op een bericht op een discussiewebsite.',
    onderdelen: [
      'Deel 1: een korte reactie op de schrijver van het bericht, en minimaal twee redenen waarom er volgens de schrijver steeds meer online colleges komen.',
      'Deel 2: minimaal één voordeel en minimaal één nadeel van online colleges, en een eigen mening over online onderwijs met minimaal twee argumenten.',
      'Deel 3: een verwachting over hoe onderwijs op de campus en online onderwijs zich in de toekomst ontwikkelen, waarom de schrijver dat verwacht en wat hij daarvan vindt.',
    ],
    materiaal: 'Het bericht op de discussiewebsite (alleen als aanleiding).',
    nb: 'Reactie aan een medestudent: informeel register (je) mag.',
    status: 'approved',
  },
  sw_b2_2025_10: {
    doel: 'De inwoners informeren over wat er met hun oud papier gebeurt, in een artikel voor de gemeentekrant.',
    onderdelen: [
      'Deel 1: de aanleiding van het artikel: waar de schrijver werkt en wat daar gebeurt (mag verzonnen zijn).',
      'Deel 2: minimaal twee redenen waarom het belangrijk is oud papier te recyclen (mag verzonnen zijn).',
      'Deel 3: het proces van het recyclen van oud papier, met de hele afbeelding.',
    ],
    materiaal: 'Afbeelding met negen stappen: papiercontainer, ophalen met de vuilniswagen, sorteren, mengen met water tot pap, inkt eruit halen, water eruit persen, drogen op hete rollen, rollen nieuw papier naar de drukkerij, een krant lezen. "De hele afbeelding": elke stap staat in de tekst. De afbeelding komt niet bij de tekst.',
    status: 'approved',
  },
};

/**
 * Points (0–58) → estimated vaardigheidsscore: the average of the three official tables
 * (2023, 2024, 2025), rounded (docs/schrijven-rubric.md §7; user decision 2026-12-24). 32 → 500:
 * the pass mark for every set (user decision 2026-12-28). Index = points.
 */
export const schrijfVaardigheidsTable: readonly number[] = [
  306, 343, 362, 374, 384, 393, 399, 405, 411, 416,
  421, 425, 430, 434, 438, 442, 446, 449, 453, 456,
  460, 463, 466, 470, 473, 476, 480, 483, 486, 490,
  493, 497, 500, 503, 506, 510, 513, 517, 521, 524,
  528, 532, 535, 539, 543, 548, 552, 557, 561, 566,
  572, 578, 584, 591, 600, 610, 623, 641, 679,
];

/** The lowest total whose estimated score is 500 (B2 passed): 32 of 58. */
export const SCHRIJF_PASS_TOTAL = schrijfVaardigheidsTable.findIndex((v) => v >= 500);
export const SCHRIJF_MAX = schrijfVaardigheidsTable.length - 1; // 58
