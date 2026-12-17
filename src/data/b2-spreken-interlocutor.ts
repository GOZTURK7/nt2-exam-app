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
    status: 'draft',
  },
  sim_b2_d1_006: {
    text: 'Goedemiddag. Ik las dat er misschien camera’s in onze wijk komen. Wat vindt u daar eigenlijk van?',
    voice: 'm',
    status: 'draft',
  },
  sim_b2_d1_007: {
    text: 'Hallo, met Pieter. Ik ben net terug van vakantie en ik hoorde dat de hal klaar is. Hoe ziet het er nu uit?',
    voice: 'm',
    status: 'draft',
  },
  sim_b2_d1_008: {
    text: 'Hoi, ik ben hier nieuw. Ik zie allemaal verschillende afvalbakken staan. Hoe werkt dat hier precies?',
    voice: 'f',
    status: 'draft',
  },
  sim_b2_d2_013: {
    text: 'Ik moet straks bij mevrouw De Vries de bloeddruk meten, maar dat heb ik nog nooit gedaan. Kun je me uitleggen hoe dat moet?',
    voice: 'f',
    status: 'draft',
  },
  sim_b2_d2_014: {
    text: 'Goedemorgen allemaal. Het eerste punt is de klachtenregistratie. Wat zijn de belangrijkste ontwikkelingen?',
    voice: 'm',
    status: 'draft',
  },
  sim_b2_d2_015: {
    text: 'Goedendag. Wij willen onze zoon graag aanmelden bij deze school. Hoe gaat dat precies in zijn werk?',
    voice: 'f',
    status: 'draft',
  },
  sim_b2_d2_016: {
    text: 'Goedemiddag. U wilde iets vertellen over ons papiergebruik. Wat is het probleem en wat stelt u voor?',
    voice: 'm',
    status: 'draft',
  },
  sim_b2_d2_017: {
    text: 'Ik hoorde dat je vindt dat nieuwe medewerkers meer BHV-training moeten krijgen. Waarom vind je dat nodig?',
    voice: 'f',
    status: 'draft',
  },
  sim_b2_d2_018: {
    text: 'Goedemorgen. Ik woon hier sinds kort en ik heb een nieuw paspoort nodig. Hoe kan ik daarvoor een afspraak maken?',
    voice: 'm',
    status: 'draft',
  },
  sim_b2_d2_019: {
    text: 'Goed, dan kijken we nu naar de aanwezigheid van de studenten. Wat valt u op aan de cijfers?',
    voice: 'm',
    status: 'draft',
  },
  sim_b2_d2_020: {
    text: 'Heb je het nieuws gezien? Vanaf 2030 mogen er misschien alleen nog elektrische auto’s verkocht worden. Wat vind jij daarvan?',
    voice: 'f',
    status: 'draft',
  },
};
