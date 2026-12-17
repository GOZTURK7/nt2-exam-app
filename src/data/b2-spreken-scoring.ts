// How the content (inhoud) of each task is scored. Keyed by task id.
// The bands come from one template for every set: the CvTE 2025 Spreken II beoordelingsmodel
// (see docs/spreken-rubric.md). The entries are written for OUR task texts, not copied from
// the official model: several of our task texts ask for something else than the original.
// Written in Dutch because the evaluator works in Dutch.
// status: 'draft' = written by Claude, still to be checked by the user; 'approved' = checked.

/**
 * kort = Deel 1, inhoud 0/1. With several parts (elements) or reasons (count): all of them → 1;
 *        not all but still speaking when the time ran out → 1 (spreektijd rule); otherwise 0.
 * P    = Deel 2, told with the pictures (count = number of pictures)
 * A    = Deel 2, with arguments, recommendations or solutions (count = number asked)
 * M    = Deel 2, an argued opinion where one argument is enough
 * lang = Deel 3, scored on three elements
 */
export type InhoudTemplate = 'kort' | 'P' | 'A' | 'M' | 'lang';

export interface TaskScoring {
  template: InhoudTemplate;
  /** What the candidate must do: the language act and its subject. */
  taalhandeling: string;
  /** P: pictures to use; A, kort: arguments/reasons/recommendations asked. */
  count?: number;
  /** A, M, kort: what is counted ("argumenten", "redenen", "aanbevelingen", …). */
  unit?: string;
  /** lang: the three elements; kort: the parts the task asks for. */
  elements?: string[];
  /** Example of not doing the asked act (inhoud then at most 1, or 0 for kort). */
  notRealised?: string;
  /** Task-specific note for the evaluator. */
  nb?: string;
  status: 'draft' | 'approved';
}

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
    unit: 'aanbevelingen, elk met een argument',
    notRealised: 'Men beschrijft alleen het probleem of verklaart waarom de wachttijden lang zijn, zonder aanbeveling.',
    nb: 'Optie A en B uit de tabel tellen als aanbeveling; een eigen oplossing telt ook.',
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
    notRealised: 'Men stelt alleen een vraag of beschrijft het plan, zonder mening.',
    status: 'draft',
  },
  exam_b2_2025_12: {
    template: 'A',
    taalhandeling: 'Een mening geven over wat belangrijker is: meer vrije tijd of meer geld verdienen.',
    count: 2,
    unit: 'argumenten',
    notRealised: 'Men legt bijvoorbeeld alleen uit wat deeltijdwerk is, zonder mening.',
    status: 'draft',
  },
  exam_b2_2025_13: {
    template: 'lang',
    taalhandeling: 'Een presentatie geven over hoe kinderen (8–12 jaar) hun vrije tijd besteden, aan de hand van de grafiek.',
    elements: [
      'Beschrijving van de grafiek: wat is onderzocht, welke activiteiten, 2014 tegenover 2024',
      'Twee opvallende veranderingen benoemen, met cijfers (bijv. sociale media 5% → 40%, sporten 40% → 20%)',
      'Mogelijke oorzaken en gevolgen van die veranderingen bespreken (ten minste één oorzaak en één gevolg)',
    ],
    status: 'draft',
  },
};
