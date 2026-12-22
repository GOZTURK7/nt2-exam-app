import type { WordTask } from '../types';

// Speaking tasks built on the program's words: the speaking step of a day's lesson
// (decision 2026-12-22, CLAUDE.md). Each task makes the learner use 3–6 words of the list in
// a natural situation; the model answer uses all of them. No transcription, no score: the
// learner listens back and marks the words used.
//
// Each task is modelled on one exam part and has that part's timing (user feedback on the
// pilot, 2026-12-22): Deel 1 5 s / 20 s, Deel 2 15 s / 30 s, Deel 3 2 min / 2 min. Every task
// has something to look at, as in the exam: Deel 1 and 2 a picture that shows the target words
// (so looking at it calls them up), Deel 3 a table drawn by the app.
// Model answers fit the time: Deel 1 ≈ 35 words, Deel 2 ≈ 50, Deel 3 ≈ 200.
//
// Which day a task is on follows from its words (computeDays, src/lib/schedule.ts): the day
// that holds most of them; within a day the tasks go Deel 1 → 2 → 3, as in the exam.
// Media: npm run images:prompts | images:import | images:review | audio:generate kelime-gorevleri.
// Coverage: npm run content:check.
//
// Pilot (2026-12-22): the first 45 words (days 1–3 at 15 words a day), 12 tasks.
// Texts and model answers are ours, not from an exam; the numbers in the tables are made up.

const DEEL1 = { deel: 1, prepSeconds: 5, speakSeconds: 20 } as const;
const DEEL2 = { deel: 2, prepSeconds: 15, speakSeconds: 30 } as const;
const DEEL3 = { deel: 3, prepSeconds: 120, speakSeconds: 120 } as const;

