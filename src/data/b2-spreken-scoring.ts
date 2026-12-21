// How the content (inhoud) of each task is scored. Keyed by task id.
// The bands come from our own model, built from the CvTE Spreken II beoordelingsmodellen of
// 2023, 2024 and 2025 (see docs/spreken-rubric.md). The entries are written for OUR task texts,
// not copied from the official models: several of our task texts ask for something else.
// Written in Dutch because the evaluator works in Dutch.
// status: 'draft' = written by Claude, still to be checked by the user; 'approved' = checked.

/**
 * kort = Deel 1, inhoud 0/1. Strict: every part (elements) and every reason (count) asked → 1,
 *        anything missing → 0. Speaking time does not matter here (official 2024 #1).
 * P    = Deel 2, told with the pictures (count = number of pictures). Spreektijd rule applies.
 * A    = Deel 2, counted units: arguments, solutions, recommendations… (count = number asked).
 *        `requires` = what must come with them (e.g. an argument); without it inhoud ≤ 1.
 *        Spreektijd rule applies: one clear unit + speaking until the end → 3.
 * M    = Deel 2, an argued opinion where one argument is enough.
 * T    = Deel 2, two different acts, both required (elements = the two acts). One missing → 1,
 *        no spreektijd rule (official 2024 #6).
 * L    = Deel 2, name a number of things (count, unit). Fewer than asked → 1; all of them,
 *        clear, but stopped early → 2 (official 2023 #11).
 * lang = Deel 3, scored on three elements.
 */
export type InhoudTemplate = 'kort' | 'P' | 'A' | 'M' | 'T' | 'L' | 'lang';

export interface TaskScoring {
  template: InhoudTemplate;
  /** What the candidate must do: the language act and its subject. */
  taalhandeling: string;
  /** P: pictures to use; A, L, kort: arguments/reasons/things asked. */
  count?: number;
  /** A, M, L, kort: what is counted ("argumenten", "redenen", "aanbevelingen", …). */
  unit?: string;
  /** A: what must come with the counted units; without it inhoud is at most 1. */
  requires?: string;
  /** lang: the three elements; T: the two acts; kort: the parts the task asks for. */
  elements?: string[];
  /** Example of not doing the asked act (inhoud then at most 1, or 0 for kort). */
  notRealised?: string;
  /** Task-specific note for the evaluator. */
  nb?: string;
  status: 'draft' | 'approved';
}

/**
 * Total points (0–132, index) → estimated vaardigheidsscore. Our common table: the average of the
 * official 2024 and 2025 tables, rounded. 500 or more = B2 passed; here that is 74 points.
 */
export const vaardigheidsscoreTable: readonly number[] = [
  268, 298, 317, 328, 338, 346, 352, 358, 363, 368,
  372, 376, 379, 383, 387, 389, 392, 395, 398, 401,
  403, 406, 408, 411, 413, 415, 418, 420, 422, 424,
  426, 428, 430, 432, 433, 435, 437, 439, 441, 443,
  445, 446, 448, 450, 452, 454, 455, 457, 458, 460,
  461, 463, 465, 467, 468, 470, 472, 473, 475, 476,
  478, 480, 481, 483, 485, 486, 488, 490, 491, 493,
  494, 496, 497, 499, 501, 503, 504, 506, 507, 509,
  511, 512, 514, 515, 517, 519, 520, 522, 523, 525,
  527, 528, 530, 532, 534, 536, 538, 539, 541, 543,
  545, 547, 549, 550, 553, 555, 557, 559, 561, 563,
  565, 568, 571, 573, 576, 579, 581, 584, 588, 591,
  594, 598, 602, 607, 612, 617, 623, 630, 638, 649,
  663, 683, 716,
];

