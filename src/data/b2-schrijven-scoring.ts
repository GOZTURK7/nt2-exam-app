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
    status: 'draft',
  },
  sw_b2_2025_02: {
    functie: 'Een gevolg van de blessure noemen, waardoor de kookles niet kan doorgaan of de cursus beter later kan beginnen.',
    constructie: 'inversie',
    nb: 'Na "Door deze blessure" volgt direct de persoonsvorm. De e-mail hoeft niet ondertekend te zijn.',
    status: 'draft',
  },
  sw_b2_2025_03: {
    functie: 'Een vraag stellen of een verzoek doen over het jaarlijkse personeelsuitje (wat de leden willen doen).',
    constructie: 'bijzin',
    nb: 'Indirecte vraag na "of": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'draft',
  },
  sw_b2_2025_04: {
    functie: 'Een mededeling doen over een komende verandering in het bedrijf die past bij de groei en het volle kantoor.',
    constructie: 'te-infinitief',
    nb: 'Het antwoord maakt de zin na "om" af met "te" + infinitief.',
    status: 'draft',
  },
  sw_b2_2025_05: {
    functie: 'Een reden noemen waarom de schrijver met de opleiding moet stoppen, passend in de context.',
    constructie: null,
    nb: 'De zin ervoor zegt dat de opleiding goed beviel, dus de reden ligt buiten de opleiding (ziekte, geld, werk, verhuizing). "Daarom" in de volgende zin verwijst naar deze reden. De e-mail hoeft niet ondertekend te zijn.',
    status: 'draft',
  },
  sw_b2_2025_06: {
    functie: 'Noemen vanaf wanneer de kantine weer open is.',
    constructie: null,
    nb: '"Vanaf die dag" in de volgende zin verwijst naar een dag of datum in het antwoord. De e-mail hoeft niet ondertekend te zijn.',
    status: 'draft',
  },
  sw_b2_2025_07: {
    functie: 'Beschrijven wat er mis was met het aangeleverde hoofdstuk.',
    constructie: null,
    nb: 'Het probleem moet iets zijn wat herstellen veel tijd kostte en waar de medestudent de volgende keer rekening mee kan houden. De e-mail hoeft niet ondertekend te zijn.',
    status: 'draft',
  },
  sw_b2_2025_08: {
    doel: 'De directie informeren over de uitkomsten van het onderzoek en adviseren over het invoeren van twee thuiswerkdagen per week.',
    onderdelen: [
      'Wat er is onderzocht en hoe (bijvoorbeeld methode en aantal deelnemers; mag verzonnen zijn).',
      'De uitkomsten, met minimaal twee voordelen en minimaal twee nadelen van thuiswerken uit de tabel.',
      'Een advies over het invoeren van de thuiswerkdagen dat volgt uit de uitkomsten in de tabel.',
    ],
    materiaal: 'Tabel. Die komt niet bij de tekst: de uitkomsten die de schrijver gebruikt, staan in woorden in de tekst. Percentages zijn niet verplicht.',
    nb: 'E-mail aan de directie: formeel register (u).',
    status: 'draft',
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
    status: 'draft',
  },
  sw_b2_2025_10: {
    doel: 'De inwoners informeren over wat er met hun oud papier gebeurt, in een artikel voor de gemeentekrant.',
    onderdelen: [
      'Deel 1: de aanleiding van het artikel: waar de schrijver werkt en wat daar gebeurt (mag verzonnen zijn).',
      'Deel 2: minimaal twee redenen waarom het belangrijk is oud papier te recyclen (mag verzonnen zijn).',
      'Deel 3: het proces van het recyclen van oud papier, met de hele afbeelding.',
    ],
    materiaal: 'Afbeelding met negen stappen: papiercontainer, ophalen met de vuilniswagen, sorteren, mengen met water tot pap, inkt eruit halen, water eruit persen, drogen op hete rollen, rollen nieuw papier naar de drukkerij, een krant lezen. "De hele afbeelding": elke stap staat in de tekst. De afbeelding komt niet bij de tekst.',
    status: 'draft',
  },
};
