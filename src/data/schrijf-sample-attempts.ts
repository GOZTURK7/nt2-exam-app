// Ready-made writing exam attempts for the admin (CLAUDE.md, 2026-12-29: typing ten answers on
// every new preview took too long). The admin fills an attempt with one tap, hands it in and
// evaluates it: the whole path is tested, with answers whose expected scores are known.
// Loaded only for the admin (AdminFill.tsx is a lazy chunk), like the scoring test set.
//
// Two kinds per set:
// - the set's own model answers (built from the set data, any set): should score close to full marks;
// - a written attempt with deliberate errors (here, for sets that have one), with the expected
//   score per task. Examen 2025: the texts first given in the chat on 2026-12-28. Examen 2024:
//   written for the set on 2026-12-30, with the same mix (some tasks right, a few known errors).
//   Examen 2023 and Examen 2022: the same, written on 2026-12-30; Examen 2021 on 2026-12-31.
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
  'schrijven-examen-2024': {
    id: 'errors',
    label: { tr: 'Hatalı deneme', en: 'Attempt with errors' },
    expected: '≈ 46–54/58',
    answers: {
      sw_b2_2024_01: 'krijgen jullie allemaal een cadeaubon van 50 euro.',
      sw_b2_2024_02: 'de kat alleen binnen blijft en niet in de tuin van de buren komt.',
      sw_b2_2024_03: 'samen een cadeau kiezen dat Ans echt leuk vindt.',
      sw_b2_2024_04: 'ik ben na al die maanden nog steeds niet sneller geworden.',
      sw_b2_2024_05: 'kun je het bedrag voor 1 september op onze rekening overmaken',
      sw_b2_2024_06: 'Ik zie dat het jongste team op dinsdag en donderdag geen veld heeft.',
      sw_b2_2024_07: 'Het huis heeft twaalf slaapkamers, zodat de jongens en de meisjes apart kunnen slapen.',
      sw_b2_2024_08: [
        'Wij zoeken vrijwilligers! Wijkvereniging De Hoge Akker heeft 150 leden. Wij organiseren elk jaar een buurtfeest en in de winter een kerstmarkt.',
        'Op zaterdag 22 maart ruimen we van 9.30 tot 12.00 uur het afval op in het speeltuintje aan de Akkerweg. Op zaterdag 29 maart doen we het zelfde langs de sloot achter de school. Wij zorgen voor handschoenen, vuilniszakken en koffie.',
        'Waarom zou u mee doen? Een schoone wijk is voor iedereen fijn, en het is ook gezelig om samen met de buren te werken. U kunt zich aanmelden via onze website of bij Petra op nummer 14.',
      ].join('\n\n'),
      sw_b2_2024_09: [
        'Wij van De Groene Poel maken ons grote zorgen over de padden. Elk jaar komen er minder bij de vijver aan, en wij vinden dat de gemeente er iets aan moet doen.',
        'In het voorjaar lopen de padden \'s avonds van het bos naar de vijver. Eerst moeten ze een drukke weg oversteken, waar veel padden door auto\'s worden overreden. Daarna komen ze bij een hoge stoeprand, waar ze niet overheen kunnen. Veel padden vallen ook in een put in de straat. Als ze eindelijk bij de vijver komen, is het water vies, want er stroomt bruin water van een akker in.',
        'Wij hebben twee ideeën. Ten eerste moet de gemeente een tunnel onder de weg maken, zodat de padden veilig kunnen oversteken. Ten tweede willen we lage stoepranden en een fijn rooster op de put. U kunt ons helpen als u in maart een avond meeloopt om padden over de weg te dragen.',
      ].join('\n\n'),
      sw_b2_2024_10: [
        'De directie wilde weten of de inwerkweek goed werkt. Daarom heb ik alle 32 nieuwe medewerkers een vragenlijst gestuurd. 30 mensen hebben hem ingevuld.',
        'Over de kennismaking met het eigen team zijn de medewerkers zeer positief, omdat ze daardoor snel hun collega\'s leren kennen. Ook de welkomstlunch met de directie vinden ze goed. Maar de uitleg over het computersysteem vinden ze zeer negatief, want die was veel te kort. Ook de informatiemap vind de meeste medewerkers niet goed, omdat er oude informatie in staat.',
        'Ik heb twee voorstellen. Ten eerste moet de uitleg over het computersysteem twee keer zo lang worden. Ten tweede is het goed als de informatiemap elk jaar wordt gecontroleerd.',
      ].join('\n\n'),
    },
    expect: {
      sw_b2_2024_01: '2/2',
      sw_b2_2024_02: '2/2',
      sw_b2_2024_03: '1/2: after "om" there is no "te" ("kiezen" should be "te kiezen")',
      sw_b2_2024_04: '1/2: after "Toch" the verb comes first ("ben ik"); the inversion asked is missing',
      sw_b2_2024_05: '2/2: capital and question mark missing, no points in tasks 1-7',
      sw_b2_2024_06: '2/2',
      sw_b2_2024_07: '2/2',
      sw_b2_2024_08: '8-9/10: four spelling slips (het zelfde, mee doen, schoone, gezelig) → spelling 0; content complete',
      sw_b2_2024_09: '15-17/17: the whole picture (road, kerb, drain, dirty water) and two ideas',
      sw_b2_2024_10: '13-16/17: two positive and two negative judgements; one grammar slip ("de informatiemap vind de meeste medewerkers")',
    },
  },
  'schrijven-examen-2023': {
    id: 'errors',
    label: { tr: 'Hatalı deneme', en: 'Attempt with errors' },
    expected: '≈ 46–54/58',
    answers: {
      sw_b2_2023_01: 'de lessen van uw kind in die weken gaan niet door.',
      sw_b2_2023_02: 'de nieuwe studenten te helpen om hier snel vrienden te maken.',
      sw_b2_2023_03: 'krijgen alle medewerkers in december een extra bonus van 200 euro.',
      sw_b2_2023_04: 'ze het antwoord ook op onze website kunnen vinden',
      sw_b2_2023_05: 'Ik stel voor dat iedereen één week per maand de nachtdienst doet.',
      sw_b2_2023_06: 'Wil jij die dag aan de kinderen vertellen hoe een bijenkast werkt?',
      sw_b2_2023_07: 'Misschien je kunt een andere fotograaf vragen om op het feest foto\'s te maken.',
      sw_b2_2023_08: [
        'In de vakantie ben ik naar Museum Rijnoever in Arnhem geweest. Daar is nu een tentoonstelling over de schilder Bram Oudeland.',
        'Hij was eerst bakker en begon pas op zijn veertigste met schilderen. Later woonde hij twintig jaar in Spanje, en dat zie je aan de warme kleuren in zijn werk.',
        'Het mooiste vond ik de grote zaal met zijn portretten. Minder leuk was dat het heel druk was, zodat je bijna niet bij de schilderijen kon komen.',
        'Toch moeten jullie zeker gaan, want je ziet hoe iemand op latere leeftijd nog kunstenaar kan worden.',
      ].join('\n\n'),
      sw_b2_2023_09: [
        'Ik schrijf deze e-mail omdat ik veel overlast heb van de padelbanen bij sportpark De Kievitsweide. Ik woon sinds tien jaar aan de Weidelaan 8, en sinds maart is er elke dag lawaai.',
        'De ballen maken een hard geluid tegen de wanden, ook op zondag ochtend om acht uur. Daarnaast staan de lampen tot laat aan en die schijnen in mijn woonkamer. Ik ben daardoor heel moe en ik ben ook vaak boos.',
        'Ik heb een brief aan de padelclub geschreven, maar ik heb nooit een antwoord gekregen.',
        'Ik wil u vragen om iets te doen. Kunt u regelen dat de banen in het weekend pas om tien uur open gaan? En misschien kunnen de lampen om negen uur uit. Ik hoop dat u mij kunt helpen.',
      ].join('\n\n'),
      sw_b2_2023_10: [
        'Omdat het sportcentrum dit jaar veel leden is kwijtgeraakt, heb ik een onderzoek gedaan. Ik wilde weten wat de leden van ons centrum vinden. In april hebben 300 leden een vragenlijst op hun telefoon ingevuld.',
        'De leden zijn heel possitief over de groepslessen, omdat er veel verschillende lessen zijn. Over de kleedkamers zijn ze niet tevreden: ruim 60 procent vind ze vies. Ook vinden veel leden het abonnement te duur, want het kost meer dan bij andere sportscholen.',
        'Ik heb drie voorstellen. Ten eerste moet er vaker worden schoongemaakt, want dan voelen leden zich prettiger. Ten tweede kunnen we een goedkoper abonnement voor overdag maken, zodat meer mensen lid blijven. Ten derde stel ik voor om meer fitnestoestellen te kopen, omdat leden nu vaak moeten wachten.',
      ].join('\n\n'),
    },
    expect: {
      sw_b2_2023_01: '1/2: after "met als gevolg dat" the verb is not at the end ("gaan … niet door" should be "niet doorgaan")',
      sw_b2_2023_02: '2/2',
      sw_b2_2023_03: '2/2',
      sw_b2_2023_04: '2/2: no full stop, no points in tasks 1-7',
      sw_b2_2023_05: '2/2',
      sw_b2_2023_06: '2/2',
      sw_b2_2023_07: '1/2: after "Misschien" the verb comes first ("kun je"); the word order is wrong',
      sw_b2_2023_08: '9-10/10: two things from the life, one strong and one weak point, a verdict with a reason',
      sw_b2_2023_09: '13-16/17: all four parts; spelling slips (zondag ochtend, open gaan) and "sinds tien jaar"',
      sw_b2_2023_10: '12-16/17: three results with a short explanation, three measures with arguments; spelling slips (possitief, fitnestoestellen), one grammar slip ("ruim 60 procent vind")',
    },
  },
  'schrijven-examen-2022': {
    id: 'errors',
    label: { tr: 'Hatalı deneme', en: 'Attempt with errors' },
    expected: '≈ 47–54/58',
    answers: {
      sw_b2_2022_01: 'wij weinig tijd hebben en zelf niet weten hoe je een terras moet leggen.',
      sw_b2_2022_02: 'gaan we samen eten in het restaurant naast ons kantoor.',
      sw_b2_2022_03: 'het centrum veiliger maken voor fietsers en voetgangers.',
      sw_b2_2022_04: 'ik het formulier op uw website al op 12 maart heb ingevuld.',
      sw_b2_2022_05: 'Eerst houdt een sterrenkundige een korte lezing over de maan en de planeten.',
      sw_b2_2022_06: 'Zullen we op dinsdagavond samen een lijst maken met alle taken voor dit jaar?',
      sw_b2_2022_07: 'De zuilen werkt ook als de balie gesloten is, dus u kunt uw boeken altijd terugbrengen.',
      sw_b2_2022_08: [
        'Ik schrijf u als voorzitter van muziekvereniging De Notenbalk. Wij vragen een bijdrage voor de reis van ons jeugdorkest.',
        'In augustus gaan 25 jonge muzikanten een week naar een festival in Wenen. Daar geven zij drie concerten in een park en in een kerk.',
        'We kiezen voor dit festival, omdat er jeugdorkesten uit heel Europa komen en de kinderen daar les krijgen van bekende muziekanten.',
        'Onze vereniging verdient uw steun, want wij geven al vijftig jaar gratis consserten in verzorgingshuizen.',
      ].join('\n\n'),
      sw_b2_2022_09: [
        'De Koude Lepel is een ijsfabriek in Friesland. Wij maken roomijs in vijftien smaken voor ijssalons en strandpaviljoens in het noorden van het land.',
        'Hoe komt ons ijs bij u? Elke ochtend halen we verse melk op bij boeren in de buurt. In de fabriek mengen we de melk met room en suiker. Dan verhitten we het mengsel, zodat het veilig is om te eten, en daarna koelen we het weer af. Nu voegen we de smaak toe, bijvoorbeeld aardbeien of chocolade. Een machine bevriest het mengsel en maakt er zacht ijs van. Het ijs gaat in bakjes, en de bakjes bewaren we in de vriescel. Een koelwagen brengt het ijs ten slotte naar de ijssalons en de strandpaviljoens. Daar kunnen de klanten het ijs kopen en lekker opeten.',
      ].join('\n\n'),
      sw_b2_2022_10: [
        'Hou jij van de natuur? Dan is Bos- en natuurbeheer echt iets voor jou. Je bent bijna elke dag buiten, en je zorgt ervoor dat bossen en dieren gezond blijven. Ook is er veel werk voor natuurbeheerders, dus je vind na je studie makkelijk een baan.',
        'Waarom Hogeschool Veldwijk? De school ligt midden in een groot bos, zodat je veel praktijklessen hebt. Bovendien zijn de docenten vriendelijk en helpen ze je altijd.',
        'De opleiding duurt vier jaar en je hebt een havodiploma nodig. Je leert alles over bomen, planten en dieren, en ook hoe je een natuurgebied beheert. In het derde jaar loop je stage. Na de opleiding kun je bijvoorbeeld als boswachter of als natuurgids werken, of je kan advizeur bij een gemeente worden.',
      ].join('\n\n'),
    },
    expect: {
      sw_b2_2022_01: '2/2',
      sw_b2_2022_02: '2/2',
      sw_b2_2022_03: '1/2: after "met de bedoeling om" the infinitive has no "te" ("veiliger te maken")',
      sw_b2_2022_04: '2/2',
      sw_b2_2022_05: '2/2',
      sw_b2_2022_06: '2/2',
      sw_b2_2022_07: '1/2: "De zuilen werkt": the verb does not agree with the plural subject ("werken")',
      sw_b2_2022_08: '8-10/10: every part (two reasons for the festival, one argument); spelling slips (muziekanten, consserten)',
      sw_b2_2022_09: '14-17/17: both parts, every step of the picture in order',
      sw_b2_2022_10: '13-16/17: two reasons for the study and two for the school, more information, three professions; spelling slips (advizeur), one grammar slip ("je vind")',
    },
  },
  'schrijven-examen-2021': {
    id: 'errors',
    label: { tr: 'Hatalı deneme', en: 'Attempt with errors' },
    expected: '≈ 47–55/58',
    answers: {
      sw_b2_2021_01: 'je niveau in te vullen en het inschrijfgeld van 10 euro te betalen.',
      sw_b2_2021_02: 'u kunt goed in een team werken en u blijft rustig als het druk is.',
      sw_b2_2021_03: 'ik de eerste week vrij neem en Sanne de tweede week.',
      sw_b2_2021_04: 'het door files op de snelweg ook later kan worden.',
      sw_b2_2021_05: 'Zou jij die middag willen komen om kapotte apparaten te repareren?',
      sw_b2_2021_06: 'Kinderen die lopen of fietsen, bewegen meer en zijn daardoor fitter.',
      sw_b2_2021_07: 'Daarom we gaan het concert verplaatsen naar een andere datum in mei.',
      sw_b2_2021_08: [
        'In deze e-mail lezen jullie wie wat doet op de sportdag van vrijdag. Het is een belanrijke dag, want de ouders komen ook kijken en dan willen we laten zien dat onze school sportief is.',
        'Bas doet de estafette op het grasveld. Let erop dat de kinderen niet op de lijnen stappen. Fatima en Johan begeleiden het touwtrekken en zaklopen; pas op dat de touwen niet te zwaar zijn voor de kleine kinderen. Linda zit bij de EHBO-post en houdt een lijst bij van alle kinderen die ze helpt. Mehmet deelt water en fruit uit en zorgt dat er geen afval blijft liggen. Joyce doet de prijsuitreiking en moet de medailes de dag ervoor tellen.',
        'Wil je een andere taak? Mail me dan voor woensdag.',
      ].join('\n\n'),
      sw_b2_2021_09: [
        'Vorige maand heb ik vijf dagen langs de Maas gefietst. Ik koos voor Fietsreizen Maaskant, omdat ik nog nooit een fietsvakantie had gemaakt en alles goed geregeld wilde hebben.',
        'De hotels waren klein en gezellig, met vriendelijke eigenaren. De service was goed: elke ochtend werd onze bagage naar het volgende hotel gebracht en er was een telefoonnummer dat je altijd kon bellen als je fiets kapot ging. De route ging langs de rivier, door kleine dorpjes en over de dijken, en was elke dag ongeveer vijftig kilometer.',
        'Ik vind deze reis een aanrader. Ten eerste hoef je zelf niks te regelen, dus je hebt echt vakantie. Ten tweede is de route heel mooi en rustig, maar soms ook een beetje saai omdat het overal vlak is. Toch zou ik hem zeker opnieuw boeken.',
      ].join('\n\n'),
      sw_b2_2021_10: [
        'In deze tekst geven we je tips om een goede stageplek te vinden. Dat is belangrijk, want op je stage leer je het werk echt kennen. Het is soms moeilijk, omdat veel studenten tegelijk zoeken.',
        'Begin met de vraag: wat wil ik leren? Schrijf je leerdoelen op en denk na waar je interesses liggen. Zoek daarna plekken in de stagebank en op websites van zorginstellingen, en vraag ouderejaars om tips. Als je een paar leuke plekken hebt gevonden, maak je kennis: je vraagt om een kenismakingsgesprek en een rondleiding. Daarna kies je de beste plek en leg je alles vast in een stageovereenkomst. Die moet door jou, je school en de instelling worden getekend.',
      ].join('\n\n'),
    },
    expect: {
      sw_b2_2021_01: '2/2',
      sw_b2_2021_02: '1/2: after "Daarnaast" the verb must come first ("kunt u"); here the subject comes first',
      sw_b2_2021_03: '2/2',
      sw_b2_2021_04: '2/2',
      sw_b2_2021_05: '2/2',
      sw_b2_2021_06: '2/2',
      sw_b2_2021_07: '1/2: after "Daarom" the verb comes first ("gaan we"); the word order is wrong',
      sw_b2_2021_08: '8-10/10: every part, an attention point for each of the five tasks; spelling slips (belanrijk, medailes)',
      sw_b2_2021_09: '14-17/17: both parts, two arguments with a weak point',
      sw_b2_2021_10: '14-17/17: both parts, every step of the picture in order; one spelling slip (kenismakingsgesprek)',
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
