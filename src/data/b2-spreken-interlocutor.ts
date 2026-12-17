// What the other person says at the start of a task ("U hoort eerst de collega…").
// Keyed by task id. Deel 3 (presentation) has no line: the exam only gives the instruction.
// status: 'draft' = written by Claude, still to be checked by the user; 'approved' = checked.
// After changing a line, run `npm run audio:generate <set>` to regenerate its audio.

export interface InterlocutorLine {
  text: string;
  voice: 'f' | 'm';
  status: 'draft' | 'approved';
}

export const interlocutorLines: Record<string, InterlocutorLine> = {
  // ─── Oefenexamen 2 ──────────────────────────────────────────────────────────────
  sim_b2_d1_005: {
    text: 'Hoi, met Sanne. Ik hoorde dat er iets over de griepprik op de afdeling hangt, maar ik heb het niet gezien. Wat staat er precies op?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d1_006: {
    text: 'Goedemiddag. Ik las dat er misschien camera’s in onze wijk komen. Wat vindt u daar eigenlijk van?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d1_007: {
    text: 'Hallo, met Pieter. Ik ben net terug van vakantie en ik hoorde dat de hal klaar is. Hoe ziet het er nu uit?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d1_008: {
    text: 'Hoi, ik ben hier nieuw. Ik zie allemaal verschillende afvalbakken staan. Hoe werkt dat hier precies?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_013: {
    text: 'Ik moet straks bij mevrouw De Vries de bloeddruk meten, maar dat heb ik nog nooit gedaan. Kun je me uitleggen hoe dat moet?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_014: {
    text: 'Goedemorgen allemaal. Het eerste punt is de klachtenregistratie. Wat zijn de belangrijkste ontwikkelingen?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_015: {
    text: 'Goedendag. Wij willen onze zoon graag aanmelden bij deze school. Hoe gaat dat precies in zijn werk?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_016: {
    text: 'Goedemiddag. U wilde iets vertellen over ons papiergebruik. Wat is het probleem en wat stelt u voor?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_017: {
    text: 'Ik hoorde dat je vindt dat nieuwe medewerkers meer BHV-training moeten krijgen. Waarom vind je dat nodig?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_018: {
    text: 'Goedemorgen. Ik woon hier sinds kort en ik heb een nieuw paspoort nodig. Hoe kan ik daarvoor een afspraak maken?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_019: {
    text: 'Goed, dan kijken we nu naar de aanwezigheid van de studenten. Wat valt u op aan de cijfers?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_020: {
    text: 'Heb je het nieuws gezien? Vanaf 2030 mogen er misschien alleen nog elektrische auto’s verkocht worden. Wat vind jij daarvan?',
    voice: 'f',
    status: 'approved',
  },

  // ─── Examen 2025 ───────────────────────────────────────────────────────────
  exam_b2_2025_01: {
    text: 'Hoi, met Mark. Ik hoorde dat de nieuwe personeelsruimte klaar is, maar ik ben er nog niet geweest. Hoe ziet het eruit?',
    voice: 'm',
    status: 'draft',
  },
  exam_b2_2025_02: {
    text: 'Ik heb de laatste tijd echt last van mijn nek en mijn rug. Ik zit de hele dag achter de computer. Wat kan ik daaraan doen?',
    voice: 'm',
    status: 'draft',
  },
  exam_b2_2025_03: {
    text: 'Ik vraag me af of we het werk van de leerlingen alleen moeten nakijken, of ook uitgebreid moeten verbeteren. Wat vind jij?',
    voice: 'f',
    status: 'draft',
  },
  exam_b2_2025_04: {
    text: 'Goedemiddag, met de gemeente. U belt over de glasbak bij uw appartementencomplex? Vertelt u het maar.',
    voice: 'f',
    status: 'draft',
  },
  exam_b2_2025_05: {
    text: 'Ik hoorde dat ik een mentor krijg. Hoe werkt dat mentorprogramma eigenlijk?',
    voice: 'm',
    status: 'draft',
  },
  exam_b2_2025_06: {
    text: 'We krijgen steeds meer klachten over de lange wachttijden. Welke oplossing zou jij kiezen?',
    voice: 'm',
    status: 'draft',
  },
  exam_b2_2025_07: {
    text: 'Hé, ik zie dat je pakket er is! Je was toch niet thuis? Hoe is dat gegaan?',
    voice: 'f',
    status: 'draft',
  },
  exam_b2_2025_08: {
    text: 'We moeten kiezen tussen de reis naar Berlijn en de reis naar Parijs. Welke heeft jouw voorkeur?',
    voice: 'm',
    status: 'draft',
  },
  exam_b2_2025_09: {
    text: 'Wij zijn hier net begonnen. Wat moeten we eigenlijk doen als het brandalarm afgaat?',
    voice: 'm',
    status: 'draft',
  },
  exam_b2_2025_10: {
    text: 'Hoi, daar ben je weer! Hoe was het uitstapje naar Rotterdam? Wat hebben jullie allemaal gedaan?',
    voice: 'f',
    status: 'draft',
  },
  exam_b2_2025_11: {
    text: 'Heb je gehoord dat de gemeente onze straat wil afsluiten voor auto’s? Wat vind jij daarvan?',
    voice: 'f',
    status: 'draft',
  },
  exam_b2_2025_12: {
    text: 'Ik twijfel of ik minder ga werken. Wat is voor jou belangrijker, meer vrije tijd of meer geld?',
    voice: 'm',
    status: 'draft',
  },
};
