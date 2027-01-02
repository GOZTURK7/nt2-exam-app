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

  // ── Examen 2024 ────────────────────────────────────────────────────────────
  sw_b2_2024_01: {
    functie: 'Een mededeling doen die volgt uit het feit dat de winkel tijdens de verbouwing open kon blijven dankzij de medewerkers (bijvoorbeeld een beloning of een bedankje).',
    constructie: 'inversie',
    nb: 'Na "Daarom" volgt direct de persoonsvorm. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_02: {
    functie: 'Een voorwaarde noemen waaronder de verhuurder de kat in huis goedvindt.',
    constructie: 'bijzin',
    nb: 'Na "op voorwaarde dat": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_03: {
    functie: 'Het doel noemen van de afspraak met Ruud over het afscheid van Ans (bijvoorbeeld samen een cadeau kiezen).',
    constructie: 'te-infinitief',
    nb: 'Het antwoord maakt de zin na "om" af met "te" + infinitief. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_04: {
    functie: 'Een tegenstelling beschrijven met het feit dat de schrijver al maanden veel traint en goed op het eten let (bijvoorbeeld: de schrijver wordt niet sneller).',
    constructie: 'inversie',
    nb: 'Na "Toch" volgt direct de persoonsvorm. Een forumbericht hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_05: {
    functie: 'Fatima iets vragen over het cursusgeld dat nog niet betaald is (bijvoorbeeld het bedrag op tijd overmaken).',
    constructie: null,
    nb: '"Zonder betaling" in de volgende zin sluit aan bij dit verzoek. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_06: {
    functie: 'Een probleem met het trainingsrooster beschrijven.',
    constructie: null,
    nb: '"dat" in de volgende zin verwijst naar dit probleem: het moet een probleem in het rooster zijn dat de trainers samen kunnen oplossen. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_07: {
    functie: 'Een voordeel noemen van het groepshuis op Texel.',
    constructie: null,
    nb: '"Bovendien" in de volgende zin laat zien dat hier al een voordeel staat. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2024_08: {
    doel: 'Wijkbewoners zo enthousiast maken dat ze zich als vrijwilliger opgeven voor de opruimochtenden, in een bericht voor de wijkkrant.',
    onderdelen: [
      'De aanleiding van het bericht.',
      'Informatie over de wijkvereniging zelf (bijvoorbeeld aantal leden, activiteiten; mag verzonnen zijn).',
      'De plaats en de datum van elke opruimochtend, en wat de vrijwilligers die ochtend doen (mag verzonnen zijn).',
      'Redenen om mee te helpen, en hoe bewoners zich kunnen opgeven (mag verzonnen zijn).',
    ],
    nb: 'Het bericht is voor alle wijkbewoners: de schrijver mag de lezers met u of met je aanspreken.',
    status: 'approved',
  },
  sw_b2_2024_09: {
    doel: 'De leden laten zien dat er dringend iets moet gebeuren om de padden op hun tocht te beschermen, in een artikel voor de nieuwsbrief.',
    onderdelen: [
      'Deel 1: hoe de vereniging denkt over wat er met de padden gebeurt (mag verzonnen zijn), en de tocht van het bos naar de vijver met de gevaren onderweg, met de hele afbeelding.',
      'Deel 2: minimaal twee maatregelen die de padden beschermen, en wat de leden zelf kunnen doen om de vereniging te helpen (mag verzonnen zijn).',
    ],
    materiaal: 'Afbeelding (kaartje): in maart lopen de padden \'s avonds van het bos naar de vijver. Drie gevaren onderweg: 1 een drukke weg waar auto\'s padden overrijden; 2 hoge stoepranden waar ze niet overheen kunnen, en een put in de straat waar ze in vallen; 3 vies water in de vijver doordat er water van een akker in stroomt. "De hele afbeelding": de tocht en alle drie de gevaren staan in de tekst. De afbeelding komt niet bij de tekst.',
    status: 'approved',
  },
  sw_b2_2024_10: {
    doel: 'De directie laten weten hoe de nieuwe medewerkers de inwerkweek hebben ervaren en wat er beter kan.',
    onderdelen: [
      'Deel 1: waarom het verslag er is, wat de schrijver wilde weten en hoe dat is onderzocht (mag verzonnen zijn).',
      'Deel 2: minimaal twee onderdelen waar de nieuwe medewerkers tevreden over zijn en minimaal twee waar ze ontevreden over zijn, uit de tabel, en waarom ze er zo over denken (de uitleg mag verzonnen zijn).',
      'Deel 3: minimaal twee concrete verbeteringen voor volgend jaar (mag verzonnen zijn).',
    ],
    materiaal: 'Tabel met zeven onderdelen en een oordeel van ++ (zeer positief) tot -- (zeer negatief): rondleiding door het gebouw +/-, kennismaking met het eigen team ++, uitleg over het computersysteem --, meelopen met een ervaren collega +, informatiemap -, welkomstlunch met de directie +, eindgesprek met de leidinggevende -. De tabel komt niet bij de tekst: elk oordeel dat de schrijver gebruikt, staat in woorden in de tekst, met het onderdeel waar het over gaat. Een neutraal oordeel (+/-) telt niet als positief of negatief.',
    nb: 'Verslag voor de directie: formeel register (u).',
    status: 'approved',
  },

  // ── Examen 2023 ────────────────────────────────────────────────────────────
  sw_b2_2023_01: {
    functie: 'Een gevolg noemen van het sluiten van het zwembad van 1 tot en met 21 juli, voor de kinderen die op zwemles zitten (bijvoorbeeld: de zwemlessen gaan niet door).',
    constructie: 'bijzin',
    nb: 'Na "met als gevolg dat": persoonsvorm achteraan. "Die lessen" in de volgende zin sluit aan bij een gevolg voor de zwemlessen. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_02: {
    functie: 'Het doel noemen van het koppelen van elke nieuwe internationale student aan een Nederlandse buddy (bijvoorbeeld de student wegwijs maken, helpen contacten te leggen).',
    constructie: 'te-infinitief',
    nb: 'Het antwoord maakt de zin na "om" af met "te" + infinitief. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_03: {
    functie: 'Een tegenstelling beschrijven met het moeilijke jaar van de drukkerij (bijvoorbeeld: de medewerkers krijgen toch een kerstpakket, of het bedrijf heeft het jaar toch goed afgesloten).',
    constructie: 'inversie',
    nb: 'Na "Toch" volgt direct de persoonsvorm. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_04: {
    functie: 'Een tegenstelling beschrijven met het feit dat de meeste klanten bellen met een vraag over hun factuur (bijvoorbeeld: het antwoord staat al op de website).',
    constructie: 'bijzin',
    nb: 'Na "terwijl": persoonsvorm achteraan. "die informatie" in de volgende zin sluit aan bij informatie die klanten ook zonder te bellen kunnen vinden. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_05: {
    functie: 'Een voorstel doen voor de nachtdienst aan de receptie (bijvoorbeeld: om de beurt een week nachtdienst doen).',
    constructie: null,
    nb: '"dat" in de volgende zin ("Zou dat voor jullie haalbaar zijn?") verwijst naar dit voorstel: zonder voorstel past die zin nergens bij. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_06: {
    functie: 'Henk vragen om op de open dag iets over zijn bijen te doen voor de kinderen (bijvoorbeeld vertellen hoe hij bijen houdt, een bijenkast laten zien).',
    constructie: null,
    nb: '"Je hoeft niets voor te bereiden" in de volgende zin sluit aan bij een verzoek om mee te doen. Het verzoek mag een vraag zijn of een zin als "ik wil je vragen om …". De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_07: {
    functie: 'Een voorstel doen voor het probleem dat Sanne op de nieuwe datum al op een bruiloft fotografeert (bijvoorbeeld: een collega-fotograaf sturen).',
    constructie: null,
    nb: '"dat" in de volgende zin ("of dat zou lukken") verwijst naar dit voorstel. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2023_08: {
    doel: 'Medestudenten laten weten wat de schrijver vindt van een tentoonstelling over het leven van een bekende schilder(es), in een verslag voor de website van de studievereniging.',
    onderdelen: [
      'In welk museum de tentoonstelling is en over welke kunstenaar ze gaat (mag verzonnen zijn).',
      'Minimaal twee dingen uit het leven van de kunstenaar die de schrijver opvielen (mag verzonnen zijn).',
      'Minimaal één punt dat de schrijver goed vond aan de tentoonstelling en minimaal één punt dat minder goed was (mag verzonnen zijn).',
      'Een eindoordeel: of de medestudenten moeten gaan kijken, en waarom.',
    ],
    status: 'approved',
  },
  sw_b2_2023_09: {
    doel: 'De gemeente laten weten welke overlast de schrijver van de nieuwe padelbanen heeft, en de gemeente overhalen om maatregelen te nemen.',
    onderdelen: [
      'Deel 1: de aanleiding van de e-mail, waar de schrijver woont en sinds wanneer de overlast er is (mag verzonnen zijn).',
      'Deel 2: minimaal twee voorbeelden van overlast door de padelbanen, en wat die overlast met de schrijver doet (mag verzonnen zijn).',
      'Deel 3: wat de schrijver zelf al heeft gedaan om het probleem op te lossen, en waarom dat niet hielp (mag verzonnen zijn).',
      'Deel 4: de gemeente overhalen om maatregelen te nemen, met minimaal één voorstel (mag verzonnen zijn).',
    ],
    nb: 'Formele e-mail aan de gemeente (u).',
    status: 'approved',
  },
  sw_b2_2023_10: {
    doel: 'De manager informeren over het ledenonderzoek en haar overhalen om het sportcentrum op een aantal punten te verbeteren.',
    onderdelen: [
      'Deel 1: waarom het onderzoek is gedaan en hoe het is aangepakt (mag verzonnen zijn).',
      'Deel 2: minimaal drie belangrijke uitkomsten uit de tabel, elk met een korte toelichting (de toelichting mag verzonnen zijn).',
      'Deel 3: minimaal drie verbeteringen, elk met minimaal één argument (mag verzonnen zijn).',
    ],
    materiaal: 'Tabel met zeven uitspraken en het percentage leden dat het eens / oneens is: het personeel is vriendelijk en behulpzaam 92% / 8%; de kleedkamers zijn schoon 38% / 62%; er zijn genoeg fitnesstoestellen, ook in de drukke uren 44% / 56%; de groepslessen zijn leuk en afwisselend 81% / 19%; de openingstijden passen 57% / 43%; het abonnement is niet te duur 29% / 71%; je kunt makkelijk parkeren 66% / 34%. De tabel komt niet bij de tekst: elke uitkomst die de schrijver gebruikt, staat in woorden in de tekst, met de uitspraak waar ze over gaat. Een exact percentage is niet nodig, maar wat de leden vinden moet duidelijk zijn.',
    nb: 'Verslag aan de manager: formeel register (u). De verbeteringen hoeven niet uit de tabel te komen.',
    status: 'approved',
  },

  // ── Examen 2022 ────────────────────────────────────────────────────────────
  sw_b2_2022_01: {
    functie: 'Een reden geven waarom de schrijver de nieuwe tuin door een vakman wil laten aanleggen (bijvoorbeeld: zelf geen verstand van tuinen of geen tijd hebben).',
    constructie: 'bijzin',
    nb: 'Na "aangezien": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2022_02: {
    functie: 'Vertellen wat er op het feest na de quiz gebeurt: het volgende onderdeel van het programma.',
    constructie: 'inversie',
    nb: 'Na "Daarna" volgt direct de persoonsvorm.',
    status: 'approved',
  },
  sw_b2_2022_03: {
    functie: 'Het doel noemen van het besluit om de binnenstad overdag autovrij te maken (bijvoorbeeld het centrum veiliger, rustiger of schoner maken).',
    constructie: 'te-infinitief',
    nb: 'Het antwoord maakt de zin na "met de bedoeling om" af met "te" + infinitief.',
    status: 'approved',
  },
  sw_b2_2022_04: {
    functie: 'Een toegeving: iets noemen waardoor het geld er eigenlijk al had moeten zijn (bijvoorbeeld: de tien werkdagen zijn al voorbij, of de schrijver heeft al gebeld).',
    constructie: 'bijzin',
    nb: 'Na "hoewel": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2022_05: {
    functie: 'Informatie geven over wat bezoekers op een publieksavond van de sterrenwacht doen of te horen krijgen.',
    constructie: null,
    nb: '"Bovendien … daarna" in de volgende zin laat zien dat hier al een onderdeel van de avond staat.',
    status: 'approved',
  },
  sw_b2_2022_06: {
    functie: 'Een voorstel doen voor een eerste stap van de nieuwe ouderraad (bijvoorbeeld samen afspreken om de taken te verdelen).',
    constructie: null,
    nb: '"Dan weet iedereen meteen wat hij moet doen" in de volgende zin verwijst naar dit voorstel. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2022_07: {
    functie: 'Een eerste voordeel noemen van de zelfservicezuilen voor de bezoekers van de bibliotheek.',
    constructie: null,
    nb: '"2) Bovendien" in de volgende zin laat zien dat hier het eerste voordeel staat. Het moet een ander voordeel zijn dan het tweede (niet in de rij voor de balie staan).',
    status: 'approved',
  },
  sw_b2_2022_08: {
    doel: 'De stichting overhalen om de muziekvereniging geld te geven voor de festivalreis van het jeugdorkest.',
    onderdelen: [
      'Waarom de schrijver de stichting schrijft.',
      'Waar de reis naartoe gaat, en kort wat het orkest daar doet (mag verzonnen zijn).',
      'Minimaal twee redenen waarom het orkest voor dit festival kiest (mag verzonnen zijn).',
      'Minimaal één argument waarom de vereniging de bijdrage verdient (mag verzonnen zijn).',
    ],
    nb: 'Formele brief aan een stichting (u).',
    status: 'approved',
  },
  sw_b2_2022_09: {
    doel: 'Bezoekers van de website vertellen wat het bedrijf doet, en hoe het ijs wordt gemaakt en bij de klanten komt.',
    onderdelen: [
      'Deel 1: wat het bedrijf doet, voor wie, en welke soorten ijs het maakt (mag verzonnen zijn).',
      'Deel 2: hoe het ijs wordt gemaakt en bij de klanten komt, met elke stap van de afbeelding.',
    ],
    materiaal: 'Afbeelding (schema) met elf stappen: 1 verse melk van de boer, 2 mengen met room en suiker, 3 verhitten, 4 afkoelen, 5 smaak toevoegen, 6 bevriezen, 7 in bakjes vullen, 8 bewaren in de vriescel, 9 vervoer met de koelwagen, 10 naar ijssalons en naar strandpaviljoens, 11 de klanten. "Elke stap": alle stappen staan in de tekst. De afbeelding komt niet bij de tekst.',
    status: 'approved',
  },
  sw_b2_2022_10: {
    doel: 'Scholieren informeren over de opleiding Bos- en natuurbeheer en hen overhalen om voor deze opleiding aan Hogeschool Veldwijk te kiezen.',
    onderdelen: [
      'Deel 1: minimaal twee redenen om de opleiding Bos- en natuurbeheer te kiezen en minimaal twee redenen om voor Hogeschool Veldwijk te kiezen (mag verzonnen zijn).',
      'Deel 2: meer informatie over de opleiding, wat je in de opleiding leert, en minimaal twee beroepen na de opleiding (mag verzonnen zijn).',
    ],
    nb: 'Folder voor scholieren: de schrijver mag de lezers met je of met u aanspreken. De voorbeelden in deel 2 (diploma, duur, lessen) zijn voorbeelden: niet alle drie hoeven erin.',
    status: 'approved',
  },

  // ── Examen 2021 ────────────────────────────────────────────────────────────
  sw_b2_2021_01: {
    functie: 'Een instructie: zeggen wat leden bij het aanmelden voor het toernooi moeten doen (bijvoorbeeld hun niveau invullen of het inschrijfgeld betalen).',
    constructie: 'te-infinitief',
    nb: 'Het antwoord maakt de zin na "Vergeet … niet om" af met "te" + infinitief.',
    status: 'approved',
  },
  sw_b2_2021_02: {
    functie: 'Nog een eis noemen die de brasserie aan de nieuwe kok stelt (een vaardigheid, een eigenschap of wanneer de kok kan werken).',
    constructie: 'inversie',
    nb: 'Na "Daarnaast" volgt direct de persoonsvorm.',
    status: 'approved',
  },
  sw_b2_2021_03: {
    functie: 'Een voorstel doen waarmee de schrijver en Sanne allebei vakantie kunnen hebben, terwijl er toch altijd een van hen op de afdeling is (bijvoorbeeld elk één van de twee weken).',
    constructie: 'bijzin',
    nb: 'Na "Ik wil voorstellen dat": persoonsvorm achteraan. De zin erna ("Dan is er de hele zomer iemand van ons op de afdeling") laat zien dat het voorstel het probleem van de planning oplost; een voorstel waarbij niemand op de afdeling is, past niet.',
    status: 'approved',
  },
  sw_b2_2021_04: {
    functie: 'Een toegeving: zeggen waarom de bus misschien pas na 18.00 uur terug is (bijvoorbeeld door de drukte op de weg).',
    constructie: 'bijzin',
    nb: 'Na "hoewel": persoonsvorm achteraan. De zinnen erna (met de trein naar huis) laten zien dat het later kan worden. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2021_05: {
    functie: 'Een verzoek: Ahmed vragen om op de reparatiemiddag elektrische apparaten te repareren.',
    constructie: null,
    nb: 'De zin erna ("Laat je het me voor 1 maart weten?") laat zien dat hier een vraag of verzoek staat. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2021_06: {
    functie: 'Een reden geven waarom kinderen beter lopend of op de fiets naar school kunnen komen.',
    constructie: null,
    nb: '"Bovendien" in de volgende zin laat zien dat hier al een reden staat. Het moet een andere reden zijn dan de veiligheid rond de school (die staat in de volgende zin).',
    status: 'approved',
  },
  sw_b2_2021_07: {
    functie: 'Meedelen wat er met het concert gebeurt: het wordt verplaatst naar een andere datum (en eventueel naar een andere zaal).',
    constructie: null,
    nb: 'De zin erna ("Zodra we een nieuwe datum hebben…") verwijst naar deze mededeling. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_2021_08: {
    doel: 'De collega\'s informeren over de taakverdeling op de sportdag.',
    onderdelen: [
      'De reden van de e-mail.',
      'Minimaal één reden waarom de sportdag veel betekent voor de school, zodat iedereen zich er goed voor inzet (mag verzonnen zijn).',
      'De onderdelen uit de tabel en wie elk onderdeel begeleidt, met bij elk onderdeel minimaal één punt om extra op te letten (mag verzonnen zijn).',
      'Wat een collega kan doen als hij of zij liever een andere taak heeft (mag verzonnen zijn).',
    ],
    materiaal: 'Tabel met vijf onderdelen: estafette groep 3 tot en met 5 (grasveld achter de school, Bas); touwtrekken en zaklopen (schoolplein, Fatima en Johan); EHBO-post (gymzaal, Linda); water en fruit uitdelen (kantine, Mehmet); prijsuitreiking (podium bij de hoofdingang, Joyce). De tabel staat onder de e-mail: de plekken hoeven niet in de tekst, maar elk onderdeel, wie het begeleidt en minimaal één aandachtspunt per onderdeel wel.',
    nb: 'E-mail aan collega\'s: je of u mogen allebei. De opdracht noemt geen aantal woorden.',
    status: 'approved',
  },
  sw_b2_2021_09: {
    doel: 'Andere fietsers informeren over de fietsreis en hen overtuigen van het oordeel van de schrijver.',
    onderdelen: [
      'Deel 1: waarom de schrijver voor deze reis koos, en een beschrijving van de hotels, de service van de reisorganisatie en de route (mag verzonnen zijn).',
      'Deel 2: het oordeel van de schrijver over de reis, met minimaal twee argumenten voor of tegen de reis (mag verzonnen zijn).',
    ],
    nb: 'De argumenten mogen voor, tegen of gemengd zijn. Recensie op een website: je of u mogen allebei.',
    status: 'approved',
  },
  sw_b2_2021_10: {
    doel: 'Tweedejaars studenten advies geven over hoe ze het best een stageplek kunnen zoeken.',
    onderdelen: [
      'Deel 1: een inleiding (waar de tekst over gaat), waarom een goede stageplek belangrijk is, en waarom het zoeken soms lastig is (mag verzonnen zijn).',
      'Deel 2: de stappen van de afbeelding in de goede volgorde, met bij elke stap wat een student moet doen.',
    ],
    materiaal: 'Afbeelding met vier stappen: 1 "Wat wil je leren?" (leerdoelen, interesses); 2 "Zoek plekken" (stagebank, zorginstellingen, tips van ouderejaars); 3 "Maak kennis" (kennismakingsgesprek, rondleiding); 4 "Leg het vast!" (stageovereenkomst). De afbeelding staat naast de tekst: de tekst moet erbij aansluiten, en elke stap staat in de tekst, met wat de student bij die stap doet.',
    nb: 'Gids voor studenten: de schrijver mag de lezers met je of met u aanspreken.',
    status: 'approved',
  },

  // ── Proefexamen 6 (old voorbeeldexamens 2012–2017, 2026-12-31) ─────────────
  sw_b2_p6_01: {
    functie: 'Een toegeving: iets noemen wat tegen het besluit pleit (bijvoorbeeld dat er in de winter weinig mensen met de pont gaan, of dat het veel geld kost).',
    constructie: 'bijzin',
    nb: 'Na "ondanks het feit dat": persoonsvorm achteraan. Het antwoord moet iets noemen wat tegen het besluit pleit; een reden vóór het besluit past niet bij "ondanks".',
    status: 'approved',
  },
  sw_b2_p6_02: {
    functie: 'Een gevolg: een maatregel die de directeur neemt omdat er pallets zijn omgevallen (bijvoorbeeld een regel over hoe hoog pallets gestapeld mogen worden).',
    constructie: 'inversie',
    nb: 'Na "Daarom" volgt direct de persoonsvorm. Elke maatregel die bij het probleem past (te hoog gestapelde pallets), is goed.',
    status: 'approved',
  },
  sw_b2_p6_03: {
    functie: 'Een doel: zeggen waarom scholen de telefoons in een kluisje laten leggen (bijvoorbeeld zodat leerlingen beter opletten of minder afgeleid zijn).',
    constructie: 'te-infinitief',
    nb: 'Na "om" volgt "te" + infinitief.',
    status: 'approved',
  },
  sw_b2_p6_04: {
    functie: 'Een reden: zeggen waardoor er geen treinen reden (bijvoorbeeld een storing, een boom op het spoor of een ongeluk).',
    constructie: 'bijzin',
    nb: 'Na "doordat": persoonsvorm achteraan. De zinnen erna laten zien dat het een probleem was dat binnen een paar uur opgelost kon worden.',
    status: 'approved',
  },
  sw_b2_p6_05: {
    functie: 'Een voorstel: een oplossing voorstellen voor de presentatie op de dag van de bruiloft (bijvoorbeeld het eigen deel op video opnemen, of de presentatie op een andere dag geven).',
    constructie: null,
    nb: 'De zinnen erna ("Mijn groepsgenoten vinden dit goed. Mag het van u ook?") laten zien dat hier een voorstel staat. Alleen het probleem herhalen of vragen wat de student moet doen, is geen voorstel. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_p6_06: {
    functie: 'Een instructie: de sollicitant vertellen wat ze met de online test moet doen (de test maken, en wanneer of hoe).',
    constructie: null,
    nb: 'Uit de zinnen ervoor blijkt dat de test vóór het gesprek gemaakt moet worden. Alleen herhalen dat de link in de brief staat, zonder te zeggen wat de sollicitant moet doen, is geen instructie. De brief hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_p6_07: {
    functie: 'Een gevolg: zeggen wat de problemen betekenen voor de fabriek en de werknemers (bijvoorbeeld dat er minder gemaakt wordt, dat de fabriek tijdelijk dichtgaat of dat mensen hun baan verliezen).',
    constructie: null,
    nb: 'De zin erna (de vakbond is boos) laat zien dat het gevolg de werknemers raakt; een gevolg dat alleen over prijzen of klanten gaat, past niet.',
    status: 'approved',
  },
  sw_b2_p6_08: {
    doel: 'Het afdelingshoofd overtuigen dat de schrijver de training moet volgen.',
    onderdelen: [
      'De reden van de e-mail: hoe het op de afdeling gaat (patiënten en bezoekers worden vaker boos of agressief) en om welke training het gaat.',
      'De vraag om toestemming om op de twee werkdagen naar de training te gaan, en de vraag of het ziekenhuis de kosten betaalt.',
      'Minimaal twee argumenten waarom de training belangrijk is voor de schrijver en de afdeling (mag verzonnen zijn).',
    ],
    materiaal: 'Advertentie van de tweedaagse training "Rustig blijven bij agressie" voor medewerkers in de zorg: donderdag 12 en vrijdag 13 maart, Trainingsinstituut Kalmte in Utrecht; wat je leert (boze patiënten en bezoekers rustig te woord staan, een ruzie stoppen, na een incident voor jezelf en je collega\'s zorgen); kosten € 595; aanmelden tot 15 februari. De e-mail hoeft niet alle gegevens te noemen; wel moet duidelijk zijn om welke training het gaat.',
    nb: 'De opdracht noemt geen aantal woorden. Het tweede onderdeel vraagt twee dingen: toestemming én betaling van de kosten. Staat er maar één van in de e-mail, dan is dat onderdeel half gedaan.',
    status: 'approved',
  },
  sw_b2_p6_09: {
    doel: 'Woningcorporatie Eikendal overtuigen om het parkeerterrein niet op het grasveld aan te leggen.',
    onderdelen: [
      'Deel 1: de reactie van de bewoners op het plan, met minimaal twee redenen waarom zij het er niet mee eens zijn.',
      'Deel 2: een andere oplossing voor het parkeerprobleem (mag verzonnen zijn), met minimaal twee argumenten waarom die beter is dan het plan van Eikendal.',
      'Deel 3: een oproep aan Eikendal om in actie te komen, met minimaal één concrete stap die Eikendal kan zetten.',
    ],
    nb: 'De brief is namens de bewoners: wij of ik mogen allebei. Alleen vragen om het grasveld te laten zoals het is, lost het parkeerprobleem niet op en is dus geen andere oplossing.',
    status: 'approved',
  },
  sw_b2_p6_10: {
    doel: 'De lezers van de krant informeren over het lezen van jongeren en met de cijfers van de bibliotheek reageren op het artikel.',
    onderdelen: [
      'De cijfers uit de tabel beschreven en vergeleken met wat het artikel beweert (jongeren lezen bijna geen boeken meer).',
      'Mogelijke verklaringen voor de cijfers (mag verzonnen zijn).',
    ],
    materiaal: 'Tabel met de uitleningen aan jongeren van 12 tot 18 jaar in 2022, 2023 en 2024: papieren boeken 8.400, 8.100, 8.200 (ongeveer gelijk); e-books 1.200, 2.300, 3.500 (stijgt); luisterboeken 600, 1.500, 2.900 (stijgt sterk); tijdschriften 3.000, 2.200, 1.300 (daalt). Samen 13.200, 14.100, 15.900. De tabel komt niet in de krant: de tekst moet in woorden zeggen hoe de soorten zich ontwikkelen (gelijk, stijgend, dalend). Alle cijfers overnemen hoeft niet.',
    nb: '"Mogelijke verklaringen" staat in het meervoud: met maar één verklaring is dat onderdeel half gedaan. Krantenstuk: je of u mogen allebei, of geen aanspreekvorm.',
    status: 'approved',
  },

  // ── Proefexamen 7 (old voorbeeldexamens 2012–2017, 2026-12-31) ─────────────
  sw_b2_p7_01: {
    functie: 'Tijd: zeggen wat er gebeurd was voordat het bestuur toestemming gaf (bijvoorbeeld dat de vereniging iets had beloofd of afspraken met de buren had gemaakt).',
    constructie: 'bijzin',
    nb: 'Na "nadat": persoonsvorm achteraan. Wat er gebeurd was, moet passen bij de klachten over lawaai en de toestemming.',
    status: 'approved',
  },
  sw_b2_p7_02: {
    functie: 'Een gevolg van het dagelijkse buitenspelen (bijvoorbeeld dat de kinderen veel bewegen, minder vaak ziek zijn of beter slapen, of dat ze soms nat en vies worden).',
    constructie: 'inversie',
    nb: 'Na "Hierdoor" volgt direct de persoonsvorm.',
    status: 'approved',
  },
  sw_b2_p7_03: {
    functie: 'Een verzoek: vragen of de cursist de cursus op een ander moment kan volgen (bijvoorbeeld in de groep van donderdagavond).',
    constructie: 'te-infinitief',
    nb: 'Na "om" volgt "te" + infinitief. Een ander verzoek dat het probleem met het werkrooster oplost, past ook. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_p7_04: {
    functie: 'Een doel: zeggen waarvoor het uitzendbureau de cursus betaalt (bijvoorbeeld zodat Daniel het diploma haalt en sneller werk in de bouw vindt).',
    constructie: 'bijzin',
    nb: 'Na "zodat": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_p7_05: {
    functie: 'Een mededeling: het nieuws over de werktijden doorgeven (wat er verandert, bijvoorbeeld dat iedereen zelf mag kiezen hoe hij zijn uren werkt).',
    constructie: null,
    nb: 'De zin erna ("Laat me voor vrijdag weten wat jij kiest") laat zien dat de collega\'s iets mogen kiezen: de mededeling moet een keuze bevatten. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_p7_06: {
    functie: 'Een maatregel: zeggen wat het kantoor gaat doen zodat niemand meer op een nepmail ingaat of zodat onbekenden niet meer in mailboxen kunnen kijken (bijvoorbeeld inloggen met een extra code, of alle wachtwoorden veranderen).',
    constructie: null,
    nb: '"Daarnaast" in de zin erna laat zien dat hier al een maatregel staat. Het moet een andere maatregel zijn dan de training over nepmails (die staat in de zin erna). De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_p7_07: {
    functie: 'Een doel: zeggen waarom het museum op donderdag langer open is (bijvoorbeeld zodat mensen die overdag werken ook kunnen komen, of om meer bezoekers te trekken).',
    constructie: null,
    nb: 'De zinnen ervoor noemen alleen wat er verandert; hier hoort het doel van die verandering. "Bovendien" in de zin erna laat zien dat hier al iets positiefs over de avonden staat.',
    status: 'approved',
  },
  sw_b2_p7_08: {
    doel: 'Het opleidingsbestuur overtuigen om studeren in het buitenland mogelijk te maken.',
    onderdelen: [
      'De reden van de brief.',
      'Wat de schrijver van de opleiding vraagt (afspraken met buitenlandse hogescholen, zodat studenten een tijd in het buitenland kunnen studeren).',
      'Minimaal één argument waarom dat belangrijk is (mag verzonnen zijn).',
      'Minimaal één idee hoe de opleiding een studie in het buitenland mogelijk kan maken (mag verzonnen zijn).',
    ],
    nb: 'De opdracht noemt geen aantal woorden. De reden van de brief en wat de schrijver vraagt, mogen in één zin staan, als ze allebei duidelijk zijn.',
    status: 'approved',
  },
  sw_b2_p7_09: {
    doel: 'Het college informeren over twee oplossingen voor het afval in de binnenstad en adviseren welke het beste is.',
    onderdelen: [
      'Deel 1: de aanleiding voor het onderzoek (vuilniszakken op de stoep worden opengescheurd, er ligt afval op straat) en de twee oplossingen, met bij elke oplossing minimaal één voordeel en minimaal één nadeel.',
      'Deel 2: welke oplossing de schrijver adviseert en waarom (mag verzonnen zijn).',
    ],
    materiaal: 'Tabel met twee oplossingen. Oplossing 1: twaalf containers onder de grond; € 240.000, één keer; bewoners lopen hoogstens 150 meter; klaar over een jaar; één keer per week ophalen. Oplossing 2: de zakken elke ochtend ophalen; € 90.000 per jaar; de zak voor de deur; klaar over een maand; elke ochtend ophalen. De voordelen en nadelen mogen uit de tabel komen; een ander voordeel of nadeel dat bij de oplossing past, telt ook.',
    nb: 'Advies voor oplossing 1, oplossing 2 of een combinatie: alle drie zijn goed, als de schrijver uitlegt waarom.',
    status: 'approved',
  },
  sw_b2_p7_10: {
    doel: 'De lezers informeren over wat ze na een tekenbeet moeten doen, en hen overtuigen om daarvoor de producten van Tekvrij te gebruiken.',
    onderdelen: [
      'Deel 1: waarom het belangrijk is om na een tekenbeet goed te handelen, met minimaal twee redenen (mag verzonnen zijn); daarna de stappen, met alle vijf de plaatjes in de goede volgorde.',
      'Deel 2: welke producten van Tekvrij hierbij helpen, met minimaal twee argumenten om ze te gebruiken (mag verzonnen zijn).',
    ],
    materiaal: 'Afbeelding met vijf genummerde plaatjes: 1 na een wandeling de huid bekijken; 2 een teek vinden (een klein zwart puntje in de knieholte); 3 de teek met een tekentang van Tekvrij vlak bij de huid vastpakken en eruit trekken; 4 het plekje schoonmaken met een ontsmettingsdoekje van Tekvrij; 5 een paar weken later nog eens naar het plekje kijken. De afbeelding staat naast de tekst: de tekst moet erbij aansluiten, en elk plaatje komt in de tekst terug, in de goede volgorde. De nummers hoeven niet in de tekst.',
    nb: 'Folder voor iedereen: je of u mogen allebei.',
    status: 'approved',
  },

  // ── Extra tasks of the writing task practice (old voorbeeldexamens 2012–2017, 2027-01-02) ──
  sw_b2_ot_01: {
    functie: 'Een tegenstelling: noemen wat er voor het straatfeest nog niet geregeld is (bijvoorbeeld tafels en stoelen, muziek of versiering).',
    constructie: null,
    nb: 'Na "maar" volgt een hoofdzin: het onderwerp vooraan ("maar ik heb nog …"), of inversie na een woord als "nu" ("maar nu moet ik nog …"); allebei goed. "Daar … voor" in de zin erna verwijst naar wat nog niet geregeld is: het antwoord moet iets noemen wat Ineke deze week kan regelen. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_ot_02: {
    functie: 'Een gevolg: zeggen wat er gebeurt als een bewoner de nieuwe vergunning te laat aanvraagt (bijvoorbeeld dat hij in januari geen vergunning heeft, niet in zijn straat mag parkeren of een boete kan krijgen).',
    constructie: 'inversie',
    nb: 'Na de bijzin met "als" begint de hoofdzin met de persoonsvorm: "…, kunt u …". Met "dan" ervoor mag ook: "…, dan kunt u …".',
    status: 'approved',
  },
  sw_b2_ot_03: {
    functie: 'Een gevolg: zeggen wat het drukke werk in Zeeland betekent voor het overleg (bijvoorbeeld dat de schrijver tot donderdag geen tijd heeft om af te spreken).',
    constructie: 'inversie',
    nb: 'Na "Daardoor" volgt direct de persoonsvorm. De zinnen erna ("Vrijdag ben ik weer op kantoor. Zullen we dan …?") laten zien dat het gevolg over het moment van het overleg gaat. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_ot_04: {
    functie: 'Een reden: zeggen waarom Ruud na dit seizoen stopt als penningmeester (bijvoorbeeld een verhuizing, te weinig tijd door zijn werk of zijn gezondheid).',
    constructie: 'bijzin',
    nb: 'Na "aangezien": persoonsvorm achteraan.',
    status: 'approved',
  },
  sw_b2_ot_05: {
    functie: 'Een reden: zeggen waarom de winkels op zondag dichtgaan (bijvoorbeeld te weinig klanten, te weinig personeel of een vrije dag voor de medewerkers).',
    constructie: 'bijzin',
    nb: 'Na "De reden hiervoor is dat": persoonsvorm achteraan.',
    status: 'approved',
  },
  sw_b2_ot_06: {
    functie: 'Een reden: zeggen waarom de schrijver het pasje voor de parkeergarage snel nodig heeft (bijvoorbeeld dat ze nu duur moet parkeren of geen plek vindt).',
    constructie: 'bijzin',
    nb: 'Na "aangezien": persoonsvorm achteraan. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_ot_07: {
    functie: 'Een gevolg: een maatregel tegen de warmte op de vierde verdieping (bijvoorbeeld zonneschermen, airconditioning of een ventilatiesysteem).',
    constructie: null,
    nb: 'Na "dus" mag een zin met het onderwerp vooraan ("dus we laten …") en ook een zin met inversie ("dus laten we …"): allebei goed. "Tot die tijd" in de zin erna laat zien dat de maatregel niet meteen klaar is: het gaat om iets wat later komt. Thuiswerken staat al in de zin erna en is hier dus geen antwoord. De e-mail hoeft niet ondertekend te zijn.',
    status: 'approved',
  },
  sw_b2_ot_08: {
    functie: 'Een gevolg: zeggen wat er met de trainer gebeurt nu de spelers niet meer met hem verder willen (bijvoorbeeld dat het bestuur afscheid van hem neemt of dat hij zelf stopt).',
    constructie: null,
    nb: 'De zin erna (de assistent-trainer neemt tot het einde van het seizoen de trainingen over) laat zien dat de trainer niet meer traint. Alleen zeggen dat het bestuur met de trainer gaat praten, past niet bij die zin.',
    status: 'approved',
  },
  sw_b2_ot_09: {
    doel: 'Vaste en nieuwe klanten overhalen om zich in te schrijven voor een van de drie nieuwe cursussen.',
    onderdelen: [
      'Wat deelnemers bij elk van de drie cursussen gaan doen (Nordic walking, Aquafit en Dansfit 50+).',
      'Minimaal twee redenen om een cursus bij het sportcentrum te volgen (mag verzonnen zijn).',
    ],
    materiaal: 'Tabel met drie nieuwe cursussen. Nordic walking: wandelen met stokken in het park; start zaterdag 6 september, 9.30 uur; 8 lessen; groep maximaal 15; € 60. Aquafit: sporten in het water, op muziek; start dinsdag 9 september, 19.30 uur; 10 lessen; maximaal 20; € 85. Dansfit 50+: dansen op oude hits; start donderdag 11 september, 14.00 uur; 10 lessen; maximaal 12; € 75. De tabel staat ook in de folder: de tekst hoeft de gegevens niet te herhalen, maar moet wel voor elke cursus zeggen wat deelnemers gaan doen.',
    nb: 'De opdracht noemt geen aantal woorden. Folder: je of u mogen allebei. Het eerste onderdeel vraagt alle drie de cursussen: ontbreekt er een, dan is dat onderdeel half gedaan.',
    status: 'approved',
  },
  sw_b2_ot_10: {
    doel: 'Scholieren informeren over het beroep van dierenartsassistent.',
    onderdelen: [
      'Welke opleiding je moet volgen om dierenartsassistent te worden, en hoe lang die duurt (mag verzonnen zijn).',
      'Hoe een werkdag eruitziet, met de drie plaatjes.',
      'Twee dingen die leuk zijn aan het werk (mag verzonnen zijn).',
      'Twee dingen die minder leuk zijn aan het werk (mag verzonnen zijn).',
    ],
    materiaal: 'Afbeelding met drie genummerde plaatjes van een werkdag: 1 bij de balie een afspraak maken voor een man met een hond; 2 in de behandelkamer een kat vasthouden terwijl de dierenarts naar het hart van de kat luistert; 3 aan het eind van de dag de behandeltafel en de vloer schoonmaken. De afbeelding komt niet in de folder: de tekst moet in woorden zeggen wat er op elk plaatje gebeurt. De nummers hoeven niet in de tekst.',
    nb: 'De opdracht noemt geen aantal woorden. Folder voor scholieren: je of u mogen allebei. Het eerste onderdeel vraagt twee dingen (de opleiding en hoe lang die duurt): staat er maar één, dan is dat onderdeel half gedaan.',
    status: 'approved',
  },
  sw_b2_ot_11: {
    doel: 'De jury overtuigen dat het plan voor de documentaire moet winnen.',
    onderdelen: [
      'Over welke bekende persoon uit de provincie de documentaire gaat, en waarom de schrijver deze persoon kiest (de persoon mag verzonnen zijn).',
      'Op welke manier de schrijver het verhaal vertelt (bijvoorbeeld gesprekken, oude foto\'s of filmbeelden), en waarom die manier past.',
      'Waarom kijkers in de provincie de documentaire willen zien.',
      'Waarom de documentaire ook interessant is voor mensen in de rest van het land.',
    ],
    nb: 'De opdracht noemt geen aantal woorden. De eerste twee onderdelen vragen elk twee dingen (wat, en waarom): staat er maar één, dan is dat onderdeel half gedaan. Een bestaande en een verzonnen persoon zijn allebei goed.',
    status: 'approved',
  },
  sw_b2_ot_12: {
    doel: 'De lezers van het tijdschrift vertellen wat de schrijver van familievlogs vindt, en waarom.',
    onderdelen: [
      'Deel 1: uitleg wat familievlogs zijn, met minimaal één voorbeeld (mag verzonnen zijn).',
      'Deel 2: de mening van de schrijver over familievlogs, met uitleg waarom. De onderwerpen in de opdracht (privacy, geld, wat kijkers eraan hebben) zijn voorbeelden; ze hoeven er niet in.',
    ],
    nb: 'Tijdschrift voor studenten: je of u mogen allebei, of geen aanspreekvorm. Een mening zonder uitleg waarom, is een half gedaan deel 2.',
    status: 'approved',
  },
  sw_b2_ot_13: {
    doel: 'De directie informeren over het onderzoek en de uitkomsten, en overtuigen om minimaal twee maatregelen te nemen.',
    onderdelen: [
      'Hoe het onderzoek is gedaan (mag verzonnen zijn) en de belangrijkste uitkomsten uit de tabel.',
      'Minimaal twee maatregelen waarmee het dierenpark weer meer bezoekers kan trekken.',
    ],
    materiaal: 'Tabel met cijfers over 2022, 2023 en 2024. Aantal bezoekers (× 1.000): 412, 361, 297 (daalt). Percentage bezoekers dat een 7 of hoger gaf: dieren 91%, 90%, 92% (gelijk, hoog); prijs 72%, 58%, 46% (daalt sterk); eten en drinken 69%, 54%, 40% (daalt sterk); speeltuinen 65%, 63%, 64% (gelijk). De tabel gaat niet mee: de tekst moet in woorden zeggen wat er gebeurt (dalend, gelijk). Alle cijfers overnemen hoeft niet.',
    nb: 'De maatregelen hoeven niet uit de tabel te volgen; ze moeten wel helpen om meer bezoekers te trekken.',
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
