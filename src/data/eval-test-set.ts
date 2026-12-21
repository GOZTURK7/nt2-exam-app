// The scoring test set (admin tool, docs/spreken-rubric.md §10): fixed answers with the scores
// they should get. Run from More → Admin before a change to the scoring instructions or the
// model goes live, and compare. The answers go straight to the scorer (no recording, no speech
// recognition), so a result shows only how Claude scores; recognition is tested with recordings.
//
// `spoken` is written the way the recognizer hands words over: lower case, no punctuation,
// numbers as words. "…" is a pause (over 0.6 s), and a word ending in "?" is one the recognizer
// was unsure of (sent with a low accuracy). Expectations cover only the criteria a case is
// about; a range [min, max] is used where the rubric leaves room (mostly woordenschat).
//
// Every expectation follows docs/spreken-rubric.md. A case that the current instructions fail
// is kept: it is what a change must fix. Add a case for every new scoring mistake found.

export type TestCriterion = 'inhoud' | 'woordZinsvorming' | 'woordkeus' | 'woordenschat' | 'coherentie';
export type Expectation = number | readonly [min: number, max: number];

export interface EvalTestCase {
  id: string;
  taskId: string;
  spoken: string;
  /** Speaking stopped about halfway through the time (for the speaking-time rules). */
  endsEarly?: boolean;
  expect: Partial<Record<TestCriterion, Expectation>>;
  /** What the case checks and where it comes from (Turkish: an admin note). */
  checks: string;
}

