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
    status: 'approved',
  },
  exam_b2_2025_02: {
    text: 'Ik heb de laatste tijd echt last van mijn nek en mijn rug. Ik zit de hele dag achter de computer. Wat kan ik daaraan doen?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2025_03: {
    text: 'Ik vraag me af of we het werk van de leerlingen alleen moeten nakijken, of ook uitgebreid moeten verbeteren. Wat vind jij?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2025_04: {
    text: 'Goedemiddag, met de gemeente. U belt over de glasbak bij uw appartementencomplex? Vertelt u het maar.',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2025_05: {
    text: 'Ik hoorde dat ik een mentor krijg. Hoe werkt dat mentorprogramma eigenlijk?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2025_06: {
    text: 'We krijgen steeds meer klachten over de lange wachttijden. Welke oplossing zou jij kiezen?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2025_07: {
    text: 'Hé, ik zie dat je pakket er is! Je was toch niet thuis? Hoe is dat gegaan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2025_08: {
    text: 'We moeten kiezen tussen de reis naar Berlijn en de reis naar Parijs. Welke heeft jouw voorkeur?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2025_09: {
    text: 'Wij zijn hier net begonnen. Wat moeten we eigenlijk doen als het brandalarm afgaat?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2025_10: {
    text: 'Hoi, daar ben je weer! Hoe was het uitstapje naar Rotterdam? Wat hebben jullie allemaal gedaan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2025_11: {
    text: 'Heb je gehoord dat de gemeente onze straat wil afsluiten voor auto’s? Wat vind jij daarvan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2025_12: {
    text: 'Ik twijfel of ik minder ga werken. Wat is voor jou belangrijker, meer vrije tijd of meer geld?',
    voice: 'm',
    status: 'approved',
  },

  // ─── Examen 2024 ───────────────────────────────────────────────────────────
  exam_b2_2024_01: {
    text: 'Goedemiddag. Ik wil graag rijlessen nemen, maar ik loop nu met een kruk door een knieblessure. Kan dat eigenlijk wel?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2024_02: {
    text: 'Ik hoorde dat je ’s avonds college volgt naast je werk. Hoe bevalt dat? Zou je het anderen aanraden?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2024_03: {
    text: 'Met Van Dijk. Ik hoor dat er iets mis is gegaan met de bezorging van vanochtend. Wat is er precies gebeurd?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2024_04: {
    text: 'Goede presentatie! Maar hoe ga jij eigenlijk om met moeilijke vragen uit het publiek?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2024_05: {
    text: 'Wat ziet je kamer er mooi uit! Ik wil mijn kamer ook verven. Hoe heb je dat aangepakt?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2024_06: {
    text: 'Ik hoorde dat Lisa haar tas in Antwerpen is vergeten. Wat is er gebeurd?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2024_07: {
    text: 'Ik woon hier nog maar net. Hoe kan ik een OV-chipkaart aanvragen?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2024_08: {
    text: 'Ik twijfel of ik mee wil doen aan de uitwisseling met Italië. Waarom zou ik meegaan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2024_09: {
    text: 'Goedemiddag, cursuscentrum De Brug, u spreekt met Ellen. Waarmee kan ik u helpen?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2024_10: {
    text: 'Ik weet echt niet of ik naar de hogeschool of naar de universiteit moet. Wat raad jij me aan?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2024_11: {
    text: 'Ik zag je mail over de inzamelingsactie voor het milieu. Wat is het plan precies?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2024_12: {
    text: 'Heb je gehoord dat de maximumsnelheid op de snelweg misschien naar honderd gaat? Wat vind jij daarvan?',
    voice: 'm',
    status: 'approved',
  },

  // ─── Examen 2023 ───────────────────────────────────────────────────────────
  exam_b2_2023_01: {
    text: 'Ik moet kiezen tussen een scriptie en een stage. Wat zou jij doen, en waarom?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2023_02: {
    text: 'Sorry, ik begrijp niet goed wat ik hier bij de beveiliging moet doen. Kunt u het uitleggen?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2023_03: {
    text: 'Er wordt veel gepraat over de weekenddiensten. Wat vind jij, moeten die beter betaald worden?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2023_04: {
    text: 'Met Jansen. Je zei dat er een probleem is met je laptop. Wat is er aan de hand?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2023_05: {
    text: 'Heb jij ook last van de feestjes bij de buren? Wat kunnen we daar samen aan doen, denk je?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2023_06: {
    text: 'Ik ben de nieuwe stagiaire. Hoe ziet een werkdag hier eigenlijk uit?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2023_07: {
    text: 'Ik hoorde dat je bij de voedselbank helpt. Waarom zou ik ook mee moeten doen?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2023_08: {
    text: 'Vertel eens, hoe was je stage in het ziekenhuis? Hoe zag een gewone dag eruit?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2023_09: {
    text: 'Ik heb beide huizen nu gezien, maar ik twijfel nog. Welk huis raadt u mij aan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2023_10: {
    text: 'Je hebt toch geholpen met het festival? Hoe is het allemaal gegaan?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2023_11: {
    text: 'Wat vind jij ervan dat sommige collega’s een niet-storenbord op hun bureau zetten?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2023_12: {
    text: 'Goedemiddag, ik ben journalist. Er is een voorstel om jongeren al op hun zeventiende te laten rijden. Ik ben benieuwd naar uw mening.',
    voice: 'm',
    status: 'approved',
  },
  // ─── Examen 2022 ───────────────────────────────────────────────────────────
  exam_b2_2022_01: {
    text: 'Hoi, met Sanne. Ik sta net op het punt om naar de les te gaan. Is er iets?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2022_02: {
    text: 'Hoi schat, ik was net de tas aan het inpakken voor ons weekendje weg. Vertel maar.',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2022_03: {
    text: 'Wat fijn dat je mijn medicijnen hebt opgehaald. Wat zei de apotheker precies over het gebruik?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2022_04: {
    text: 'Goedemorgen. Ik doe mee aan de bezoekdag, maar ik weet nog niet hoe de dag eruitziet. Wat is het programma?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2022_05: {
    text: 'U wilde mij spreken over de reiskostenvergoeding. Vertelt u maar, waar gaat het om?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2022_06: {
    text: 'Ik hoorde dat jij vrijwilligerswerk doet bij Unicef. Ik weet eigenlijk niet goed wat dat inhoudt.',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2022_07: {
    text: 'Mijn zoon praat de hele dag straattaal. Ik weet niet of ik me daar zorgen over moet maken. Wat vind jij ervan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2022_08: {
    text: 'Je twijfelde toch tussen twee fietsen. Heb je al een keuze gemaakt?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2022_09: {
    text: 'Je hebt vandaag meegelopen bij de krant, hè? Vertel, hoe was het?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2022_10: {
    text: 'Wat een mooie vijver heb je in de tuin! Die wil ik ook wel. Hoe heb je dat aangepakt?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2022_11: {
    text: 'Goedemorgen. Over vijf minuten begint je presentatie. Ligt alles klaar?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2022_12: {
    text: 'Ik hoorde dat je geblesseerd bent. Vertel eens wat er gebeurd is.',
    voice: 'm',
    status: 'approved',
  },
  // ─── Examen 2021 ───────────────────────────────────────────────────────────
  exam_b2_2021_01: {
    text: 'Hoi, met Daan. Ik zit net in de trein, maar ik kan wel even praten.',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2021_02: {
    text: "Ik ben hier nieuw. Ik hoor collega's discussiëren over vaste locaties en rouleren. Wat vind jij daarvan?",
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2021_03: {
    text: 'Goedemiddag, met Jansen. Ik hoor dat er een probleem is op uw kantoor. Vertelt u maar.',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2021_04: {
    text: 'Goedemiddag, ik ben journalist van de regionale krant. Er is een voorstel om jongeren al vanaf vijftien jaar op een snorfiets te laten rijden. Wat vindt u daarvan?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2021_05: {
    text: 'Je hebt toch een cursus over gezonde voeding gevolgd. Vertel eens wat je daar hebt geleerd.',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2021_06: {
    text: 'Ik hoorde dat ze het kruispunt bij jou in de buurt hebben aangepakt. Wat is er allemaal veranderd?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2021_07: {
    text: 'Goedemiddag buur, lekker bruin ben je geworden. Hoe was het in Spanje?',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2021_08: {
    text: 'Goedemiddag. Ik vind deze tentoonstelling heel interessant, maar ik begrijp niet alles. Kunt u uitleggen hoe betalen door de jaren heen is veranderd?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2021_09: {
    text: 'Ik zag je leerlingen net naar huis gaan. Vertel eens wat er gebeurd is.',
    voice: 'm',
    status: 'approved',
  },
  exam_b2_2021_10: {
    text: 'Hé, je bent naar de kapper geweest, zie ik. Wat is er met je haar gebeurd?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2021_11: {
    text: 'Ik ben hier nieuw en ik weet nog niet wat ik moet doen als een klant een klacht heeft. Kun jij me dat uitleggen?',
    voice: 'f',
    status: 'approved',
  },
  exam_b2_2021_12: {
    text: 'Mijn supermarkt heeft weer een nieuwe spaaractie, ik spaar nu voor pannen. Ik ben benieuwd wat jij van die acties vindt.',
    voice: 'm',
    status: 'approved',
  },
  // ─── Oefenexamen 1 ─────────────────────────────────────────────────────────
  sim_b2_d1_01: {
    text: 'Hoi, met Sanne. Ik lig nog ziek op de bank, maar ik ben heel benieuwd naar het nieuwe kantoor. Hoe ziet het eruit?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d1_02: {
    text: 'Goedemorgen. Ik werk de hele dag achter mijn beeldscherm en mijn ogen zijn vaak erg moe. Wat kan ik daaraan doen?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d1_03: {
    text: 'Heb je gehoord dat we elkaars presentaties gaan beoordelen in plaats van een examen te doen? Wat vind jij daarvan?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d1_04: {
    text: 'Gemeente, afdeling Verkeer, goedemiddag. Met Peter de Vries, waarmee kan ik u helpen?',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_05: {
    text: 'Ik heb gehoord over dat nieuwe carpoolprogramma, maar eerlijk gezegd rij ik liever alleen naar mijn werk.',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_06: {
    text: 'Ik hoor dat er in jouw winkel een groot personeelstekort is. Ik wil graag weten hoe je dat gaat oplossen.',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_07: {
    text: 'Hoi buur. Ik hoorde dat jij gezien hebt wat er met mijn fiets is gebeurd. Vertel eens.',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_08: {
    text: 'Goedemiddag. Ik begrijp dat u een nieuw voorstel heeft voor het werkuitje van dit jaar. Ik ben benieuwd.',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_09: {
    text: 'Goedemiddag. U heeft gisteren ons kantoor gecontroleerd. Ik ben benieuwd naar uw bevindingen.',
    voice: 'm',
    status: 'approved',
  },
  sim_b2_d2_10: {
    text: 'Hallo, ik begin volgende week en ik heb een uitnodiging voor de introductiedag gekregen. Wat gaat er die dag allemaal gebeuren?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_11: {
    text: 'Goedemiddag, ik ben journalist van het buurtblad. De school hier in de wijk verkoopt geen ongezonde snacks meer in de kantine. Wat vindt u van dat besluit?',
    voice: 'f',
    status: 'approved',
  },
  sim_b2_d2_12: {
    text: 'Welkom bij ons programma. In fabrieken nemen robots steeds meer werk over. Ik ben benieuwd wat u belangrijker vindt, efficiëntie of het behouden van banen.',
    voice: 'm',
    status: 'approved',
  },
};