export const b2SprekenWordTasks: WordTask[] = [
  // ── Sabah rutini (w 001–005) ──
  {
    id: 'wt_b2_sp_001',
    ...DEEL2,
    topicNl: 'Mijn ochtend',
    situationNl:
      'Een nieuwe collega vraagt hoe uw ochtend eruitziet voordat u naar uw werk gaat. Kijk naar de plaatjes. Vertel wat u doet, in de goede volgorde.',
    translations: {
      tr: 'Yeni bir iş arkadaşınız, işe gitmeden önce sabahınızın nasıl geçtiğini soruyor. Resimlere bakın. Neler yaptığınızı doğru sırayla anlatın.',
      en: 'A new colleague asks what your morning looks like before you go to work. Look at the pictures. Say what you do, in the right order.',
    },
    targetWords: ['w_b2_sp_001', 'w_b2_sp_004', 'w_b2_sp_003', 'w_b2_sp_002', 'w_b2_sp_005'],
    imageLabels: [
      'Plaatje 1: Een slaapkamer in de vroege ochtend. Op het nachtkastje staat een digitale wekker met 6:30. Een man van ongeveer 35 jaar stapt uit bed en rekt zich uit.',
      'Plaatje 2: Dezelfde man staat onder de douche achter een matglazen douchewand (alleen zijn hoofd en schouders zijn te zien) en wast zich met zeep. Er hangt een handdoek klaar.',
      'Plaatje 3: Dezelfde man kleedt zich aan in de slaapkamer: hij trekt een overhemd aan. Op het bed liggen een broek en sokken.',
      'Plaatje 4: Dezelfde man zit aan de keukentafel en ontbijt: brood met kaas en een kop koffie.',
    ],
    modelAnswer:
      'Om half zeven gaat mijn wekker en sta ik op. Eerst ga ik douchen: ik was me snel, want dan word ik wakker. Daarna kleed ik me aan in de slaapkamer. Om kwart over zeven ontbijt ik, meestal brood met kaas en een kop koffie. Dan ga ik naar mijn werk.',
  },

  // ── Giysi eylemleri (w 006–010) ──
  {
    id: 'wt_b2_sp_002',
    ...DEEL1,
    topicNl: 'Nieuwe schoenen',
    situationNl:
      'U helpt uw dochter van vijf. Ze wil haar nieuwe schoenen aantrekken, maar er zit een knoop in de veters. Kijk naar het plaatje. Leg haar uit wat ze moet doen.',
    translations: {
      tr: 'Beş yaşındaki kızınıza yardım ediyorsunuz. Yeni ayakkabılarını giymek istiyor ama bağcıklar düğümlenmiş. Resme bakın. Ona ne yapması gerektiğini açıklayın.',
      en: 'You are helping your five-year-old daughter. She wants to put on her new shoes, but the laces are in a knot. Look at the picture. Explain what she has to do.',
    },
    targetWords: ['w_b2_sp_007', 'w_b2_sp_009', 'w_b2_sp_006'],
    imageLabels: [
      'Een meisje van ongeveer vijf jaar zit op een krukje in de gang. Ze houdt een nieuwe sportschoen vast; de veters zitten in een grote knoop. Ze kijkt er een beetje boos naar. De andere schoen staat naast haar op de grond.',
    ],
    modelAnswer:
      'Kijk, lieverd. Eerst maak je de knoop in de veters los. Dan trek je je schoenen aan. Nu strik je de veters: je maakt een lus en je trekt hem goed vast. Klaar!',
  },
  {
    id: 'wt_b2_sp_003',
    ...DEEL1,
    topicNl: 'In de wachtkamer',
    situationNl:
      'U zit met uw zoon van zes in een warme wachtkamer. Hij heeft het heel warm in zijn dikke jas. Kijk naar het plaatje. Zeg wat hij nu moet doen, en wat straks, als jullie weer naar buiten gaan.',
    translations: {
      tr: 'Altı yaşındaki oğlunuzla sıcak bir bekleme salonunda oturuyorsunuz. Kalın montunun içinde çok terlemiş. Resme bakın. Şimdi ne yapması gerektiğini ve birazdan dışarı çıkarken ne yapacağını söyleyin.',
      en: 'You are sitting with your six-year-old son in a warm waiting room. He is very hot in his thick coat. Look at the picture. Say what he should do now, and later, when you go outside again.',
    },
    targetWords: ['w_b2_sp_008', 'w_b2_sp_010', 'w_b2_sp_009'],
    imageLabels: [
      'Een warme wachtkamer bij de huisarts. Een jongen van ongeveer zes jaar zit op een stoel in een dikke winterjas; de rits is helemaal dicht tot aan zijn kin. Hij heeft rode wangen en zweet. Door het raam zie je dat het buiten sneeuwt.',
    ],
    modelAnswer:
      'Je hebt het warm, hè? Doe de rits maar open en trek je jas uit. Straks, als we naar buiten gaan, trek je hem weer aan en doe je de rits dicht. Het sneeuwt!',
  },

  // ── Ev işleri (w 011–015) ──
  {
    id: 'wt_b2_sp_004',
    ...DEEL2,
    topicNl: 'Het huis schoonmaken',
    situationNl:
      'U woont samen met een huisgenoot. Zaterdag komt er bezoek, maar het huis is een rommel. Kijk naar het plaatje. Stel voor hoe jullie het werk verdelen.',
    translations: {
      tr: 'Bir ev arkadaşınızla birlikte yaşıyorsunuz. Cumartesi misafir geliyor ama ev darmadağın. Resme bakın. İşleri nasıl paylaşacağınızı önerin.',
      en: 'You share a house with a housemate. You have guests on Saturday, but the house is a mess. Look at the picture. Suggest how you divide the work.',
    },
    targetWords: ['w_b2_sp_011', 'w_b2_sp_013', 'w_b2_sp_012', 'w_b2_sp_014', 'w_b2_sp_015'],
    imageLabels: [
      'Een rommelige woonkamer met open keuken. Op de bank en op de vloer liggen kleren, tijdschriften en schoenen, en op het tapijt liggen kruimels en stof. Op het aanrecht staat een stapel vuile vaat en pannen. Op de keukenvloer zie je modderige voetstappen. Naast een leeg droogrek staat een wasmand vol natte was.',
    ],
    modelAnswer:
      'Zullen we het werk verdelen? Ik stel voor dat jij de woonkamer opruimt en daarna stofzuigt. Ik ga ondertussen afwassen, want het aanrecht staat vol. Daarna dweil ik de keukenvloer. De was moet ook nog opgehangen worden; dat doen we samen, dan zijn we sneller klaar. Is dat goed?',
  },

  // ── Ev işleri + elektronik (w 015–020) ──
  {
    id: 'wt_b2_sp_005',
    ...DEEL1,
    topicNl: 'Het koffieapparaat',
    situationNl:
      'U werkt op een kantoor. Een nieuwe collega wil koffie zetten met het koffieapparaat. Kijk naar het plaatje. Leg uit hoe het werkt.',
    translations: {
      tr: 'Bir ofiste çalışıyorsunuz. Yeni bir iş arkadaşınız kahve makinesiyle kahve yapmak istiyor. Resme bakın. Makinenin nasıl çalıştığını açıklayın.',
      en: 'You work in an office. A new colleague wants to make coffee with the coffee machine. Look at the picture. Explain how it works.',
    },
    targetWords: ['w_b2_sp_019', 'w_b2_sp_016', 'w_b2_sp_020'],
    imageLabels: [
      'Een kantoorkeukentje. Op het aanrecht staat een koffieapparaat met één grote ronde aan/uit-knop. Naast het apparaat staat een lege koffiebeker. Boven het apparaat hangt een briefje aan de muur: "Om 18.00 uur uitzetten!"',
    ],
    modelAnswer:
      'Kijk, eerst zet je het apparaat aan met de grote knop. Dan zet je je beker onder het tuitje neer en kies je koffie. Let op: om zes uur moet je het apparaat uitzetten.',
  },
  {
    id: 'wt_b2_sp_006',
    ...DEEL1,
    topicNl: 'Er komt storm',
    situationNl:
      'U bent op uw werk en er komt een zware storm aan. Uw huisgenoot is thuis. U belt hem. Kijk naar het plaatje. Zeg wat hij moet doen.',
    translations: {
      tr: 'İştesiniz ve şiddetli bir fırtına geliyor. Ev arkadaşınız evde. Onu arıyorsunuz. Resme bakın. Ne yapması gerektiğini söyleyin.',
      en: 'You are at work and a heavy storm is coming. Your housemate is at home. You call him. Look at the picture. Say what he has to do.',
    },
    targetWords: ['w_b2_sp_018', 'w_b2_sp_015', 'w_b2_sp_017'],
    imageLabels: [
      'Een woonkamer met twee ramen die wijd openstaan; de gordijnen waaien naar binnen. Buiten in de tuin hangt was aan een waslijn. De lucht is donker en er komen zware wolken aan.',
    ],
    modelAnswer:
      'Hoi, er komt zo een zware storm. Wil je alle ramen dichtmaken? En haal de was van de lijn; die kun je binnen ophangen. Als de storm voorbij is, mag je de ramen weer openmaken.',
  },

  // ── Tercih & görüş (w 021–026) ──
  {
    id: 'wt_b2_sp_007',
    ...DEEL2,
    topicNl: 'Zee of bergen?',
    situationNl:
      'Een vriend vraagt: ga je deze zomer liever naar zee of naar de bergen? Kijk naar het plaatje. Vertel wat u kiest en waarom, en waarover u nog twijfelt.',
    translations: {
      tr: 'Bir arkadaşınız soruyor: Bu yaz denize mi yoksa dağlara mı gitmeyi tercih edersin? Resme bakın. Neyi seçtiğinizi ve nedenini, neyde hâlâ tereddüt ettiğinizi anlatın.',
      en: 'A friend asks: would you rather go to the sea or to the mountains this summer? Look at the picture. Say what you choose and why, and what you are still unsure about.',
    },
    targetWords: ['w_b2_sp_025', 'w_b2_sp_024', 'w_b2_sp_021', 'w_b2_sp_023', 'w_b2_sp_022', 'w_b2_sp_026'],
    imageLabels: [
      'Twee helften naast elkaar. Links een zonnig strand met een blauwe zee: mensen zwemmen en een gezin zit onder een parasol. Rechts groene bergen met een wandelpad: twee wandelaars met rugzakken lopen naar een berghut.',
    ],
    modelAnswer:
      'Eerlijk gezegd twijfel ik nog. Normaal geef ik de voorkeur aan de bergen, want ik wandel het liefst in de natuur en het is daar niet zo heet. Maar mijn kinderen willen naar zee. Of we echt voor de zee kiezen? Dat ligt eraan hoe duur de huisjes zijn.',
  },

  // ── Görüş bildirme (w 027, 028, 030, 031) ──
  {
    id: 'wt_b2_sp_008',
    ...DEEL3,
    topicNl: 'Kinderen en smartphones',
    situationNl:
      'U geeft een korte presentatie op een ouderavond van de basisschool. Het onderwerp is: kinderen en smartphones. Beschrijf wat de tabel laat zien, geef uw mening over de vraag of kinderen op de basisschool een eigen smartphone moeten hebben met twee argumenten, en vertel wat ouders kunnen doen om hun kind te helpen.',
    translations: {
      tr: 'İlkokulun veli toplantısında kısa bir sunum yapıyorsunuz. Konu: çocuklar ve akıllı telefonlar. Tablonun ne gösterdiğini anlatın, ilkokuldaki çocukların kendi akıllı telefonu olması gerekip gerekmediği konusundaki görüşünüzü iki gerekçeyle söyleyin ve velilerin çocuklarına yardım etmek için neler yapabileceğini anlatın.',
      en: "You give a short presentation at a primary school parents' evening. The topic is: children and smartphones. Describe what the table shows, give your opinion on whether primary school children should have their own smartphone with two arguments, and say what parents can do to help their child.",
    },
    targetWords: ['w_b2_sp_027', 'w_b2_sp_030', 'w_b2_sp_031', 'w_b2_sp_028'],
    tableData:
      'Kinderen met een eigen smartphone:\n8 jaar: 15% (2015) → 35% (2025)\n10 jaar: 40% (2015) → 70% (2025)\n12 jaar: 75% (2015) → 95% (2025)',
    modelAnswer:
      'Goedenavond allemaal. Ik wil iets vertellen over kinderen en smartphones. In de tabel ziet u hoeveel kinderen een eigen smartphone hebben. In 2015 had vijftien procent van de kinderen van acht jaar er een; in 2025 is dat vijfendertig procent. Bij kinderen van tien jaar steeg het van veertig naar zeventig procent, en bij twaalf jaar van vijfenzeventig naar vijfennegentig procent. Kinderen krijgen dus steeds jonger een smartphone. Naar mijn mening hebben kinderen op de basisschool nog geen eigen smartphone nodig. Ik heb daar twee argumenten voor. Ten eerste ben ik ervan overtuigd dat kinderen met een smartphone minder buiten spelen en minder met andere kinderen praten. Bovendien zien ze op internet veel dingen die niet geschikt zijn voor jonge kinderen. Wat kunnen ouders doen? Volgens mij is een eenvoudige telefoon zonder internet vaak genoeg, zodat uw kind u kan bellen als dat nodig is. Krijgt uw kind toch een smartphone, maak dan samen duidelijke afspraken: bijvoorbeeld geen telefoon aan tafel, en om acht uur \'s avonds gaat de telefoon uit. En praat regelmatig met uw kind over wat het online ziet. Dank u wel.',
  },

  // ── Görüş bildirme (w 029, 032–034) + 022 ──
  {
    id: 'wt_b2_sp_009',
    ...DEEL3,
    topicNl: 'Met de fiets naar het werk',
    situationNl:
      'U werkt bij een groot bedrijf. De directie wil dat meer medewerkers met de fiets naar het werk komen. Er zijn twee plannen. U presenteert beide plannen aan uw collega\'s, vergelijkt ze en zegt welk plan u kiest, met twee argumenten.',
    translations: {
      tr: 'Büyük bir şirkette çalışıyorsunuz. Yönetim, daha çok çalışanın işe bisikletle gelmesini istiyor. İki plan var. İki planı iş arkadaşlarınıza sunuyorsunuz, karşılaştırıyorsunuz ve hangi planı seçtiğinizi iki gerekçeyle söylüyorsunuz.',
      en: 'You work at a large company. The management wants more employees to cycle to work. There are two plans. You present both plans to your colleagues, compare them and say which plan you choose, with two arguments.',
    },
    targetWords: ['w_b2_sp_034', 'w_b2_sp_022', 'w_b2_sp_029', 'w_b2_sp_033', 'w_b2_sp_032'],
    tableData:
      'Optie A – Fietsvergoeding: wie met de fiets komt, krijgt € 0,25 per kilometer; er komt een nieuwe fietsenstalling met douches; kosten € 50.000 per jaar\nOptie B – Elektrische fiets: medewerkers kunnen een e-bike leasen, het bedrijf betaalt de helft; kosten € 50.000 per jaar',
    modelAnswer:
      'Beste collega\'s. De directie wil dat meer mensen met de fiets naar het werk komen. Daarvoor zijn er twee plannen. Bij optie A krijgt iedereen die fietst vijfentwintig cent per kilometer, en er komt een nieuwe fietsenstalling met douches. Bij optie B kunnen medewerkers een elektrische fiets leasen, en het bedrijf betaalt de helft. Als we de plannen vergelijken, kosten ze allebei vijftigduizend euro per jaar. Optie A is vooral goed voor collega\'s die dichtbij wonen en al een fiets hebben. Optie B is aantrekkelijker voor collega\'s die verder weg wonen, want met een e-bike fiets je makkelijk vijftien kilometer. Wat mij betreft kiezen we voor optie B. Ik heb twee argumenten. Ten eerste wonen veel collega\'s meer dan tien kilometer van kantoor. In mijn ogen gaan zij alleen fietsen als ze een elektrische fiets hebben. Ten tweede is een e-bike ook prettig voor collega\'s die niet zo sportief zijn; daarom bereiken we met optie B meer mensen. Kortom: met optie B laten meer mensen hun auto staan. Dank jullie wel.',
  },

  // ── Giysi parçaları (w 037–039, 041, 043) ──
  {
    id: 'wt_b2_sp_010',
    ...DEEL2,
    topicNl: 'Een jas met gebreken',
    situationNl:
      'U hebt online een winterjas gekocht, maar er zijn problemen mee. Kijk naar het plaatje. U belt de klantenservice. Leg uit wat er mis is en zeg wat u wilt.',
    translations: {
      tr: 'İnternetten bir kışlık mont aldınız ama montta sorunlar var. Resme bakın. Müşteri hizmetlerini arıyorsunuz. Neyin yanlış olduğunu açıklayın ve ne istediğinizi söyleyin.',
      en: 'You bought a winter coat online, but there are problems with it. Look at the picture. You call customer service. Explain what is wrong and say what you want.',
    },
    targetWords: ['w_b2_sp_037', 'w_b2_sp_038', 'w_b2_sp_041', 'w_b2_sp_039', 'w_b2_sp_043'],
    imageLabels: [
      'Een winterjas ligt uitgespreid op een tafel. Rode cirkels wijzen de problemen aan: de rits is halverwege kapot, aan de voorkant ontbreekt een knoop, onder de arm is een naad open, en de mouwen zijn veel te lang en hangen over de rand van de tafel. Op het label in de kraag staat "M".',
    ],
    modelAnswer:
      'Goedemiddag, ik heb vorige week een winterjas besteld, maar er zijn problemen. De rits is kapot, er ontbreekt een knoop en onder de arm is de naad open. Bovendien zijn de mouwen veel te lang, terwijl ik mijn gewone maat heb besteld. Ik wil de jas graag terugsturen en mijn geld terugkrijgen.',
  },

  // ── Giysi parçaları (w 035, 036, 040, 042) ──
  {
    id: 'wt_b2_sp_011',
    ...DEEL2,
    topicNl: 'Kleding voor een sollicitatie',
    situationNl:
      'U hebt morgen een sollicitatiegesprek en uw kleren liggen al klaar. Een vriendin vraagt wat u gaat aantrekken. Kijk naar het plaatje. Beschrijf uw kleding zo precies mogelijk.',
    translations: {
      tr: 'Yarın bir iş görüşmeniz var ve kıyafetleriniz hazır. Bir arkadaşınız ne giyeceğinizi soruyor. Resme bakın. Kıyafetlerinizi olabildiğince ayrıntılı anlatın.',
      en: 'You have a job interview tomorrow and your clothes are ready. A friend asks what you are going to wear. Look at the picture. Describe your clothes as precisely as possible.',
    },
    targetWords: ['w_b2_sp_036', 'w_b2_sp_040', 'w_b2_sp_042', 'w_b2_sp_035'],
    imageLabels: [
      'Op een bed liggen nette kleren klaar: een wit katoenen overhemd met een nette kraag, een donkerblauwe broek met een zwarte leren riem en een grijs colbert. Op de grond staan zwarte leren schoenen, en ernaast ligt een pakje nieuwe veters.',
    ],
    modelAnswer:
      'Ik trek mijn donkerblauwe broek aan met een zwarte leren riem. Daarbij draag ik een wit overhemd met een nette kraag. De stof is katoen, dus het is niet te warm. Daaroverheen doe ik een grijs colbert aan. Ik draag zwarte schoenen; ik heb er net nieuwe veters in gedaan.',
  },

  // ── Aksesuar (w 044, 045) + 042, 023 ──
  {
    id: 'wt_b2_sp_012',
    ...DEEL2,
    topicNl: 'Een cadeau kopen',
    situationNl:
      'Uw zus is bijna jarig. U bent in een sieradenwinkel en u twijfelt tussen twee cadeaus. Kijk naar het plaatje. Vertel de verkoper welk cadeau u kiest en waarom.',
    translations: {
      tr: 'Kız kardeşinizin doğum günü yaklaşıyor. Bir takı dükkânındasınız ve iki hediye arasında kararsızsınız. Resme bakın. Satıcıya hangi hediyeyi seçtiğinizi ve nedenini söyleyin.',
      en: "Your sister's birthday is coming up. You are in a jewellery shop and can't decide between two presents. Look at the picture. Tell the shop assistant which present you choose and why.",
    },
    targetWords: ['w_b2_sp_045', 'w_b2_sp_044', 'w_b2_sp_023', 'w_b2_sp_042'],
    imageLabels: [
      'Twee helften naast elkaar in een sieradenwinkel. Links ligt op een fluwelen kussentje een dunne zilveren ketting met een klein hartje, met een prijskaartje "€ 55". Rechts ligt een brede gouden armband met veel steentjes, met een prijskaartje "€ 60".',
    ],
    modelAnswer:
      'Mijn zus is bijna jarig en ik twijfel tussen deze ketting en deze armband. Ze draagt het liefst eenvoudige sieraden, niet te groot. Ook het materiaal is belangrijk: ze draagt alleen zilver. Daarom kies ik de zilveren ketting met het hartje. Kunt u hem mooi inpakken?',
  },
];