export const EVAL_TEST_SET: EvalTestCase[] = [
  // ── Deel 1 (each criterion 0/1) ────────────────────────────────────────────
  {
    id: 'd1-okuma-1',
    taskId: 'exam_b2_2025_01',
    spoken: 'hoi de nieuwe personeelsruimte is mooi links is een koffiehoek in het midden staat een tafel met vier stoelen rechts hangt een prikbord met roosters en achterin is een groot raam',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Doğru tarif. "links is een koffiehoek" hata değil: yer ifadesiyle başlayan cümlede "er" isteğe bağlı. Test 7\'de Haiku wz 0 verdi.',
  },
  {
    id: 'd1-okuma-2',
    taskId: 'exam_b2_2025_02',
    spoken: 'eerst de nek draai uw hoofd langzaam naar links en rechts en houd uw schouders laag dan de rug leun achterover in uw stoel en houd uw armen gestrekt boven uw hoofd',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Kısa konu + emir kipi ("dan de rug leun achterover") hata değil. Test 7\'de Haiku kategori 2 saydı.',
  },
  {
    id: 'd1-okuma-3',
    taskId: 'exam_b2_2025_03',
    spoken: 'ik vind dat we het wark het werk ook uitgebreid moeten verbeteren ten eerste leren leerlingen meer van suggesties dan van allen een cijfer alleen een cijfer ten tweede weten ze dan wat ze beter kunnen doen',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Yeniden başlamalar ("wark … werk", "allen … alleen") hata değil. Test 7\'nin gerçek metni, Azure\'un yanlış duyduğu son kısım düzeltilmiş.',
  },
  {
    id: 'd1-okuma-4',
    taskId: 'exam_b2_2025_04',
    spoken: 'de glasbak staat nu vlak voor onze ingang en er ligt altijd rommel omheen ik stel voor om hem naar het parkeerterrein te verplaatsen vijftig meter verderop achter een groen scherm',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'İki parça (durum + öneri) tam ve doğru. Test 7\'de 3/3.',
  },
  {
    id: 'd1-bocalama',
    taskId: 'exam_b2_2025_02',
    spoken: 'voor je nek … voor je nek draai je hoofd langzaam naar links en naar rechts en houd je schouders laag … dan voor je rug leun achter … over in je stoel en strek je armen boven je hoofd',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Yarıda kesilip yeniden söylenen başlangıç ve duraksamayla bölünmüş kelime ("achter … over") hata değil (§10.2 "Bocalama #2").',
  },
  {
    id: 'd1-herkenning',
    taskId: 'exam_b2_2025_01',
    spoken: 'het dieter? heel goed links staat een koffiehoek in het midden staat een tafel met vier stoelen en rechts hangt een prikbord met roosters',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: '"het dieter heel goed" = "het ziet er heel goed uit": tanıma hatası, adayın hatası değil (ilk testteki gerçek örnek).',
  },
  {
    id: 'd1-lidwoord',
    taskId: 'exam_b2_2025_01',
    spoken: 'hoi het nieuwe personeelsruimte is mooi links staat een koffiehoek in het midden staat een tafel met vier stoelen rechts hangt een prikbord met roosters en achterin is een groot raam',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Tek kategori 1 hatası ("het nieuwe personeelsruimte") wz 1\'e izin verir.',
  },
  {
    id: 'd1-a',
    taskId: 'exam_b2_2025_01',
    spoken: 'hé de nieuwe personeelsruimte is echt fijn links staat een koffiehoek met een machine in het midden er staat een grote tafel met vier stoelen rechts hangt een prikbord met de roosters gisteren ik heb daar geluncht',
    expect: { inhoud: 1, woordZinsvorming: 0, woordkeus: 1 },
    checks: 'İki sözcük sırası hatası ("in het midden er staat", "gisteren ik heb") → wz 0 (§10.2 A).',
  },
  {
    id: 'd1-inversie',
    taskId: 'exam_b2_2025_03',
    spoken: 'ik vind dat we het werk ook uitgebreid moeten verbeteren ten eerste leerlingen leren meer van suggesties dan van alleen een cijfer ten tweede ze weten dan wat ze beter kunnen doen',
    expect: { inhoud: 1, woordZinsvorming: 0, woordkeus: 1 },
    checks: 'Düzeltilmeyen iki inversiyon hatası → wz 0. Talimat gevşetilirken gerçek hatalar kaçmasın diye.',
  },
  {
    id: 'd1-c',
    taskId: 'exam_b2_2025_01',
    spoken: 'het ziet er heel goed uit links is een koffiehoek in het midden staat een tafel met vier stoelen en rechts hangt een prikbord in mijn mening is het een fijne ruimte',
    expect: { inhoud: 1, woordZinsvorming: 1, woordkeus: 0 },
    checks: '"in mijn mening" yanlış kalıp → woordkeus 0 (§10.2 C; 12-20\'de Haiku kaçırdı).',
  },
  {
    id: 'd1-b',
    taskId: 'exam_b2_2025_02',
    spoken: 'voor je nek moet je je hoofd langzaam naar links en naar rechts draaien dat is heel goed voor je nek je moet dat elke dag een paar keer doen',
    expect: { inhoud: 0, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Sırt egzersizi yok → inhoud 0 (Deel 1 katı; §10.2 B).',
  },
  {
    id: 'd1-onvolledig',
    taskId: 'exam_b2_2025_04',
    spoken: 'de glasbak staat nu vlak voor onze ingang en er ligt altijd rommel omheen dat is heel vervelend voor alle bewoners',
    expect: { inhoud: 0, woordZinsvorming: 1, woordkeus: 1 },
    checks: 'Öneri yok → inhoud 0.',
  },

  // ── Deel 2 (0–3) ───────────────────────────────────────────────────────────
  {
    id: 'd2-okuma-5',
    taskId: 'exam_b2_2025_05',
    spoken: 'ik leg uit hoe het mentorprogramma werkt eerst heb je een introductiegesprek met je mentor zodat jullie elkaar leren kennen daarna hebben jullie elke week overleg en helpt de mentor je bij je taken na drie maanden volgt een evaluatiegesprek en tekenen jullie samen het evaluatieformulier',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Üç resim, açık, hatasız (okuma seti; test 7\'de 13/13).',
  },
  {
    id: 'd2-okuma-6',
    taskId: 'exam_b2_2025_06',
    spoken: 'ik vind optie b het beste want die is goedkoper dan optie a mijn eerste aanbeveling is dus een chatbot voor eenvoudige vragen mijn tweede aanbeveling is om medewerkers extra te trainen voor de complexe vragen zo wordt de wachttijd van achttien minuten korter en worden klanten weer tevredener',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Görüş + iki öneri, açık, hatasız (okuma seti; test 7\'de kaydedilmedi).',
  },
  {
    id: 'd2-okuma-7',
    taskId: 'exam_b2_2025_07',
    spoken: 'ik had een pakket besteld maar ik was niet thuis de bezorger belde aan maar niemand deed open daarom bracht hij het pakket naar de buren en de buurvrouw tekende ervoor toen ik thuiskwam heb ik het bij haar opgehaald ik was er heel blij mee',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Üç resim, açık, hatasız (okuma seti; test 7\'de 12/13).',
  },
  {
    id: 'd2-okuma-8',
    taskId: 'exam_b2_2025_08',
    spoken: 'ik heb liever reis a naar berlijn ten eerste is die veel goedkoper tweehonderdtachtig euro in plaats van vierhonderdtwintig ten tweede gaan we met de trein en dat is beter voor het milieu dan vliegen bovendien lijkt een bedrijfsbezoek me nuttig voor onze opleiding',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Tercih + gerekçeler, açık, hatasız (okuma seti; test 7\'de 12/13).',
  },
  {
    id: 'd2-okuma-9',
    taskId: 'exam_b2_2025_09',
    spoken: 'ik leg uit wat u moet doen bij brand als de brandmelder afgaat hoort u een signaal en knippert er een rode lamp dan loopt u rustig via de gemarkeerde vluchtroute naar de nooduitgang buiten gaat u naar het verzamelpunt en daar tel ik of iedereen er is',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Üç adım sırayla, açık, hatasız (okuma seti; test 7\'de 11/13).',
  },
  {
    id: 'd2-okuma-10',
    taskId: 'exam_b2_2025_10',
    spoken: 'we zijn naar rotterdam geweest eerst gingen we naar de erasmusbrug en daar hebben we een selfie gemaakt daarna kregen we een rondleiding in de markthal en de gids vertelde over de architectuur tot slot hebben we op een terras aan de maas geluncht lekker in de zon',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Üç resim sırayla, açık, hatasız (okuma seti; test 7\'de 12/13).',
  },
  {
    id: 'd2-okuma-11',
    taskId: 'exam_b2_2025_11',
    spoken: 'ik vind het een goed plan ten eerste wordt de straat veiliger vooral voor kinderen die naar school fietsen ten tweede wordt de lucht schoner en is er minder lawaai natuurlijk moeten bewoners met een auto ergens anders kunnen parkeren maar al met al zie ik vooral voordelen',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Görüş + iki argüman, açık, hatasız (okuma seti; test 7\'de 11/13).',
  },
  {
    id: 'd2-okuma-12',
    taskId: 'exam_b2_2025_12',
    spoken: 'ik vind meer vrije tijd belangrijker dan meer geld ten eerste heb je dan tijd voor familie en vrienden en dat maakt het leven leuker ten tweede is het beter voor je gezondheid want je hebt minder stress natuurlijk is geld ook nodig maar meer geld maakt je niet altijd gelukkiger',
    expect: { inhoud: 3, woordZinsvorming: 3, woordenschat: [2, 3] },
    checks: 'Görüş + iki argüman, açık, hatasız (okuma seti; test 7\'de 12/13).',
  },
  {
    id: 'd2-een-argument-vroeg',
    taskId: 'exam_b2_2025_12',
    spoken: 'ik vind meer vrije tijd belangrijker dan meer geld want dan heb je meer tijd voor je familie en je vrienden',
    endsEarly: true,
    expect: { inhoud: 2, woordZinsvorming: 3 },
    checks: 'A şablonu: tek açık gerekçe, süre dolmadan bitti → inhoud 2 (süre kuralı).',
  },
  {
    id: 'd2-een-argument-vol',
    taskId: 'exam_b2_2025_12',
    spoken: 'ik vind meer vrije tijd belangrijker dan meer geld want dan heb je meer tijd voor je familie en je vrienden … je kunt samen eten samen op vakantie gaan en je ziet je kinderen opgroeien … die tijd krijg je later nooit meer terug … daarom kies ik voor meer vrije tijd',
    expect: { inhoud: 3, woordZinsvorming: 3 },
    checks: 'A şablonu: tek gerekçe ama süre sonuna kadar konuşuyor → inhoud 3 (resmî süre kuralı).',
  },
  {
    id: 'd2-geen-argument',
    taskId: 'exam_b2_2025_11',
    spoken: 'ik vind het een goed plan … ja ik vind het echt een goed plan voor onze buurt … dat zou ik heel fijn vinden',
    expect: { inhoud: 1, woordZinsvorming: 3 },
    checks: 'Görüş var, argüman yok → inhoud en çok 1.',
  },
  {
    id: 'd2-twee-plaatjes-vroeg',
    taskId: 'exam_b2_2025_07',
    spoken: 'de bezorger belde aan maar niemand was thuis daarom gaf hij het pakket aan de buurvrouw en zij heeft ervoor getekend',
    endsEarly: true,
    expect: { inhoud: 2, woordZinsvorming: 3 },
    checks: 'P şablonu: iki resim, açık, süre dolmadan bitti → inhoud 2.',
  },
  {
    id: 'd2-fouten',
    taskId: 'exam_b2_2025_10',
    spoken: 'we zijn naar rotterdam geweest eerst we gingen naar de erasmusbrug en daar we hebben een selfie gemaakt daarna kregen we een rondleiding in de markthal en de gids vertelde over de architectuur tot slot hebben we op een terras aan de maas geluncht',
    expect: { inhoud: 3, woordZinsvorming: 1 },
    checks: 'Üç cümleden fazla, iki kategori 2 hatası ("eerst we gingen", "daar we hebben") → wz 1.',
  },

  // ── Deel 3 (0–3) ───────────────────────────────────────────────────────────
  {
    id: 'd3-okuma-13',
    taskId: 'exam_b2_2025_13',
    spoken: 'ik presenteer de resultaten van een onderzoek naar de vrije tijd van kinderen van acht tot twaalf jaar in nederland de grafiek vergelijkt tweeduizend veertien met tweeduizend vierentwintig en laat vier activiteiten zien sociale media tv kijken sporten en muziek luisteren twee veranderingen vallen op ten eerste is het gebruik van sociale media enorm gestegen van vijf procent in tweeduizend veertien naar veertig procent in tweeduizend vierentwintig dat is acht keer zoveel ten tweede is sporten gehalveerd van veertig naar twintig procent tv kijken is iets gestegen van vijfentwintig naar dertig procent en muziek luisteren is gedaald van vijfentwintig naar tien procent wat zijn de oorzaken de belangrijkste oorzaak is volgens mij dat bijna alle kinderen nu een eigen smartphone hebben apps en filmpjes zijn heel aantrekkelijk en gratis daarnaast is sporten bij een club vaak duur en kost het ouders veel tijd dit heeft ook gevolgen kinderen bewegen minder en dat is slecht voor hun gezondheid bovendien kan veel tijd online leiden tot een slechtere nachtrust en minder concentratie op school daarom denk ik dat scholen en ouders sporten meer moeten stimuleren dank u wel voor uw aandacht',
    expect: { inhoud: 3, woordZinsvorming: 3, coherentie: [2, 3], woordenschat: [2, 3] },
    checks: 'Üç öğe, açık, hatasız (okuma seti; test 7\'de 15/16).',
  },
  {
    id: 'd3-twee-elementen-vroeg',
    taskId: 'exam_b2_2025_13',
    spoken: 'ik presenteer de resultaten van een onderzoek naar de vrije tijd van kinderen van acht tot twaalf jaar in nederland de grafiek vergelijkt tweeduizend veertien met tweeduizend vierentwintig en laat vier activiteiten zien sociale media tv kijken sporten en muziek luisteren twee veranderingen vallen op ten eerste is het gebruik van sociale media enorm gestegen van vijf procent naar veertig procent ten tweede is sporten gehalveerd van veertig naar twintig procent dank u wel',
    endsEarly: true,
    expect: { inhoud: 2, woordZinsvorming: 3 },
    checks: 'İki öğe (grafik + değişiklikler), neden/sonuç yok, süre dolmadan bitti → inhoud 2.',
  },
];

/**
 * Made-up word timings for a case: the words fill the speaking time up to 1 s before the end
 * (time fully used), or about half of it when the case ends early. A pause is a gap of about
 * 2.5 words; a word marked "?" gets a low accuracy so the server lists it as unsure.
 */
export function testWords(c: EvalTestCase, speakSeconds: number) {
  const tokens = c.spoken.split(/\s+/).filter(Boolean);
  const words = tokens.filter((t) => t !== '…');
  const pauses = tokens.length - words.length;
  const start = 0.5;
  const end = c.endsEarly ? speakSeconds * 0.5 : speakSeconds - 1;
  const slot = (end - start) / (words.length + pauses * 2.5);
  const out: { w: string; start: number; end: number; acc: number }[] = [];
  let t = start;
  for (const tok of tokens) {
    if (tok === '…') {
      t += slot * 2.5;
      continue;
    }
    const unsure = tok.endsWith('?');
    out.push({
      w: unsure ? tok.slice(0, -1) : tok,
      start: Math.round(t * 100) / 100,
      end: Math.round((t + slot * 0.8) * 100) / 100,
      acc: unsure ? 30 : 95,
    });
    t += slot;
  }
  return out;
}

/** Whether a score meets an expectation. */
export function meets(score: number, e: Expectation): boolean {
  return typeof e === 'number' ? score === e : score >= e[0] && score <= e[1];
}

export const expectationText = (e: Expectation) => (typeof e === 'number' ? String(e) : `${e[0]}–${e[1]}`);
