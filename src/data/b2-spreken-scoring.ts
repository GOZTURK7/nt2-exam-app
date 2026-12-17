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
    status: 'draft',
  },
  exam_b2_2025_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke instructie hoe de medewerker de twee oefeningen moet uitvoeren.',
    elements: ['nekoefening', 'rugoefening'],
    notRealised: 'Men beschrijft alleen wat er op de plaatjes te zien is, zonder instructie te geven.',
    status: 'draft',
  },
  exam_b2_2025_03: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over alleen nakijken of uitgebreid verbeteren met suggesties, met twee redenen.',
    count: 2,
    unit: 'redenen',
    status: 'draft',
  },
  exam_b2_2025_04: {
    template: 'kort',
    taalhandeling: 'Duidelijke beschrijving van de huidige situatie en een duidelijk voorstel voor een betere plek voor de glasbak.',
    elements: ['huidige situatie (overlast bij de ingang)', 'voorstel voor een betere plek'],
    status: 'draft',
  },
  exam_b2_2025_05: {
    template: 'P',
    taalhandeling: 'Uitleggen hoe het mentorprogramma werkt.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het programma, zonder uit te leggen hoe het werkt.',
    status: 'draft',
  },
  exam_b2_2025_06: {
    template: 'A',
    taalhandeling: 'Een mening geven en aanbevelingen doen om de wachttijden te verkorten.',
    count: 2,
    unit: 'aanbevelingen',
    requires: 'een mening over de oplossingen (bijv. welke optie men beter vindt)',
    notRealised: 'Men beschrijft alleen het probleem of verklaart waarom de wachttijden lang zijn, zonder aanbeveling.',
    nb: 'Optie A en B uit de tabel tellen als aanbeveling; een eigen oplossing telt ook. Een aanbeveling als eigen standpunt ("ik vind dat we B moeten kiezen") geldt ook als mening.',
    status: 'draft',
  },
  exam_b2_2025_07: {
    template: 'P',
    taalhandeling: 'Vertellen wat er met het pakket gebeurd is.',
    count: 3,
    notRealised: 'Men klaagt alleen of geeft een mening over de bezorging, zonder te vertellen hoe het gegaan is.',
    status: 'draft',
  },
  exam_b2_2025_08: {
    template: 'M',
    taalhandeling: 'Een voorkeur voor een van de twee studiereizen geven en die onderbouwen.',
    unit: 'argumenten',
    notRealised: 'Men vergelijkt of beschrijft de reizen alleen, zonder een voorkeur te geven.',
    nb: 'De opdracht noemt geen aantal argumenten: één argument is voldoende. Argumenten uit de tabel of eigen argumenten tellen allebei.',
    status: 'draft',
  },
  exam_b2_2025_09: {
    template: 'P',
    taalhandeling: 'Nieuwe medewerkers uitleggen wat ze bij brand moeten doen (de procedure).',
    count: 3,
    notRealised: 'Men geeft alleen een mening over brandveiligheid, zonder de procedure uit te leggen.',
    nb: 'De volgorde van de stappen moet duidelijk zijn.',
    status: 'draft',
  },
  exam_b2_2025_10: {
    template: 'P',
    taalhandeling: 'De ouders vertellen wat de klas die dag in Rotterdam gedaan heeft.',
    count: 3,
    notRealised: 'Men geeft bijvoorbeeld een advies of alleen een mening over Rotterdam.',
    nb: 'De volgorde van de activiteiten moet duidelijk zijn; de volgorde van de plaatjes hoeft niet aangehouden te worden.',
    status: 'draft',
  },
  exam_b2_2025_11: {
    template: 'A',
    taalhandeling: 'Een mening geven over het afsluiten van de straat voor autoverkeer.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men stelt alleen een vraag of beschrijft het plan, zonder mening.',
    status: 'draft',
  },
  exam_b2_2025_12: {
    template: 'A',
    taalhandeling: 'Een mening geven over wat belangrijker is: meer vrije tijd of meer geld verdienen.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (vrije tijd of geld)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat deeltijdwerk is, zonder mening.',
    status: 'draft',
  },
  exam_b2_2025_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over hoe kinderen (8–12 jaar) hun vrije tijd besteden, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: wat is onderzocht, welke activiteiten, 2014 tegenover 2024',
      'Twee opvallende veranderingen benoemen (bijv. sociale media 5% → 40%, sporten 40% → 20%)',
      'Mogelijke oorzaken en gevolgen van die veranderingen bespreken (ten minste één oorzaak en één gevolg)',
    ],
    status: 'draft',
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
    status: 'draft',
  },
  exam_b2_2023_02: {
    template: 'kort',
    taalhandeling: 'Duidelijke uitleg wat de passagier bij de beveiligingspoort moet doen, aan de hand van het plaatje.',
    notRealised: 'Men beschrijft alleen het bordje of de poort, zonder te zeggen wat de passagier moet doen.',
    nb: 'Niet alle onderdelen van het bordje hoeven genoemd te worden, zolang de passagier duidelijk weet wat hij moet doen.',
    status: 'draft',
  },
  exam_b2_2023_03: {
    template: 'kort',
    taalhandeling: 'Duidelijke mening over de regeling voor weekenddiensten (meer beloning of iedereen evenveel diensten), met twee argumenten.',
    count: 2,
    unit: 'argumenten',
    status: 'draft',
  },
  exam_b2_2023_04: {
    template: 'kort',
    taalhandeling: 'De leidinggevende duidelijk uitleggen wat er met de laptop aan de hand is en om een oplossing vragen.',
    elements: [
      'uitleg van het probleem (laptop kapot, deadline)',
      'vraag om een oplossing (bijv. een leenlaptop of uitstel)',
    ],
    nb: 'Als de vraag onbeleefd overkomt, is inhoud 0.',
    status: 'draft',
  },
  exam_b2_2023_05: {
    template: 'A',
    taalhandeling: 'Met de buurman de overlast bespreken en twee mogelijke oplossingen geven.',
    count: 2,
    unit: 'oplossingen',
    notRealised: 'Men beschrijft alleen de overlast of klaagt over de buurman, zonder oplossing.',
    nb: 'Plaatje 1 toont het probleem; plaatje 2 (een brief) en plaatje 3 (de wijkagent) geven elk een oplossing. Een eigen oplossing telt ook.',
    status: 'draft',
  },
  exam_b2_2023_06: {
    template: 'P',
    taalhandeling: 'De stagiaire uitleggen hoe een werkdag van een sportjournalist eruitziet.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over het vak of algemene tips, zonder de werkdag uit te leggen.',
    status: 'draft',
  },
  exam_b2_2023_07: {
    template: 'P',
    taalhandeling: 'De vriend overtuigen om ook bij de voedselbank te helpen.',
    count: 3,
    notRealised: 'Men beschrijft alleen de plaatjes, zonder te proberen de vriend te overtuigen.',
    nb: 'Elk plaatje levert een argument (zinvol werk, mensen helpen, gezellige sfeer); een eigen argument telt ook.',
    status: 'draft',
  },
  exam_b2_2023_08: {
    template: 'P',
    taalhandeling: 'De ouders vertellen hoe een typische dag tijdens de stage in het ziekenhuis verliep.',
    count: 3,
    notRealised: 'Men geeft alleen een mening over de stage of over werken in de zorg, zonder de dag te beschrijven.',
    status: 'draft',
  },
  exam_b2_2023_09: {
    template: 'A',
    taalhandeling: 'De voor- en nadelen van de twee huizen bespreken en de klant adviseren welk huis het beste past.',
    count: 2,
    unit: 'argumenten (voor- of nadelen)',
    requires: 'een advies: huis A of huis B',
    notRealised: 'Men beschrijft alleen de huizen, zonder advies.',
    nb: 'De wensen van de klant zijn niet gegeven: men mag ze zelf aannemen of het advies voorwaardelijk maken ("als u rust zoekt, dan huis A"). Argumenten uit de plaatjes of eigen argumenten tellen allebei.',
    status: 'draft',
  },
  exam_b2_2023_10: {
    template: 'P',
    taalhandeling: 'De vriend vertellen hoe de festivaldag verlopen is.',
    count: 3,
    notRealised: 'Men geeft bijvoorbeeld alleen een mening over festivals of een advies, zonder te vertellen hoe de dag verliep.',
    nb: 'Het verloop van de dag (ochtend, middag, avond) moet duidelijk zijn.',
    status: 'draft',
  },
  exam_b2_2023_11: {
    template: 'A',
    taalhandeling: 'Een mening geven over een "niet storen"-bord op het bureau tijdens geconcentreerd werk.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat zo\'n bord is, zonder mening.',
    status: 'draft',
  },
  exam_b2_2023_12: {
    template: 'A',
    taalhandeling: 'De journalist een mening geven over het rijbewijs vanaf 17 jaar onder begeleiding.',
    count: 2,
    unit: 'argumenten',
    requires: 'een mening (voor of tegen)',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat het voorstel is, zonder mening.',
    status: 'draft',
  },
  exam_b2_2023_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over hoe Nederlanders van Nederland naar Engeland reizen, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: welke vervoermiddelen, 2015 tegenover 2023',
      'Twee opvallende trends benoemen (bijv. vliegtuig 72% → 58%, Eurostar 15% → 28%)',
      'Mogelijke oorzaken van die trends bespreken (ten minste twee oorzaken, bijv. één per trend)',
    ],
    status: 'draft',
  },
};
