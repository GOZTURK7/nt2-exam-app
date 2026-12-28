// Ready-made writing exam attempts for the admin (CLAUDE.md, 2026-12-29: typing ten answers on
// every new preview took too long). The admin fills an attempt with one tap, hands it in and
// evaluates it: the whole path is tested, with answers whose expected scores are known.
// Loaded only for the admin (AdminFill.tsx is a lazy chunk), like the scoring test set.
//
// Two kinds per set:
// - the set's own model answers (built from the set data, any set): should score close to full marks;
// - a written attempt with deliberate errors (here, for sets that have one), with the expected
//   score per task. The texts are the ones first given in the chat on 2026-12-28.
import type { SchrijfSet } from '../types';

export interface SampleAttempt {
  id: string;
  label: { tr: string; en: string };
  /** Expected total, as shown on the button. */
  expected: string;
  answers: Record<string, string>;
  /** Expected score and the reason, per task: for comparing with the report. */
  expect?: Record<string, string>;
}

const WITH_ERRORS: Record<string, SampleAttempt> = {
  'schrijven-examen-2025': {
    id: 'errors',
    label: { tr: 'Hatalı deneme', en: 'Attempt with errors' },
    expected: '≈ 46–52/58',
    answers: {
      sw_b2_2025_01: 'je voor het donker weer beneden bent.',
      sw_b2_2025_02: 'ik kan niet meer op woensdagavond naar de les komen en daarom wil ik mijn lidmaatschap stoppen.',
      sw_b2_2025_03: 'jullie op zaterdag 5 april willen helpen met het opknappen van het tuin.',
      sw_b2_2025_04: 'volgend jaar twintig elektrische vrachtwagens te kopen.',
      sw_b2_2025_05: 'Mijn moeder lag in april vier weken in het ziekenhuis en ik zorgt in die tijd elke dag voor haar.',
      sw_b2_2025_06: 'het nieuwe systeem start op maandag 3 maart',
      sw_b2_2025_07: "Wel staat er op de meeste dia's veel te veel tekst, waardoor je ze achter in de zaal niet goed kunt lezen.",
      sw_b2_2025_08: [
        'U wilde weten wat onze werknemers van twee thuiswerkdagen per week vinden. Daarom heb ik vorige maand een korte vragenlijst naar alle medewerkers gestuurd. In totaal hebben 120 werknemers meegedaan.',
        'Meer dan de helft (61 procent) wil graag twee dagen per week thuiswerken. Zij noemen vooral dat ze minder reistijt hebben en dat ze thuis rustieger kunnen werken. Ongeveer een kwart is tegen. Zij zijn bang dat ze minder contact hebben met hun collegas en ze hebben thuis geen goede werkplek. De rest weet het nog niet.',
        'Mijn adviez is om de twee thuiswerkdagen in te voeren en de medewerkers te helpen met een goede werkplek thuis.',
      ].join('\n\n'),
      sw_b2_2025_09: [
        'Ik begrijp goed wat je bedoelt. Een hele week alleen achter je laptop is niet leuk. Toch zijn er redenen waarom er steeds meer online colleges zijn. Ten eerste zijn er veel meer studenten dan vroeger en zijn de collegezalen te klein. Ten tweede is online lesgeven goedkoper voor de universiteit.',
        'Een voordeel van online colleges is dat je ze later nog een keer kunt bekijken. Een nadeel is dat je je medestudenten bijna nooit ziet. Zelf vind ik online onderwijs eigenlijk niet zo goed. Ik leer veel meer als ik in de zaal zit, omdat ik dan beter oplet. Bovendien kan ik na het college meteen een vraag stellen aan de docent. Daarom hoop ik dat de meeste colleges weer op de campus komen.',
      ].join('\n\n'),
      sw_b2_2025_10: [
        'Ik werk op de afdeling Communicatie van papierfabriek Hoogland. Ons bedrijf maakt van oud papier nieuw papier. Veel inwoners weten niet wat er met hun oude kranten gebeurt. Daarom schrijf ik dit artikel.',
        'Oud papier recyclen is belangrijk. Ten eerste hoeven we dan minder bomen te kappen. Ten tweede kost het veel minder energie dan nieuw papier maken van hout.',
        'Hoe werkt het? Eerst gooit u uw oud papier in de blauwe papiercontainer. Daarna haalt een vuilniswagen het papier op en brengt het naar de fabriek. Daar worden het papier gesorteerd en halen we het plastic eruit. Vervolgens mengen we het papier met water, zodat er een pap ontstaat. Dan halen we de inkt eruit en persen we het water weg. Daarna droogt het papier op hete rollen. De grote rollen nieuw papier gaat met een vrachtwagen naar de drukkerij. Daar maken ze er weer een krant van, die u thuis aan de keukentafel leest.',
      ].join('\n\n'),
    },
    expect: {
      sw_b2_2025_01: '2/2',
      sw_b2_2025_02: '1/2: after "Hierdoor" the verb comes first ("kan ik"); the inversion asked is missing',
      sw_b2_2025_03: '2/2: "het tuin" is a de/het slip, no points',
      sw_b2_2025_04: '2/2',
      sw_b2_2025_05: '1/2: "ik zorgt" (should be "ik zorgde")',
      sw_b2_2025_06: '2/2: capital and full stop missing, no points in tasks 1-7',
      sw_b2_2025_07: '2/2',
      sw_b2_2025_08: '8-9/10: four spelling slips (reistijt, rustieger, collegas, adviez) → spelling 0; content complete',
      sw_b2_2025_09: '12-15/17: part 3 (the future) left out on purpose → adequaatheid at most 3; "als" = when is correct',
      sw_b2_2025_10: '14-16/17: all nine steps; two grammar slips ("worden het papier", "rollen … gaat")',
    },
  },
};

/** The attempts the admin can fill for a set: its model answers, plus one with errors if there is one. */
export function sampleAttempts(set: SchrijfSet): SampleAttempt[] {
  const model: SampleAttempt = {
    id: 'model',
    label: { tr: 'Model cevaplar', en: 'Model answers' },
    expected: '≈ 55–58/58',
    answers: Object.fromEntries(set.tasks.map((t) => [t.id, t.modelAnswer])),
  };
  const withErrors = WITH_ERRORS[set.key];
  return withErrors ? [withErrors, model] : [model];
}
