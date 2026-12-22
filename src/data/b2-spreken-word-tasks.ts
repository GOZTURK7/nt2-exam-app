import type { WordTask } from '../types';

// Speaking tasks built on the program's words: the speaking step of a day's lesson
// (decision 2026-12-22, CLAUDE.md). Each task makes the learner use 3–6 words of the list in
// a natural situation; the model answer uses all of them. No transcription, no score: the
// learner listens back and marks the words used.
//
// Which day a task is on follows from its words (computeDays, src/lib/schedule.ts): the day
// that holds most of them. So the order here is only the order within a day.
// Instruction audio: npm run audio:generate kelime-gorevleri. Coverage: npm run content:check.
//
// Pilot (2026-12-22): the first 45 words (days 1–3 at 15 words a day), 10 tasks.
// Texts and model answers are ours, not from an exam.

const PREP = 20;
const SPEAK = 45;

export const b2SprekenWordTasks: WordTask[] = [
  // ── Sabah rutini (w 001–005) ──
  {
    id: 'wt_b2_sp_001',
    topicNl: 'Mijn ochtend',
    situationNl:
      'Een nieuwe collega vraagt hoe uw ochtend eruitziet voordat u naar uw werk gaat. Vertel wat u doet, in de goede volgorde.',
    translations: {
      tr: 'Yeni bir iş arkadaşınız, işe gitmeden önce sabahınızın nasıl geçtiğini soruyor. Neler yaptığınızı doğru sırayla anlatın.',
      en: 'A new colleague asks what your morning looks like before you go to work. Say what you do, in the right order.',
    },
    targetWords: ['w_b2_sp_001', 'w_b2_sp_002', 'w_b2_sp_003', 'w_b2_sp_004', 'w_b2_sp_005'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Doordeweeks sta ik meestal om half zeven op. Eerst ga ik douchen, want dan word ik echt wakker. Als ik weinig tijd heb, was ik me alleen even snel bij de wastafel. Daarna kleed ik me aan: op maandag iets netters, want dan hebben we overleg. Dan ontbijt ik samen met mijn kinderen, meestal brood met kaas en een kop thee. Om half acht stap ik op de fiets.',
  },

  // ── Giysi eylemleri (w 006–010) ──
  {
    id: 'wt_b2_sp_002',
    topicNl: 'De eerste gymles',
    situationNl:
      'Uw zoon van zes gaat voor het eerst naar gymles. Leg hem uit wat hij in de kleedkamer moet doen met zijn jas en zijn schoenen, voor en na de les.',
    translations: {
      tr: 'Altı yaşındaki oğlunuz ilk kez beden eğitimi dersine gidiyor. Soyunma odasında dersten önce ve sonra montu ve ayakkabılarıyla ne yapması gerektiğini ona açıklayın.',
      en: 'Your six-year-old son is going to his first PE lesson. Explain what he has to do in the changing room with his coat and shoes, before and after the lesson.',
    },
    targetWords: ['w_b2_sp_006', 'w_b2_sp_007', 'w_b2_sp_008', 'w_b2_sp_009', 'w_b2_sp_010'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Luister even, lieverd. In de kleedkamer doe je eerst de rits van je jas open en trek je je jas uit. Die hang je aan de haak. Dan maak je de veters van je schoenen los en doe je je schoenen uit. Daarna trek je je gymschoenen aan. Na de les doe je het andersom. Je trekt je eigen schoenen weer aan en je strikt je veters goed, zodat je niet valt. Als laatste trek je je jas aan en doe je de rits dicht.',
  },

  // ── Ev işleri (w 011–015) ──
  {
    id: 'wt_b2_sp_003',
    topicNl: 'Het huis schoonmaken',
    situationNl:
      'U woont samen met een huisgenoot. Het huis is vies en zaterdag komt er bezoek. Stel voor hoe jullie het werk verdelen.',
    translations: {
      tr: 'Bir ev arkadaşınızla birlikte yaşıyorsunuz. Ev kirli ve cumartesi misafir geliyor. İşleri nasıl paylaşacağınızı önerin.',
      en: 'You share a house with a housemate. The house is dirty and you have guests on Saturday. Suggest how you divide the work.',
    },
    targetWords: ['w_b2_sp_011', 'w_b2_sp_012', 'w_b2_sp_013', 'w_b2_sp_014', 'w_b2_sp_015'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Zullen we het werk eerlijk verdelen? Ik stel voor dat jij eerst de woonkamer opruimt, want daar liggen veel spullen van jou. Ik ga ondertussen afwassen, want het aanrecht staat vol. Daarna kun jij in de woonkamer en de gang stofzuigen. Als jij klaar bent, ga ik de keuken en de badkamer dweilen. De was moet ook nog opgehangen worden; dat doen we samen, dan zijn we sneller klaar. Wat vind jij?',
  },

  // ── Ev işleri + elektronik (w 016–020) ──
  {
    id: 'wt_b2_sp_004',
    topicNl: 'Op het huis passen',
    situationNl:
      'U gaat twee weken op vakantie. Uw buurvrouw past op uw huis. Leg haar uit wat ze moet doen.',
    translations: {
      tr: 'İki haftalığına tatile gidiyorsunuz. Komşunuz evinize göz kulak olacak. Ona ne yapması gerektiğini açıklayın.',
      en: 'You are going on holiday for two weeks. Your neighbour is looking after your house. Explain what she has to do.',
    },
    targetWords: ['w_b2_sp_016', 'w_b2_sp_017', 'w_b2_sp_018', 'w_b2_sp_019', 'w_b2_sp_020'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Fijn dat je op ons huis wilt passen. Als er pakketjes komen, kun je die gewoon in de gang neerzetten. Wil je elke ochtend even de ramen in de woonkamer openmaken, voor frisse lucht? Vergeet ze niet weer dicht te maken als je weggaat, zeker als het regent. Als het donker wordt, kun je de lamp bij het raam aanzetten; dan lijkt het alsof er iemand thuis is. En als het warm is, mag je de verwarming uitzetten. Heel erg bedankt!',
  },

  // ── Tercih & görüş (w 021–026) ──
  {
    id: 'wt_b2_sp_005',
    topicNl: 'Zee of bergen?',
    situationNl:
      'Een vriend vraagt: ga je deze zomer liever naar zee of naar de bergen? Vertel wat u kiest en waarom, en waarover u nog twijfelt.',
    translations: {
      tr: 'Bir arkadaşınız soruyor: Bu yaz denize mi yoksa dağlara mı gitmeyi tercih edersin? Neyi seçtiğinizi ve nedenini, neyde hâlâ tereddüt ettiğinizi anlatın.',
      en: 'A friend asks: would you rather go to the sea or to the mountains this summer? Say what you choose and why, and what you are still unsure about.',
    },
    targetWords: ['w_b2_sp_021', 'w_b2_sp_022', 'w_b2_sp_023', 'w_b2_sp_024', 'w_b2_sp_025', 'w_b2_sp_026'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Eerlijk gezegd twijfel ik nog. Normaal geef ik de voorkeur aan de bergen, want ik wandel het liefst in de natuur en het is daar niet zo heet. Maar mijn kinderen willen naar zee, omdat ze graag zwemmen. Of we echt naar zee gaan? Dat ligt eraan hoe duur de huisjes zijn. Als we iets betaalbaars vinden, kiezen we voor een week aan zee en een paar dagen in de bergen. Dan is iedereen tevreden.',
  },

  // ── Mening (w 027, 028, 030, 031) ──
  {
    id: 'wt_b2_sp_006',
    topicNl: 'Een smartphone voor kinderen',
    situationNl:
      'Op een ouderavond is de vraag: moeten kinderen op de basisschool een eigen smartphone hebben? Geef uw mening en noem twee argumenten.',
    translations: {
      tr: 'Bir veli toplantısında soru şu: İlkokuldaki çocukların kendi akıllı telefonu olmalı mı? Görüşünüzü söyleyin ve iki gerekçe verin.',
      en: "At a parents' evening the question is: should primary school children have their own smartphone? Give your opinion and two arguments.",
    },
    targetWords: ['w_b2_sp_027', 'w_b2_sp_028', 'w_b2_sp_030', 'w_b2_sp_031'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Naar mijn mening hebben kinderen op de basisschool nog geen eigen smartphone nodig. Ik ben ervan overtuigd dat ze dan minder buiten spelen en minder met andere kinderen praten. Bovendien zien ze op internet veel dingen die niet geschikt zijn voor jonge kinderen. Volgens mij is een eenvoudige telefoon genoeg, zodat ze hun ouders kunnen bellen als dat nodig is. Een smartphone kan later, op de middelbare school.',
  },

  // ── Mening (w 029, 032–034) ──
  {
    id: 'wt_b2_sp_007',
    topicNl: 'Met de fiets naar het werk',
    situationNl:
      'Uw werkgever wil dat meer mensen met de fiets naar het werk komen. Een collega vraagt wat u daarvan vindt. Geef uw mening met een reden en sluit af met een conclusie.',
    translations: {
      tr: 'İşvereniniz daha çok kişinin işe bisikletle gelmesini istiyor. Bir iş arkadaşınız bu konuda ne düşündüğünüzü soruyor. Görüşünüzü bir gerekçeyle söyleyin ve bir sonuçla bitirin.',
      en: 'Your employer wants more people to cycle to work. A colleague asks what you think about it. Give your opinion with a reason and end with a conclusion.',
    },
    targetWords: ['w_b2_sp_029', 'w_b2_sp_032', 'w_b2_sp_033', 'w_b2_sp_034'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Wat mij betreft is dat een goed plan. In mijn ogen is fietsen gezond: je beweegt elke dag een half uur zonder dat je naar de sportschool hoeft. Het is ook goed voor het milieu en je staat niet in de file. Daarom fiets ik zelf al twee jaar naar mijn werk, behalve als het heel hard regent. Kortom: als je niet te ver weg woont, is de fiets de beste keuze.',
  },

  // ── Giysi parçaları (w 037–039, 041, 043) ──
  {
    id: 'wt_b2_sp_008',
    topicNl: 'Een jas met gebreken',
    situationNl:
      'U hebt online een winterjas gekocht, maar er zijn problemen mee. U belt de klantenservice. Leg uit wat er mis is en zeg wat u wilt.',
    translations: {
      tr: 'İnternetten bir kışlık mont aldınız ama montta sorunlar var. Müşteri hizmetlerini arıyorsunuz. Neyin yanlış olduğunu açıklayın ve ne istediğinizi söyleyin.',
      en: 'You bought a winter coat online, but there are problems with it. You call customer service. Explain what is wrong and say what you want.',
    },
    targetWords: ['w_b2_sp_037', 'w_b2_sp_038', 'w_b2_sp_039', 'w_b2_sp_041', 'w_b2_sp_043'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Goedemiddag, ik heb vorige week een winterjas bij u besteld, maar ik ben er niet tevreden over. De rits gaat niet goed dicht; hij blijft steeds halverwege hangen. Er ontbreekt ook een knoop aan de voorkant, en onder de arm is de naad al open. Bovendien zijn de mouwen veel te lang, terwijl ik mijn gewone maat heb besteld. Ik wil de jas graag terugsturen en mijn geld terugkrijgen. Hoe werkt dat?',
  },

  // ── Giysi parçaları (w 035, 036, 040, 042) ──
  {
    id: 'wt_b2_sp_009',
    topicNl: 'Kleding voor een sollicitatie',
    situationNl:
      'U hebt morgen een sollicitatiegesprek. Een vriendin vraagt wat u gaat aantrekken. Beschrijf uw kleding zo precies mogelijk.',
    translations: {
      tr: 'Yarın bir iş görüşmeniz var. Bir arkadaşınız ne giyeceğinizi soruyor. Kıyafetlerinizi olabildiğince ayrıntılı anlatın.',
      en: 'You have a job interview tomorrow. A friend asks what you are going to wear. Describe your clothes as precisely as possible.',
    },
    targetWords: ['w_b2_sp_035', 'w_b2_sp_036', 'w_b2_sp_040', 'w_b2_sp_042'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Ik trek mijn donkerblauwe broek aan met een zwarte leren riem. Daarbij draag ik een wit overhemd met een nette kraag. De stof is katoen, dus het is niet te warm. Daaroverheen doe ik een grijs colbert aan. Aan mijn voeten draag ik zwarte schoenen; gisteren heb ik er nieuwe veters in gedaan, want de oude waren kapot. Ik wil er netjes uitzien, maar ik wil me ook prettig voelen.',
  },

  // ── Aksesuar (w 044, 045) + 042, 023 ──
  {
    id: 'wt_b2_sp_010',
    topicNl: 'Een cadeau kopen',
    situationNl:
      'Uw zus is bijna jarig. U bent in een sieradenwinkel. Vertel de verkoper wat u zoekt en wat uw zus mooi vindt.',
    translations: {
      tr: 'Kız kardeşinizin doğum günü yaklaşıyor. Bir takı dükkânındasınız. Satıcıya ne aradığınızı ve kız kardeşinizin neyi beğendiğini anlatın.',
      en: "Your sister's birthday is coming up. You are in a jewellery shop. Tell the shop assistant what you are looking for and what your sister likes.",
    },
    targetWords: ['w_b2_sp_044', 'w_b2_sp_045', 'w_b2_sp_042', 'w_b2_sp_023'],
    prepSeconds: PREP,
    speakSeconds: SPEAK,
    modelAnswer:
      'Goedemiddag, ik zoek een cadeau voor mijn zus. Ze wordt volgende week dertig. Ik denk aan een ketting of een armband. Ze draagt het liefst eenvoudige sieraden, niet te groot en niet te druk. Welk materiaal raadt u aan? Ze krijgt van sommige metalen uitslag, dus zilver is misschien het beste. Mijn budget is ongeveer zestig euro. Heeft u iets moois in die prijsklasse?',
  },
];