export const taskScoring: Record<string, TaskScoring> = {
  // ─── Examen 2025 ───────────────────────────────────────────────────────────────
  exam_b2_2025_01: {
    template: 'kort',
    taalhandeling: 'Duidelijke beschrijving van de nieuwe personeelsruimte, aan de hand van het plaatje.',
    status: 'approved',
  },
  exam_b2_2025_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke instructie hoe de medewerker de twee oefeningen moet uitvoeren.',
    elements: ['nekoefening', 'rugoefening'],
    notRealised: 'Men beschrijft alleen wat er op de plaatjes te zien is, zonder instructie te geven.',
    status: 'approved',
  },
  exam_b2_2025_03: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over alleen nakijken of uitgebreid verbeteren met suggesties, met twee redenen.',
    count: 2,
    unit: 'redenen',
    status: 'approved',
  },
  exam_b2_2025_04: {
    template: 'kort',
    taalhandeling: 'Duidelijke beschrijving van de huidige situatie en een duidelijk voorstel voor een betere plek voor de glasbak.',
    elements: ['huidige situatie (overlast bij de ingang)', 'voorstel voor een betere plek'],
    status: 'approved',
  },
  exam_b2_2025_05: {
    template: 'P',
    taalhandeling: 'Uitleggen hoe het mentorprogramma werkt.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het programma, zonder uit te leggen hoe het werkt.',
    status: 'approved',
  },
  exam_b2_2025_06: {
    template: 'A',
    taalhandeling: 'Een mening geven en aanbevelingen doen om de wachttijden te verkorten.',
    count: 2,
    unit: 'aanbevelingen',
    requires: 'een mening over de oplossingen (bijv. welke optie men beter vindt)',
    notRealised: 'Men beschrijft alleen het probleem of verklaart waarom de wachttijden lang zijn, zonder aanbeveling.',
    nb: 'Optie A en B uit de tabel tellen als aanbeveling; een eigen oplossing telt ook. Een aanbeveling als eigen standpunt ("ik vind dat we B moeten kiezen") geldt ook als mening.',
    status: 'approved',
  },
  exam_b2_2025_07: {
    template: 'P',
    taalhandeling: 'Vertellen wat er met het pakket gebeurd is.',
    count: 3,
    notRealised: 'Men klaagt alleen of geeft een mening over de bezorging, zonder te vertellen hoe het gegaan is.',
    status: 'approved',
  },
  exam_b2_2025_08: {
    template: 'M',
    taalhandeling: 'Een voorkeur voor een van de twee studiereizen geven en die onderbouwen.',
    unit: 'argumenten',
    notRealised: 'Men vergelijkt of beschrijft de reizen alleen, zonder een voorkeur te geven.',
    nb: 'De opdracht noemt geen aantal argumenten: één argument is voldoende. Argumenten uit de tabel of eigen argumenten tellen allebei.',
    status: 'approved',
  },
  exam_b2_2025_09: {
    template: 'P',
    taalhandeling: 'Nieuwe medewerkers uitleggen wat ze bij brand moeten doen (de procedure).',
    count: 3,
    notRealised: 'Men geeft alleen een mening over brandveiligheid, zonder de procedure uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2025_10: {
    template: 'P',
    taalhandeling: 'De ouders vertellen wat de klas die dag in Rotterdam gedaan heeft.',
    count: 3,
    notRealised: 'Men geeft bijvoorbeeld een advies of alleen een mening over Rotterdam.',
    nb: 'De volgorde van de activiteiten moet duidelijk zijn; de volgorde van de plaatjes hoeft niet aangehouden te worden.',
    status: 'approved',
  },
  exam_b2_2025_11: {
    template: 'A',
    taalhandeling: 'Een mening geven over het afsluiten van de straat voor autoverkeer.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men stelt alleen een vraag of beschrijft het plan, zonder mening.',
    status: 'approved',
  },
  exam_b2_2025_12: {
    template: 'A',
    taalhandeling: 'Een mening geven over wat belangrijker is: meer vrije tijd of meer geld verdienen.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (vrije tijd of geld)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat deeltijdwerk is, zonder mening.',
    status: 'approved',
  },
  exam_b2_2025_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over hoe kinderen (8–12 jaar) hun vrije tijd besteden, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: wat is onderzocht, welke activiteiten, 2014 tegenover 2024',
      'Twee opvallende veranderingen benoemen (bijv. sociale media 5% → 40%, sporten 40% → 20%)',
      'Mogelijke oorzaken en gevolgen van die veranderingen bespreken (ten minste één oorzaak en één gevolg)',
    ],
    status: 'approved',
  },

  // ─── Examen 2024 ───────────────────────────────────────────────────────────────
  exam_b2_2024_01: {
    template: 'kort',
    taalhandeling: 'De leerling een vraag stellen over zijn situatie en duidelijk uitleggen wat de regels zijn voor rijlessen met een blessure.',
    elements: [
      'een vraag naar de situatie van de leerling (bijv. hoe lang het herstel duurt, welke knie)',
      'uitleg van de regels voor rijlessen met een blessure',
    ],
    nb: 'De regels worden niet op juistheid beoordeeld: een aannemelijke regel is genoeg (bijv. pas weer les als de arts toestemming geeft).',
    status: 'approved',
  },
  exam_b2_2024_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over studeren naast het werk, met twee argumenten.',
    count: 2,
    unit: 'argumenten',
    status: 'approved',
  },
  exam_b2_2024_03: {
    template: 'kort',
    taalhandeling: 'De leidinggevende duidelijk vertellen wat er misging bij de bezorging en een oplossing voorstellen.',
    elements: [
      'melding van wat er misging (ontbrekende stoelen, beschadigde dozen)',
      'voorstel voor een oplossing',
    ],
    status: 'approved',
  },
  exam_b2_2024_04: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over het omgaan met moeilijke vragen uit het publiek, met twee praktische tips.',
    count: 2,
    unit: 'praktische tips',
    status: 'approved',
  },
  exam_b2_2024_05: {
    template: 'P',
    taalhandeling: 'De vriend uitleggen in welke stappen hij de kamer kan verven.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het resultaat of beschrijft de kamer, zonder de stappen uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn; de volgorde van de plaatjes hoeft niet aangehouden te worden.',
    status: 'approved',
  },
  exam_b2_2024_06: {
    template: 'P',
    taalhandeling: 'Vertellen hoe de vriendin haar tas in Antwerpen vergat en hoe dat is opgelost.',
    count: 3,
    notRealised: 'Men geeft bijvoorbeeld alleen een advies (beter op je tas letten) of een mening, zonder te vertellen wat er gebeurd is.',
    status: 'approved',
  },
  exam_b2_2024_07: {
    template: 'P',
    taalhandeling: 'De nieuwe bewoner uitleggen hoe hij een OV-chipkaart aanvraagt.',
    count: 3,
    notRealised: 'Men beschrijft alleen wat er op de plaatjes te zien is, zonder uit te leggen wat de bewoner moet doen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2024_08: {
    template: 'P',
    taalhandeling: 'De medestudent overtuigen om mee te doen aan de uitwisseling met Italië.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes, zonder te proberen de medestudent te overtuigen.',
    nb: 'Elk plaatje levert een argument (Rome zien, de taal leren, een internationaal netwerk); een eigen argument telt ook.',
    status: 'approved',
  },
  exam_b2_2024_09: {
    template: 'P',
    taalhandeling: 'Bij het cursuscentrum klagen: uitleggen waarom men ontevreden is over de cursus.',
    count: 3,
    notRealised: 'Men beschrijft alleen de cursus of stelt alleen een vraag, zonder te klagen.',
    nb: 'Plaatje 3 toont het telefoongesprek zelf. Het telt als gebruikt als men zegt wat men van het cursuscentrum wil (bijv. een klacht indienen, geld terug, een nieuwe cursus).',
    status: 'approved',
  },
  exam_b2_2024_10: {
    template: 'A',
    taalhandeling: 'De voor- en nadelen van hogeschool en universiteit bespreken en de vriend een aanbeveling geven.',
    count: 2,
    unit: 'argumenten (voor- of nadelen)',
    requires: 'een aanbeveling: hogeschool of universiteit',
    notRealised: 'Men somt alleen de gegevens uit de tabel op, zonder aanbeveling.',
    nb: 'De opdracht noemt "voor- en nadelen" (meervoud): twee argumenten voor de volle score. Argumenten uit de tabel of eigen argumenten tellen allebei. Een voorwaardelijke aanbeveling ("als je praktisch bent, kies dan de hogeschool") telt als aanbeveling.',
    status: 'approved',
  },
  exam_b2_2024_11: {
    template: 'P',
    taalhandeling: 'De collega uitleggen hoe de inzamelingsactie werkt en hem/haar vragen mee te doen.',
    count: 3,
    notRealised: 'Men beschrijft alleen wat er op de plaatjes gebeurt, zonder de collega te vragen mee te doen.',
    status: 'approved',
  },
  exam_b2_2024_12: {
    template: 'A',
    taalhandeling: 'Een mening geven over het verlagen van de maximumsnelheid op snelwegen naar 100 km/u.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat het voorstel is, zonder mening.',
    status: 'approved',
  },
  exam_b2_2024_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over geluidsoverlast in Nederlandse steden, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: wat is onderzocht (bronnen van geluidsoverlast), 2018 tegenover 2023',
      'Twee opvallende punten benoemen (bijv. verkeer 45% → 52%, overig 10% → 5%, buren 30% → 25%)',
      'Mogelijke oorzaken en oplossingen bespreken (ten minste één oorzaak en één oplossing)',
    ],
    status: 'approved',
  },

  // ─── Examen 2023 ───────────────────────────────────────────────────────────────
  exam_b2_2023_01: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over een scriptie schrijven of stage lopen, met twee argumenten.',
    count: 2,
    unit: 'argumenten',
    nb: 'Men mag de keuze beargumenteerd in het midden laten ("het hangt ervan af of je …"), als er twee argumenten zijn.',
    status: 'approved',
  },
  exam_b2_2023_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke uitleg wat de passagier bij de beveiligingspoort moet doen, aan de hand van het plaatje.',
    notRealised: 'Men beschrijft alleen het bordje of de poort, zonder te zeggen wat de passagier moet doen.',
    nb: 'Niet alle onderdelen van het bordje hoeven genoemd te worden, zolang de passagier duidelijk weet wat hij moet doen.',
    status: 'approved',
  },
  exam_b2_2023_03: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over de regeling voor weekenddiensten (meer beloning of iedereen evenveel diensten), met twee argumenten.',
    count: 2,
    unit: 'argumenten',
    status: 'approved',
  },
  exam_b2_2023_04: {
    template: 'kort',
    taalhandeling: 'De leidinggevende duidelijk uitleggen wat er met de laptop aan de hand is en om een oplossing vragen.',
    elements: [
      'uitleg van het probleem (laptop kapot, deadline)',
      'vraag om een oplossing (bijv. een leenlaptop of uitstel)',
    ],
    nb: 'Als de vraag onbeleefd overkomt, is inhoud 0.',
    status: 'approved',
  },
  exam_b2_2023_05: {
    template: 'A',
    taalhandeling: 'Met de buurman de overlast bespreken en twee mogelijke oplossingen geven.',
    count: 2,
    unit: 'oplossingen',
    notRealised: 'Men beschrijft alleen de overlast of klaagt over de buurman, zonder oplossing.',
    nb: 'Plaatje 1 toont het probleem; plaatje 2 (een brief) en plaatje 3 (de wijkagent) geven elk een oplossing. Een eigen oplossing telt ook.',
    status: 'approved',
  },
  exam_b2_2023_06: {
    template: 'P',
    taalhandeling: 'De stagiaire uitleggen hoe een werkdag van een sportjournalist eruitziet.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het vak of algemene tips, zonder de werkdag uit te leggen.',
    status: 'approved',
  },
  exam_b2_2023_07: {
    template: 'P',
    taalhandeling: 'De vriend overtuigen om ook bij de voedselbank te helpen.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes, zonder te proberen de vriend te overtuigen.',
    nb: 'Elk plaatje levert een argument (zinvol werk, mensen helpen, gezellige sfeer); een eigen argument telt ook.',
    status: 'approved',
  },
  exam_b2_2023_08: {
    template: 'P',
    taalhandeling: 'De ouders vertellen hoe een typische dag tijdens de stage in het ziekenhuis verliep.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over de stage of over werken in de zorg, zonder de dag te beschrijven.',
    status: 'approved',
  },
  exam_b2_2023_09: {
    template: 'A',
    taalhandeling: 'De voor- en nadelen van de twee huizen bespreken en de klant adviseren welk huis het beste past.',
    count: 2,
    unit: 'argumenten (voor- of nadelen)',
    requires: 'een advies: huis A of huis B',
    notRealised: 'Men beschrijft alleen de huizen, zonder advies.',
    nb: 'De wensen van de klant zijn niet gegeven: men mag ze zelf aannemen of het advies voorwaardelijk maken ("als u rust zoekt, dan huis A"). Argumenten uit de plaatjes of eigen argumenten tellen allebei.',
    status: 'approved',
  },
  exam_b2_2023_10: {
    template: 'P',
    taalhandeling: 'De vriend vertellen hoe de festivaldag verlopen is.',
    count: 3,
    notRealised: 'Men geeft bijvoorbeeld alleen een mening over festivals of een advies, zonder te vertellen hoe de dag verliep.',
    nb: 'Het verloop van de dag (ochtend, middag, avond) moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2023_11: {
    template: 'A',
    taalhandeling: 'Een mening geven over een "niet storen"-bord op het bureau tijdens geconcentreerd werk.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat zo\'n bord is, zonder mening.',
    status: 'approved',
  },
  exam_b2_2023_12: {
    template: 'A',
    taalhandeling: 'De journalist een mening geven over het rijbewijs vanaf 17 jaar onder begeleiding.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat het voorstel is, zonder mening.',
    status: 'approved',
  },
  exam_b2_2023_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over hoe Nederlanders van Nederland naar Engeland reizen, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: welke vervoermiddelen, 2015 tegenover 2023',
      'Twee opvallende trends benoemen (bijv. vliegtuig 72% → 58%, Eurostar 15% → 28%)',
      'Mogelijke oorzaken van die trends bespreken (ten minste twee oorzaken, bijv. één per trend)',
    ],
    status: 'approved',
  },

  // ─── Examen 2022 ───────────────────────────────────────────────────────────────
  exam_b2_2022_01: {
    template: 'kort',
    taalhandeling: 'De medestudent duidelijk vertellen dat de les niet doorgaat en wat dat voor de planning betekent.',
    elements: [
      'het nieuws: de docent is ziek, de les gaat vandaag niet door',
      'wat dit betekent voor de planning (bijv. de les wordt ingehaald, een toets schuift op)',
    ],
    nb: 'De gevolgen voor de planning mag men zelf bedenken; ze worden niet op juistheid beoordeeld.',
    status: 'approved',
  },
  exam_b2_2022_02: {
    template: 'kort',
    taalhandeling: 'De partner duidelijk vertellen wat er met de trein aan de hand is en een alternatief voorstellen.',
    elements: [
      'wat er aan de hand is (de trein rijdt niet door werkzaamheden)',
      'voorstel voor een alternatief (bijv. bus met overstap)',
    ],
    status: 'approved',
  },
  exam_b2_2022_03: {
    template: 'kort',
    taalhandeling: 'De buurvrouw duidelijk uitleggen hoe ze het medicijn moet gebruiken, aan de hand van het plaatje.',
    notRealised: 'Men geeft alleen een mening of beterschapswens, zonder te zeggen wat de apotheker zei.',
    nb: 'Niet alles van het plaatje hoeft genoemd te worden, zolang de buurvrouw duidelijk weet hoe ze het medicijn moet innemen.',
    status: 'approved',
  },
  exam_b2_2022_04: {
    template: 'kort',
    taalhandeling: 'De student duidelijk uitleggen wat het programma van de bezoekdag is, aan de hand van het plaatje.',
    notRealised: 'Men geeft alleen een mening over de bezoekdag, zonder het programma uit te leggen.',
    nb: 'Niet elk onderdeel en elke tijd hoeft genoemd te worden, zolang het verloop van de dag duidelijk is.',
    status: 'approved',
  },
  exam_b2_2022_05: {
    template: 'P',
    taalhandeling: 'De werkgever overtuigen om de reiskostenvergoeding te verhogen.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes of klaagt, zonder te proberen de werkgever te overtuigen.',
    nb: 'Plaatje 3 telt als gebruikt als men concreet om een hogere vergoeding vraagt of een aanvraag of formulier noemt.',
    status: 'approved',
  },
  exam_b2_2022_06: {
    template: 'P',
    taalhandeling: 'De vriend overtuigen om ook vrijwilliger te worden.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes of het werk, zonder te proberen de vriend te overtuigen.',
    nb: 'Elk plaatje levert een argument (kinderen helpen, leuke groep, waardering); een eigen argument telt ook.',
    status: 'approved',
  },
  exam_b2_2022_07: {
    template: 'A',
    taalhandeling: 'De voor- en nadelen van straattaal bespreken en zeggen wat men er zelf van vindt.',
    count: 2,
    unit: 'argumenten (voor- of nadelen)',
    requires: 'een eigen mening over straattaal',
    notRealised: 'Men legt alleen uit wat straattaal is, zonder voor- of nadelen en zonder mening.',
    nb: 'De opdracht noemt "voor- en nadelen" (meervoud): twee argumenten voor de volle score; een voordeel en een nadeel is ook goed.',
    status: 'approved',
  },
  exam_b2_2022_08: {
    template: 'M',
    taalhandeling: 'Uitleggen welke fiets men kiest en waarom.',
    unit: 'argumenten',
    notRealised: 'Men beschrijft of vergelijkt de fietsen alleen, zonder een keuze te maken.',
    nb: 'De opdracht noemt geen aantal argumenten: één argument is voldoende. Argumenten uit de plaatjes of eigen argumenten tellen allebei.',
    status: 'approved',
  },
  exam_b2_2022_09: {
    template: 'P',
    taalhandeling: 'De partner vertellen wat men die dag bij de krant gedaan heeft.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het werk van een journalist, zonder te vertellen wat men gedaan heeft.',
    status: 'approved',
  },
  exam_b2_2022_10: {
    template: 'P',
    taalhandeling: 'De buurman uitleggen in welke stappen men de vijver heeft aangelegd.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over de vijver of beschrijft de tuin, zonder de stappen uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2022_11: {
    template: 'P',
    taalhandeling: 'De leidinggevende uitleggen wat er met de handouts aan de hand is en hoe men het oplost.',
    count: 3,
    notRealised: 'Men verontschuldigt zich alleen of geeft een mening, zonder uit te leggen wat er aan de hand is.',
    nb: 'Plaatje 3 toont de oplossing; die kan als plan genoemd worden ("ik laat de digitale versie op het scherm zien").',
    status: 'approved',
  },
  exam_b2_2022_12: {
    template: 'P',
    taalhandeling: 'De vriend vertellen hoe men de blessure opliep en hoe de revalidatie gaat.',
    count: 3,
    notRealised: 'Men geeft alleen een advies (bijv. goed opwarmen) of een mening, zonder te vertellen wat er gebeurd is.',
    status: 'approved',
  },
  exam_b2_2022_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over de twee plannen voor de waterplas, aan de hand van de kaart en de tabel.',
    elements: [
      'Beide plannen presenteren: wat houden plan A (beschermd visgebied) en plan B (recreatiegebied) in',
      'De plannen vergelijken (verschillen, voor- en nadelen)',
      'Een aanbeveling voor een van de plannen, met twee argumenten',
    ],
    status: 'approved',
  },

  // ─── Examen 2021 ───────────────────────────────────────────────────────────────
  exam_b2_2021_01: {
    template: 'kort',
    taalhandeling: 'De medestudent duidelijk beschrijven wat er in de aankondiging op het bord staat.',
    notRealised: 'Men geeft alleen een mening over de bijeenkomst, zonder te zeggen wat er op het bord staat.',
    nb: 'De belangrijkste informatie moet duidelijk zijn: wat (verplichte bijeenkomst), wanneer (vrijdag 15 oktober, 14.30) en waar (aula B). Een verkeerde dag, tijd of plaats maakt de beschrijving onduidelijk.',
    status: 'approved',
  },
  exam_b2_2021_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over vaste locaties of rouleren bij de politie, met twee redenen.',
    count: 2,
    unit: 'redenen',
    status: 'approved',
  },
  exam_b2_2021_03: {
    template: 'kort',
    taalhandeling: 'De eigenaar duidelijk het huidige probleem beschrijven en een voorstel doen, aan de hand van de plaatjes.',
    elements: [
      'het huidige probleem (felle zon op de beeldschermen)',
      'voorstel voor een oplossing (zonwering voor de ramen)',
    ],
    status: 'approved',
  },
  exam_b2_2021_04: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over het verlagen van de minimumleeftijd voor een snorfiets naar 15 jaar, met twee argumenten.',
    count: 2,
    unit: 'argumenten',
    status: 'approved',
  },
  exam_b2_2021_05: {
    template: 'P',
    taalhandeling: 'De vriend vertellen hoe ons voedsel geproduceerd en verwerkt wordt, van boer tot winkel.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over gezond eten of een advies, zonder uit te leggen hoe voedsel geproduceerd en verwerkt wordt.',
    nb: 'De volgorde van de keten (boer → fabriek → winkel) moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2021_06: {
    template: 'A',
    taalhandeling: 'De vriend uitleggen wat er bij het kruispunt veranderd is, aan de hand van de plaatjes (oud en nieuw).',
    count: 2,
    unit: 'veranderingen',
    notRealised: 'Men geeft alleen een mening over het verkeer, zonder te vertellen wat er veranderd is.',
    nb: 'Twee plaatjes (oud en nieuw), daarom telt het aantal veranderingen in plaats van het aantal plaatjes. Een verandering is een verschil tussen oud en nieuw (bijv. verkeerslichten, zebrapaden, fietsstroken, groen). Alleen het nieuwe kruispunt beschrijven telt ook, als duidelijk is dat het nieuw is.',
    status: 'approved',
  },
  exam_b2_2021_07: {
    template: 'P',
    taalhandeling: 'De buurman vertellen wat er tijdens de reis naar Spanje gebeurd is.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over Spanje of een advies, zonder te vertellen wat er gebeurd is.',
    status: 'approved',
  },
  exam_b2_2021_08: {
    template: 'P',
    taalhandeling: 'De bezoeker uitleggen hoe betalen door de eeuwen heen veranderd is.',
    count: 3,
    notRealised: 'Men beschrijft alleen losse voorwerpen of geeft een mening over geld, zonder de verandering uit te leggen.',
    nb: 'De volgorde in de tijd (ruilhandel → munten en biljetten → digitaal betalen) moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2021_09: {
    template: 'P',
    taalhandeling: 'De collega vertellen waarom de les vandaag niet doorging.',
    count: 3,
    notRealised: 'Men klaagt alleen over de IT-afdeling of geeft een mening, zonder te vertellen wat er gebeurd is.',
    status: 'approved',
  },
  exam_b2_2021_10: {
    template: 'P',
    taalhandeling: 'De vriend vertellen wat er bij de kapper misging en wat voor bijzonders men zag.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over kappers of een advies, zonder te vertellen wat er gebeurd is.',
    nb: 'Plaatje 1 is het bijzondere dat men zag (de antieke klok); plaatje 2 en 3 zijn wat er misging.',
    status: 'approved',
  },
  exam_b2_2021_11: {
    template: 'P',
    taalhandeling: 'De nieuwe medewerker de klachtenprocedure uitleggen.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over klachten of klanten, zonder de procedure uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  exam_b2_2021_12: {
    template: 'A',
    taalhandeling: 'Een mening geven over spaaracties van supermarkten.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat een spaaractie is, zonder mening.',
    status: 'approved',
  },
  exam_b2_2021_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over de twee ontwerpen voor de nieuwe woonwijk, aan de hand van de kaarten en de tabel.',
    elements: [
      'Beide ontwerpen presenteren: wat houden ontwerp A (laagbouw, groen) en ontwerp B (hoogbouw, bij het station) in',
      'De ontwerpen vergelijken (verschillen, voor- en nadelen)',
      'Een aanbeveling voor het beste ontwerp, met twee argumenten',
    ],
    status: 'approved',
  },

  // ─── Oefenexamen 1 ─────────────────────────────────────────────────────────────
  sim_b2_d1_01: {
    template: 'kort',
    taalhandeling: 'Duidelijke beschrijving van de nieuwe werkruimte, aan de hand van het plaatje.',
    status: 'approved',
  },
  sim_b2_d1_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke instructie hoe de medewerker de oogoefening moet uitvoeren.',
    elements: ['de ogen stevig dichtknijpen', 'ver weg kijken (bijv. uit het raam)'],
    notRealised: 'Men beschrijft alleen wat er op de plaatjes te zien is, zonder instructie te geven.',
    status: 'approved',
  },
  sim_b2_d1_03: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over het beoordelen van elkaars presentaties in plaats van een examen, met twee redenen.',
    count: 2,
    unit: 'redenen',
    status: 'approved',
  },
  sim_b2_d1_04: {
    template: 'kort',
    taalhandeling: 'De gemeente duidelijk het huidige probleem beschrijven en een voorstel doen, aan de hand van de plaatjes.',
    elements: [
      'het huidige probleem (fietsen blokkeren de ingang)',
      'voorstel voor een oplossing (verbod voor de deur, fietsen naar de fietsenstalling)',
    ],
    status: 'approved',
  },
  sim_b2_d2_05: {
    template: 'P',
    taalhandeling: 'De collega overtuigen om mee te doen aan het carpoolprogramma.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes, zonder te proberen de collega te overtuigen.',
    nb: 'Elk plaatje levert een argument (gezellig, goedkoper, beter voor het milieu); een eigen argument telt ook.',
    status: 'approved',
  },
  sim_b2_d2_06: {
    template: 'A',
    taalhandeling: 'De regiomanager twee oplossingen voor het personeelstekort geven en uitleggen waarom het goede oplossingen zijn.',
    count: 2,
    unit: 'oplossingen',
    requires: 'een argument waarom het een goede oplossing is',
    notRealised: 'Men beschrijft of verklaart alleen het tekort, zonder oplossing.',
    status: 'approved',
  },
  sim_b2_d2_07: {
    template: 'P',
    taalhandeling: 'De buurman vertellen wat er met zijn fiets gebeurd is.',
    count: 3,
    notRealised: 'Men geeft bijvoorbeeld alleen een advies (de band laten plakken), zonder te vertellen wat er gebeurd is.',
    status: 'approved',
  },
  sim_b2_d2_08: {
    template: 'A',
    taalhandeling: 'De directie overtuigen van het nieuwe voorstel voor het werkuitje, met twee argumenten op basis van de tabel.',
    count: 2,
    unit: 'argumenten',
    notRealised: 'Men beschrijft alleen wat er in de tabel staat, zonder te proberen de directie te overtuigen.',
    nb: 'De argumenten gaan over het verschil uit de tabel (één duur diner tegenover drie interactieve kookworkshops verspreid over het jaar).',
    status: 'approved',
  },
  sim_b2_d2_09: {
    template: 'P',
    taalhandeling: 'De kantoormanager vertellen welke maatregelen hij moet nemen tegen de privacyproblemen.',
    count: 3,
    notRealised: 'Men beschrijft alleen de problemen op de plaatjes, zonder maatregelen te noemen.',
    nb: 'Bij elk plaatje hoort een maatregel (bijv. deuren plaatsen, schermen van het raam wegdraaien, kasten op slot doen).',
    status: 'approved',
  },
  sim_b2_d2_10: {
    template: 'P',
    taalhandeling: 'De nieuwe medewerker vertellen wat het programma van de introductiedag is.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het bedrijf of algemene tips, zonder het programma te vertellen.',
    nb: 'Bij elk onderdeel moet duidelijk zijn wat er gebeurt en hoe laat (of in welke volgorde).',
    status: 'approved',
  },
  sim_b2_d2_11: {
    template: 'A',
    taalhandeling: 'De journalist een mening geven over het verbod op ongezonde snacks in de schoolkantine.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat het besluit is, zonder mening.',
    status: 'approved',
  },
  sim_b2_d2_12: {
    template: 'A',
    taalhandeling: 'Vertellen wat men belangrijker vindt: efficiëntie of het behouden van banen.',
    count: 2,
    unit: 'redenen',
    requires: 'een keuze: efficiëntie of banen behouden',
    notRealised: 'Men beschrijft alleen de ontwikkeling (robots in fabrieken), zonder keuze.',
    status: 'approved',
  },
  sim_b2_d3_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over ouderen en internetgebruik, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: online winkelen 20% → 70%, beeldbellen 10% → 60% (tien jaar geleden tegenover nu)',
      'Twee problemen benoemen die kunnen ontstaan als ouderen geen internet gebruiken',
      'Voor elk probleem een oplossing',
    ],
    status: 'approved',
  },

  // ─── Oefenexamen 2 ─────────────────────────────────────────────────────────────
  sim_b2_d1_005: {
    template: 'kort',
    taalhandeling: 'De collega duidelijk beschrijven wat er in de aankondiging over de griepvaccinatie staat.',
    notRealised: 'Men geeft alleen een mening over vaccineren, zonder te zeggen wat er in de aankondiging staat.',
    nb: 'De belangrijkste informatie moet duidelijk zijn: wat (verplichte griepvaccinatie), wanneer (maandag 4 november, 10.00–12.00) en waar (behandelkamer 3). Een verkeerde dag, tijd of plaats maakt de beschrijving onduidelijk.',
    status: 'approved',
  },
  sim_b2_d1_006: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over beveiligingscamera\'s in de wijk, met twee redenen.',
    count: 2,
    unit: 'redenen',
    status: 'approved',
  },
  sim_b2_d1_007: {
    template: 'kort',
    taalhandeling: 'De directeur duidelijk beschrijven hoe de hal er voor en na de verbouwing uitzag, aan de hand van de plaatjes.',
    elements: ['de situatie vóór de verbouwing', 'de situatie na de verbouwing'],
    status: 'approved',
  },
  sim_b2_d1_008: {
    template: 'kort',
    taalhandeling: 'De nieuwe collega duidelijk uitleggen hoe het afvalscheidingssysteem op de poster werkt.',
    notRealised: 'Men geeft alleen een mening over afval scheiden, zonder uit te leggen wat er op de poster staat.',
    nb: 'Niet elk detail hoeft genoemd te worden, zolang de collega duidelijk weet welk afval in welke bak gaat.',
    status: 'approved',
  },
  sim_b2_d2_013: {
    template: 'P',
    taalhandeling: 'De nieuwe collega uitleggen hoe ze de bloeddruk correct meet.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes of geeft een mening, zonder de stappen uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  sim_b2_d2_014: {
    template: 'A',
    taalhandeling: 'Het team de opvallendste ontwikkelingen in de klachtenregistratie noemen, aan de hand van de tabel.',
    count: 2,
    unit: 'opvallende ontwikkelingen',
    notRealised: 'Men geeft alleen een mening over overlast of een oplossing, zonder ontwikkelingen uit de tabel te noemen.',
    nb: 'Een ontwikkeling is een verandering tussen 2022 en 2024 (bijv. geluidsoverlast 312 → 489, afvaloverlast bijna verdubbeld, parkeeroverlast gedaald).',
    status: 'approved',
  },
  sim_b2_d2_015: {
    template: 'P',
    taalhandeling: 'De ouders uitleggen hoe de aanmeldingsprocedure voor nieuwe leerlingen werkt.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over de school, zonder de procedure uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  sim_b2_d2_016: {
    template: 'T',
    taalhandeling: 'De directie het probleem van papierverspilling beschrijven en de oplossing (papierloos werken) voorstellen.',
    elements: [
      'beschrijving van het probleem (veel papier, constant printen, volle papierbak)',
      'de oplossing: een papierloze werkplek (laptop, digitale handtekening)',
    ],
    notRealised: 'Men geeft alleen een mening over duurzaamheid, zonder probleem of oplossing.',
    status: 'approved',
  },
  sim_b2_d2_017: {
    template: 'A',
    taalhandeling: 'De leidinggevende overtuigen dat nieuwe medewerkers meer BHV-training nodig hebben.',
    count: 2,
    unit: 'argumenten',
    notRealised: 'Men legt alleen uit wat BHV is, zonder te proberen de leidinggevende te overtuigen.',
    status: 'approved',
  },
  sim_b2_d2_018: {
    template: 'P',
    taalhandeling: 'De nieuwe inwoner uitleggen hoe hij een afspraak voor een paspoortaanvraag maakt.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes of geeft een mening, zonder de stappen uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'approved',
  },
  sim_b2_d2_019: {
    template: 'A',
    taalhandeling: 'De directie de opvallendste cijfers over de aanwezigheid bespreken, aan de hand van de tabel.',
    count: 2,
    unit: 'opvallende cijfers of ontwikkelingen',
    notRealised: 'Men geeft alleen een mening over spijbelen of een oplossing, zonder cijfers uit de tabel te bespreken.',
    nb: 'Bijvoorbeeld: elk kwartaal is de aanwezigheid hoger dan vorig jaar; in de loop van het jaar daalt ze (91% → 71%).',
    status: 'approved',
  },
  sim_b2_d2_020: {
    template: 'A',
    taalhandeling: 'Een mening geven over het verbod op nieuwe benzineauto\'s vanaf 2030.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat het plan is, zonder mening.',
    status: 'approved',
  },
  sim_b2_d3_020: {
    template: 'lang',
    taalhandeling: 'De gemeenteraad de resultaten van het onderzoek naar afvalscheiding per wijk presenteren.',
    elements: [
      'Beschrijving van de resultaten aan de hand van de grafiek (Centrum 42%, Noord 68%, Oost 71%, Zuid 55%; doel 65%)',
      'Bij elke wijk een mogelijke verklaring voor het percentage',
      'Twee manieren waarop de gemeente de afvalscheiding in de hele stad kan verbeteren',
    ],
    status: 'approved',
  },
  // ─── Training Deel 3 ───────────────────────────────────────────────────────────
  sim_b2_d3_14: {
    template: 'lang',
    taalhandeling: 'De directie de resultaten van een enquête onder medewerkers over thuiswerken presenteren en een advies geven, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: waar medewerkers het liefst werken, 2019 tegenover 2025 (volledig op kantoor 60% → 25%, deels thuis en deels op kantoor 30% → 55%, volledig thuis 10% → 20%)',
      'Twee opvallende veranderingen benoemen (bijv. de daling van volledig op kantoor, de stijging van deels thuis)',
      'Een advies aan de directie over thuiswerken, met twee argumenten',
    ],
    status: 'approved',
  },
  sim_b2_d3_15: {
    template: 'lang',
    taalhandeling: 'Ouders op een ouderavond de resultaten van een onderzoek naar het gebruik van sociale media door jongeren presenteren, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: tijd op sociale media per dag (jongeren 12–16 jaar), 2016 tegenover 2024 (minder dan 1 uur 40% → 15%, 1 tot 3 uur 45% → 45%, meer dan 3 uur 15% → 40%)',
      'Twee mogelijke gevolgen van deze ontwikkeling voor jongeren',
      'Bij elk gevolg een tip voor de ouders',
    ],
    status: 'approved',
  },
  sim_b2_d3_16: {
    template: 'lang',
    taalhandeling: 'De directie de resultaten van een proef met een vierdaagse werkweek presenteren en een advies geven, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de resultaten aan de hand van de grafiek, vóór tegenover tijdens de proef (ziekteverzuim 6% → 4%, medewerkers tevreden 65% → 85%, klanten tevreden over de bereikbaarheid 90% → 75%)',
      'Een voordeel en een nadeel van de vierdaagse werkweek voor het bedrijf',
      'Een advies of het bedrijf doorgaat met de vierdaagse werkweek, met twee argumenten',
    ],
    status: 'approved',
  },
  sim_b2_d3_17: {
    template: 'lang',
    taalhandeling: 'De gemeenteraad twee plannen voor het busvervoer presenteren, ze vergelijken en een aanbeveling geven, aan de hand van de afbeelding en de tabel.',
    elements: [
      'Beide plannen presenteren: wat houden plan A (gratis bus) en plan B (vaker rijden en nieuwe lijnen) in',
      'De plannen vergelijken (verschillen, voor- en nadelen)',
      'Een aanbeveling voor een van de plannen, met twee argumenten',
    ],
    status: 'approved',
  },
  sim_b2_d3_18: {
    template: 'lang',
    taalhandeling: 'Collega\'s de resultaten van een onderzoek onder mantelzorgers presenteren, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: mantelzorgers die zich zwaar belast voelen, per leeftijdsgroep (18–34 jaar 20%, 35–54 jaar 40%, 55–74 jaar 30%, 75 jaar en ouder 25%)',
      'Twee mogelijke oorzaken waardoor mantelzorgers zich zwaar belast voelen',
      'Twee manieren waarop de organisatie mantelzorgers kan helpen',
    ],
    status: 'approved',
  },
  sim_b2_d3_19: {
    template: 'lang',
    taalhandeling: 'In een cursus een presentatie geven over het plan voor een hogere vliegbelasting, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: CO2-uitstoot door vervoer per vervoermiddel (auto 45%, vliegtuig 30%, vrachtwagen 20%, trein 5%)',
      'Een mening over een hogere vliegbelasting, met twee argumenten',
      'Een nadeel van het plan en een oplossing daarvoor',
    ],
    status: 'approved',
  },
};
