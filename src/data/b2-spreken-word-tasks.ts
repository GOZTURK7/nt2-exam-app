import type { WordTask } from '../types';

// Speaking tasks built on the program's words: the speaking step of a day's lesson
// (decision 2026-12-22, CLAUDE.md). Each task makes the learner use 3–6 words of the list in
// a natural situation (a Deel 3 presentation up to 7); the model answer uses all of them. No transcription, no score: the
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
// Batch 2 (2026-12-22): words 046–090 (days 4–6), 13 tasks.
// Batch 3 (2026-12-22): words 091–135 (days 7–9), 10 tasks; abstract words (proposals, graph
// language) go into Deel 3 tasks with a table, so no picture.
// Batch 4 (2026-12-22): words 136–178 (days 10–12), 12 tasks.
// Batch 5 (2026-12-22): words 179–229 (days 13–16), 13 tasks.
// Batch 6 (2026-12-22): words 230–278 (days 16–19), 12 tasks.
// Batch 7 (2026-12-22): words 279–330 (days 19–22), 13 tasks; 312–330 repeat earlier words and get
// review tasks in new situations. Every word of the list now has a task.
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
  // ═══ Parti 2 (2026-12-22): kelime 046–090 (gün 4–6, günde 15 kelimede) ═══

  // ── Aksesuar (w 048–051) ──
  {
    id: 'wt_b2_sp_013',
    ...DEEL2,
    topicNl: 'Gevonden voorwerpen',
    situationNl:
      'U bent gisteren uw tas vergeten in de trein. U belt de afdeling Gevonden voorwerpen. Kijk naar het plaatje. Beschrijf uw tas en wat erin zat.',
    translations: {
      tr: 'Dün çantanızı trende unuttunuz. Kayıp eşya bürosunu arıyorsunuz. Resme bakın. Çantanızı ve içinde neler olduğunu anlatın.',
      en: 'Yesterday you left your bag on the train. You call the lost property office. Look at the picture. Describe your bag and what was in it.',
    },
    targetWords: ['w_b2_sp_048', 'w_b2_sp_049', 'w_b2_sp_050', 'w_b2_sp_051'],
    imageLabels: [
      'Een grote blauwe stoffen tas staat open op een tafel. Ernaast liggen de dingen die erin zaten: een rode wollen sjaal, zwarte leren handschoenen, een opgevouwen groene paraplu en een bruine portemonnee.',
    ],
    modelAnswer:
      'Goedemorgen, ik ben gisteren mijn tas vergeten in de trein naar Utrecht. Het is een grote blauwe tas van stof. Er zat een rode sjaal in en zwarte leren handschoenen. Ook zat er een groene paraplu in. Het belangrijkste is mijn bruine portemonnee, met mijn pasjes. Is mijn tas misschien gevonden?',
  },

  // ── Aksesuar (w 046, 047) + 010 ──
  {
    id: 'wt_b2_sp_014',
    ...DEEL1,
    topicNl: 'In het zwembad',
    situationNl:
      'U werkt in een zwembad. Een meisje wil gaan zwemmen, maar ze draagt nog sieraden. Kijk naar het plaatje. Zeg wat ze moet doen.',
    translations: {
      tr: 'Bir yüzme havuzunda çalışıyorsunuz. Bir kız yüzmeye gitmek istiyor ama takıları hâlâ üzerinde. Resme bakın. Ne yapması gerektiğini söyleyin.',
      en: 'You work at a swimming pool. A girl wants to go swimming, but she is still wearing jewellery. Look at the picture. Say what she has to do.',
    },
    targetWords: ['w_b2_sp_047', 'w_b2_sp_046', 'w_b2_sp_010'],
    imageLabels: [
      'Een meisje van ongeveer twaalf jaar in badpak staat aan de rand van een zwembad. Ze draagt grote ronde oorbellen en een ring aan haar vinger. Achter haar zie je een rij kluisjes.',
    ],
    modelAnswer:
      'Hoi, wacht even! Met sieraden mag je niet zwemmen. Doe je oorbellen en je ring maar uit. Je kunt ze in een kluisje leggen, daar achter je. Dan raak je ze niet kwijt.',
  },

  // ── Hareket fiilleri (w 052–054) + 051 ──
  {
    id: 'wt_b2_sp_015',
    ...DEEL1,
    topicNl: 'In de supermarkt',
    situationNl:
      'U bent in de supermarkt. Een oudere man met twee zware tassen laat iets vallen. Kijk naar het plaatje. Wat zegt u tegen hem?',
    translations: {
      tr: 'Süpermarkettesiniz. İki ağır çanta taşıyan yaşlı bir adam bir şey düşürüyor. Resme bakın. Ona ne söylersiniz?',
      en: 'You are in the supermarket. An older man with two heavy bags drops something. Look at the picture. What do you say to him?',
    },
    targetWords: ['w_b2_sp_053', 'w_b2_sp_051', 'w_b2_sp_052', 'w_b2_sp_054'],
    imageLabels: [
      'In een supermarkt loopt een oudere man met in elke hand een zware boodschappentas. Achter hem ligt zijn portemonnee op de grond; hij heeft het niet gemerkt.',
    ],
    modelAnswer:
      'Meneer, u hebt uw portemonnee laten vallen! Wacht maar, ik raap hem wel even op. Alstublieft. Zal ik ook een tas voor u dragen? Ze zien er erg zwaar uit.',
  },

  // ── Hareket fiilleri (w 055) + vücut + hastane ──
  {
    id: 'wt_b2_sp_016',
    ...DEEL1,
    topicNl: 'Bij de EHBO-post',
    situationNl:
      'U helpt als vrijwilliger bij de EHBO-post van een sportdag. Een jongen is gevallen en heeft een wond aan zijn knie. Kijk naar het plaatje. Vraag uw collega om hulp en zeg wat u gaat doen.',
    translations: {
      tr: 'Bir spor gününde ilk yardım noktasında gönüllüsünüz. Bir çocuk düştü ve dizinde bir yara var. Resme bakın. İş arkadaşınızdan yardım isteyin ve ne yapacağınızı söyleyin.',
      en: 'You volunteer at the first-aid post of a sports day. A boy has fallen and has a wound on his knee. Look at the picture. Ask your colleague for help and say what you are going to do.',
    },
    targetWords: ['w_b2_sp_055', 'w_b2_sp_056', 'w_b2_sp_068'],
    imageLabels: [
      'In een tent met een groene vlag met een wit kruis zit een jongen van ongeveer tien jaar met een schaafwond op zijn knie. Een vrijwilligster zit voor hem op haar hurken. Naast haar staat een tweede vrijwilliger bij een tafeltje met een rol verband, pleisters en een flesje ontsmettingsmiddel.',
    ],
    modelAnswer:
      'Kun jij me het verband even aanreiken? Dank je. Ik maak eerst de wond op zijn knie schoon. Daarna verbind ik zijn knie, zodat er geen vuil in komt.',
  },

  // ── Vücut parçaları (w 056, 058–060) ──
  {
    id: 'wt_b2_sp_017',
    ...DEEL2,
    topicNl: 'Gevallen met de fiets',
    situationNl:
      'U bent vanochtend met de fiets gevallen. U belt de huisarts. Kijk naar het plaatje. Vertel wat er gebeurd is en waar u pijn hebt.',
    translations: {
      tr: 'Bu sabah bisikletten düştünüz. Aile hekiminizi arıyorsunuz. Resme bakın. Ne olduğunu ve nerenizin ağrıdığını anlatın.',
      en: 'This morning you fell off your bike. You call your GP. Look at the picture. Say what happened and where it hurts.',
    },
    targetWords: ['w_b2_sp_058', 'w_b2_sp_056', 'w_b2_sp_059', 'w_b2_sp_060'],
    imageLabels: [
      'Een vrouw zit op de stoep naast haar omgevallen fiets. Met haar ene hand houdt ze haar andere pols vast. Haar broek is kapot bij de knie, die een beetje bloedt. Rode pijnstreepjes rond haar pols, knie, schouder en onderrug laten zien waar ze pijn heeft.',
    ],
    modelAnswer:
      'Goedemorgen, ik ben vanochtend met de fiets gevallen, want de weg was glad. Mijn pols doet erg pijn en ik kan hem bijna niet bewegen. Mijn knie bloedt een beetje en mijn schouder doet ook pijn. Ook heb ik last van mijn rug. Kan ik vandaag langskomen?',
  },

  // ── Vücut + hastane (w 061, 062, 069) ──
  {
    id: 'wt_b2_sp_018',
    ...DEEL1,
    topicNl: 'Bij de huisarts',
    situationNl:
      'U bent bij de huisarts. U bent al een week ziek. Kijk naar het plaatje. Vertel wat uw klachten zijn en vraag om medicijnen.',
    translations: {
      tr: 'Aile hekimindesiniz. Bir haftadır hastasınız. Resme bakın. Şikâyetlerinizi anlatın ve ilaç isteyin.',
      en: "You are at the GP's. You have been ill for a week. Look at the picture. Say what your complaints are and ask for medicine.",
    },
    targetWords: ['w_b2_sp_062', 'w_b2_sp_061', 'w_b2_sp_069'],
    imageLabels: [
      'In de spreekkamer van de huisarts zit een man op een stoel. Met één hand houdt hij zijn keel vast en met de andere zijn nek; hij kijkt moe. Tegenover hem zit de huisarts achter een bureau met een receptenblok.',
    ],
    modelAnswer:
      'Ik ben al een week ziek. Ik heb veel pijn in mijn keel, vooral als ik slik. Mijn nek is ook stijf. Kunt u me misschien een recept geven voor iets tegen de pijn?',
  },

  // ── Hastane (w 063, 064, 066, 067, 072) ──
  {
    id: 'wt_b2_sp_019',
    ...DEEL2,
    topicNl: 'Opa in het ziekenhuis',
    situationNl:
      'Uw opa heeft in het ziekenhuis gelegen. Een collega vraagt hoe het met hem gaat. Kijk naar de plaatjes. Vertel wat er gebeurd is.',
    translations: {
      tr: 'Dedeniz hastanede yattı. Bir iş arkadaşınız onun nasıl olduğunu soruyor. Resimlere bakın. Ne olduğunu anlatın.',
      en: 'Your grandfather has been in hospital. A colleague asks how he is. Look at the pictures. Say what happened.',
    },
    targetWords: ['w_b2_sp_063', 'w_b2_sp_066', 'w_b2_sp_064', 'w_b2_sp_067', 'w_b2_sp_072'],
    imageLabels: [
      'Plaatje 1: Een oude man is thuis in de woonkamer over een kleed gevallen. Hij ligt op de grond en houdt zijn heup vast.',
      'Plaatje 2: Dezelfde oude man ligt in een ziekenhuisbed. Een verpleegkundige in een wit uniform helpt hem en geeft hem een glas water.',
      'Plaatje 3: Dezelfde oude man loopt met een rollator de ingang van het ziekenhuis uit. Zijn kleindochter draagt zijn tas en loopt naast hem.',
    ],
    modelAnswer:
      'Vorige week is mijn opa thuis over een kleed gevallen. Hij had veel pijn aan zijn heup, dus hij werd opgenomen in het ziekenhuis. De verpleegkundigen hebben goed voor hem gezorgd. Gisteren is hij ontslagen en ik heb hem opgehaald. Hij loopt nu met een rollator, maar hij herstelt goed.',
  },

  // ── Hastane (w 065, 069, 070) ──
  {
    id: 'wt_b2_sp_020',
    ...DEEL2,
    topicNl: 'Last van de medicijnen',
    situationNl:
      'U slikt sinds een week nieuwe medicijnen, maar u voelt zich er niet goed door. U belt de huisarts. Kijk naar het plaatje. Vertel wat het probleem is en vraag wat u moet doen.',
    translations: {
      tr: 'Bir haftadır yeni ilaçlar kullanıyorsunuz ama ilaçlar sizi kötü hissettiriyor. Aile hekiminizi arıyorsunuz. Resme bakın. Sorunun ne olduğunu anlatın ve ne yapmanız gerektiğini sorun.',
      en: 'You have been taking new medicine for a week, but it makes you feel unwell. You call your GP. Look at the picture. Say what the problem is and ask what you should do.',
    },
    targetWords: ['w_b2_sp_069', 'w_b2_sp_070', 'w_b2_sp_065'],
    imageLabels: [
      'Een vrouw zit bleek op de bank en houdt haar hoofd vast; ze is duizelig en misselijk. Op de salontafel liggen een doosje pillen, een opengevouwen bijsluiter en een glas water.',
    ],
    modelAnswer:
      'Goedemiddag, vorige week heeft de dokter me een recept gegeven voor nieuwe pillen. Sinds ik ze slik, ben ik duizelig en misselijk. Ik denk dat het bijwerkingen zijn. Kan ik een ander medicijn krijgen? Of moet u me doorverwijzen naar een specialist?',
  },

  // ── Sakatlık (w 057, 071–075) ──
  {
    id: 'wt_b2_sp_021',
    ...DEEL2,
    topicNl: 'Een verzwikte enkel',
    situationNl:
      'U hebt een blessure en u kunt een tijdje niet werken. U belt uw leidinggevende. Kijk naar het plaatje. Vertel wat er gebeurd is en wat de dokter heeft gezegd.',
    translations: {
      tr: 'Sakatlandınız ve bir süre çalışamayacaksınız. Yöneticinizi arıyorsunuz. Resme bakın. Ne olduğunu ve doktorun ne dediğini anlatın.',
      en: 'You have an injury and cannot work for a while. You call your manager. Look at the picture. Say what happened and what the doctor said.',
    },
    targetWords: ['w_b2_sp_057', 'w_b2_sp_073', 'w_b2_sp_074', 'w_b2_sp_071', 'w_b2_sp_075', 'w_b2_sp_072'],
    imageLabels: [
      'Een man zit op een stoel bij de fysiotherapeut. Zijn enkel is dik en zit in het verband, en naast hem staan twee krukken. De fysiotherapeut, in een sportieve polo, wijst naar de enkel. Op de grond ligt een voetbal.',
    ],
    modelAnswer:
      'Ik heb gisteren bij het voetballen mijn enkel verzwikt. Hij is erg dik en ik loop op krukken. De dokter zegt dat ik een week thuis rust moet houden. Daarna ga ik naar de fysiotherapeut. Als ik goed herstel, kan ik over twee weken weer werken.',
  },

  // ── Ulaşım fiilleri (w 076–080, 083) ──
  {
    id: 'wt_b2_sp_022',
    ...DEEL2,
    topicNl: 'Te laat door de trein',
    situationNl:
      'U kwam vanochtend te laat op uw werk. Uw leidinggevende vraagt wat er gebeurd is. Kijk naar de plaatjes. Vertel het in de goede volgorde.',
    translations: {
      tr: 'Bu sabah işe geç kaldınız. Yöneticiniz ne olduğunu soruyor. Resimlere bakın. Doğru sırayla anlatın.',
      en: 'This morning you were late for work. Your manager asks what happened. Look at the pictures. Tell it in the right order.',
    },
    targetWords: ['w_b2_sp_079', 'w_b2_sp_080', 'w_b2_sp_083', 'w_b2_sp_076', 'w_b2_sp_077', 'w_b2_sp_078'],
    imageLabels: [
      'Plaatje 1: Een vrouw rent over een perron, maar de trein rijdt net weg.',
      'Plaatje 2: Dezelfde vrouw zit op een bankje op het perron te wachten. Op het bord boven het perron staat: "Utrecht 8.15".',
      'Plaatje 3: Dezelfde vrouw houdt haar pasje tegen een incheckpaal, vlak bij de open deur van een trein.',
      'Plaatje 4: Dezelfde vrouw stapt in een ander station uit de trein en loopt snel naar een andere trein aan de overkant van het perron.',
    ],
    modelAnswer:
      'Sorry dat ik te laat ben. Ik heb vanochtend mijn trein gemist; hij reed net weg. Ik moest twintig minuten wachten op de volgende trein. Ik heb ingecheckt en ben ingestapt. In Utrecht ben ik uitgestapt en moest ik overstappen, maar die trein had ook vertraging.',
  },

  // ── Ulaşım fiilleri (w 081, 082) + 053 ──
  {
    id: 'wt_b2_sp_023',
    ...DEEL1,
    topicNl: 'De sleutel kwijt',
    situationNl:
      'U bent bij de receptie van uw sportschool. U bent uw sleutel kwijt. Kijk naar het plaatje. Vraag of iemand hem gevonden heeft.',
    translations: {
      tr: 'Spor salonunuzun resepsiyonundasınız. Anahtarınızı kaybettiniz. Resme bakın. Birinin onu bulup bulmadığını sorun.',
      en: 'You are at the reception of your gym. You have lost your key. Look at the picture. Ask whether anyone has found it.',
    },
    targetWords: ['w_b2_sp_081', 'w_b2_sp_053', 'w_b2_sp_082'],
    imageLabels: [
      'Bij de receptie van een sportschool staat een man in sportkleding. Hij zoekt in de zakken van zijn jas en kijkt bezorgd. Achter de balie staat een medewerkster met een doos met gevonden spullen: een muts, een bidon en een paar sleutelbossen.',
    ],
    modelAnswer:
      'Goedemiddag, ik zoek mijn sleutelbos. Ik denk dat ik hem in de kleedkamer heb laten vallen. Er hangt een rood sleutelhangertje aan. Heeft iemand hem misschien gevonden?',
  },

  // ── Eğitim (w 084–086) ──
  {
    id: 'wt_b2_sp_024',
    ...DEEL1,
    topicNl: 'Afmelden voor de les',
    situationNl:
      'U volgt een cursus Nederlands, maar vanavond bent u ziek. U belt de taalschool. Kijk naar het plaatje. Zeg waarom u belt.',
    translations: {
      tr: 'Bir Hollandaca kursuna gidiyorsunuz ama bu akşam hastasınız. Dil okulunu arıyorsunuz. Resme bakın. Neden aradığınızı söyleyin.',
      en: 'You are taking a Dutch course, but tonight you are ill. You call the language school. Look at the picture. Say why you are calling.',
    },
    targetWords: ['w_b2_sp_084', 'w_b2_sp_085', 'w_b2_sp_086'],
    imageLabels: [
      'Een vrouw zit ziek in bed met een warme kruik en een pakje zakdoeken. Ze heeft een telefoon in haar hand. Op het nachtkastje ligt een folder met de tekst "Cursus Nederlands – dinsdag 19.00 uur".',
    ],
    modelAnswer:
      'Goedemiddag, ik heb me ingeschreven voor de cursus op dinsdagavond, maar ik ben ziek. Ik wil me afmelden voor de les van vanavond. Wat moet ik voorbereiden voor volgende week?',
  },

  // ── Eğitim (w 086–090) ──
  {
    id: 'wt_b2_sp_025',
    ...DEEL2,
    topicNl: 'De herkansing',
    situationNl:
      'Een vriend heeft zijn taalexamen niet gehaald. Over een maand is de herkansing. Kijk naar het plaatje. Geef hem advies: hoe kan hij zich het best voorbereiden?',
    translations: {
      tr: 'Bir arkadaşınız dil sınavını geçemedi. Bir ay sonra tekrar sınavı var. Resme bakın. Ona tavsiye verin: en iyi nasıl hazırlanabilir?',
      en: 'A friend did not pass his language exam. The resit is in a month. Look at the picture. Give him advice: how can he best prepare?',
    },
    targetWords: ['w_b2_sp_090', 'w_b2_sp_086', 'w_b2_sp_087', 'w_b2_sp_088', 'w_b2_sp_089'],
    imageLabels: [
      'Een bureau met een opengeslagen schrift vol rode correcties, een stapel oefenboeken, een laptop en een koptelefoon. Aan de muur hangt een kalender waarop één dag rood omcirkeld is, met het woord "Herkansing".',
    ],
    modelAnswer:
      'Niet opgeven! Je hebt nog een maand om je voor te bereiden op de herkansing. Herhaal elke dag de woorden van de cursus. Schrijf ook korte teksten en laat je docent ze nakijken. Zo zie je je fouten en kun je ze verbeteren. Ik kan ook met je oefenen, als je wilt.',
  },
  // ═══ Parti 3 (2026-12-22): kelime 091–135 (gün 7–9, günde 15 kelimede) ═══

  // ── Afspraak (w 091, 102, 105) ──
  {
    id: 'wt_b2_sp_026',
    ...DEEL1,
    topicNl: 'Een afspraak verzetten',
    situationNl:
      'U hebt een afspraak bij de tandarts, maar u moet dan werken. U belt de tandarts. Kijk naar het plaatje. Zeg waarom u belt.',
    translations: {
      tr: 'Diş hekiminde randevunuz var ama o saatte çalışmanız gerekiyor. Diş hekimini arıyorsunuz. Resme bakın. Neden aradığınızı söyleyin.',
      en: "You have a dentist's appointment, but you have to work then. You call the dentist. Look at the picture. Say why you are calling.",
    },
    targetWords: ['w_b2_sp_102', 'w_b2_sp_091', 'w_b2_sp_105'],
    imageLabels: [
      'Op een prikbord in een keuken hangen naast elkaar twee papiertjes. Links een werkrooster waarop bij dinsdag "8.00–16.00" staat. Rechts een afsprakenkaartje van de tandarts met een tandje erop en de tekst "Dinsdag 10.00 uur".',
    ],
    modelAnswer:
      'Goedemorgen, ik bel over mijn afspraak van dinsdag om tien uur. Op mijn nieuwe rooster zie ik dat ik dan moet werken. Kunnen we de afspraak verzetten naar woensdag?',
  },

  // ── Afspraak (w 103, 104) + 097 ──
  {
    id: 'wt_b2_sp_027',
    ...DEEL1,
    topicNl: 'Een afspraak afzeggen',
    situationNl:
      'U hebt met een vriendin afgesproken om vanavond te gaan zwemmen, maar uw zoon is ziek. U belt haar. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bu akşam yüzmeye gitmek için bir arkadaşınızla sözleştiniz ama oğlunuz hasta. Onu arıyorsunuz. Resme bakın. Ne söylersiniz?',
      en: 'You arranged with a friend to go swimming tonight, but your son is ill. You call her. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_103', 'w_b2_sp_104', 'w_b2_sp_097'],
    imageLabels: [
      'Een vrouw staat in de woonkamer met een telefoon aan haar oor. Op de bank ligt een ziek jongetje onder een deken, met een thermometer in zijn mond. Bij de deur staat een sporttas klaar met een handdoek erin.',
    ],
    modelAnswer:
      'Hoi Sanne, met mij. We hadden vanavond afgesproken om te gaan zwemmen, maar mijn zoon is ziek. Ik moet het helaas afzeggen. Ik heb een voorstel: zullen we zaterdag gaan?',
  },

  // ── Advies (w 093, 095, 096, 101) ──
  {
    id: 'wt_b2_sp_028',
    ...DEEL2,
    topicNl: 'Durven praten',
    situationNl:
      'Een nieuwe collega wil beter Nederlands leren spreken, maar ze durft niet goed. Kijk naar het plaatje. Geef haar advies.',
    translations: {
      tr: 'Yeni bir iş arkadaşınız Hollandacasını geliştirmek istiyor ama konuşmaya pek cesaret edemiyor. Resme bakın. Ona tavsiye verin.',
      en: "A new colleague wants to speak Dutch better, but she doesn't really dare. Look at the picture. Give her advice.",
    },
    targetWords: ['w_b2_sp_096', 'w_b2_sp_101', 'w_b2_sp_093', 'w_b2_sp_095'],
    imageLabels: [
      "In een kantine zitten vier collega's gezellig te praten aan een tafel. Een nieuwe collega zit alleen aan een tafeltje ernaast met haar koffie en kijkt verlegen naar de groep.",
    ],
    modelAnswer:
      'Ik raad je aan om gewoon Nederlands te praten, ook als je fouten maakt. Een goede oplossing is om bij de koffie bij ons te komen zitten. Wij moedigen je echt aan! En ik adviseer je om elke avond een Nederlands programma te kijken.',
  },

  // ── Voorstel structuur + ikna (w 092, 094, 097–100) ──
  {
    id: 'wt_b2_sp_029',
    ...DEEL3,
    topicNl: 'Meer bewegen op het werk',
    situationNl:
      'Op uw werk bewegen de medewerkers te weinig. De directie wil beweging stimuleren en er zijn twee voorstellen. U presenteert beide voorstellen aan de directie, noemt van elk voorstel een voordeel en een nadeel, en probeert de directie met argumenten te overtuigen van het voorstel dat u kiest.',
    translations: {
      tr: 'İş yerinizde çalışanlar çok az hareket ediyor. Yönetim hareketi teşvik etmek istiyor ve iki öneri var. İki öneriyi yönetime sunuyorsunuz, her önerinin bir avantajını ve bir dezavantajını söylüyorsunuz ve seçtiğiniz öneri için yönetimi gerekçelerle ikna etmeye çalışıyorsunuz.',
      en: 'At your work the employees move too little. The management wants to encourage exercise and there are two proposals. You present both proposals to the management, name an advantage and a disadvantage of each, and try to convince the management of the proposal you choose, with arguments.',
    },
    targetWords: ['w_b2_sp_094', 'w_b2_sp_097', 'w_b2_sp_100', 'w_b2_sp_099', 'w_b2_sp_092', 'w_b2_sp_098'],
    tableData:
      'Voorstel A – Sportschool: gratis abonnement voor alle medewerkers; sporten na het werk; kosten € 30 per medewerker per maand\nVoorstel B – Wandelpauze: elke dag 20 minuten wandelen onder werktijd; geen kosten; 20 minuten minder werktijd per dag',
    modelAnswer:
      'Geachte directie. Veel medewerkers zitten de hele dag achter de computer en bewegen te weinig. U wilt beweging stimuleren, en daarvoor zijn er twee voorstellen. Het eerste voorstel is een gratis abonnement op de sportschool. Het voordeel is dat medewerkers zelf kunnen kiezen wanneer en hoe ze sporten. Het nadeel is de prijs: het kost dertig euro per medewerker per maand, en veel mensen gaan na een lange werkdag toch niet. Het tweede voorstel is een wandelpauze van twintig minuten per dag, onder werktijd. Het grote voordeel is dat het niets kost en dat iedereen meedoet. Een nadeel is dat we elke dag twintig minuten minder werken. Ik wil u graag overtuigen van het tweede voorstel. Mijn eerste argument is dat dan iedereen elke dag beweegt, niet alleen de sportieve collega\'s. Mijn tweede argument is dat je na een korte wandeling weer fris bent, zodat je daarna beter werkt. Die twintig minuten krijgen we dus terug. Ik stel daarom voor dat we volgende maand met de wandelpauze beginnen. Dank u wel.',
  },

  // ── Telefon (w 106, 107) + 102 ──
  {
    id: 'wt_b2_sp_030',
    ...DEEL1,
    topicNl: 'Een bericht aannemen',
    situationNl:
      'U werkt bij de receptie van een bedrijf. Iemand belt voor uw collega, maar die is er niet. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bir şirketin resepsiyonunda çalışıyorsunuz. Biri iş arkadaşınızı arıyor ama o burada değil. Resme bakın. Ne söylersiniz?',
      en: "You work at the reception of a company. Someone calls for your colleague, but she isn't there. Look at the picture. What do you say?",
    },
    targetWords: ['w_b2_sp_107', 'w_b2_sp_106', 'w_b2_sp_102'],
    imageLabels: [
      'Een receptioniste zit aan een bureau en heeft een telefoon aan haar oor. Ze heeft een pen in haar hand en een leeg notitieblok voor zich. Het bureau naast haar is leeg; de stoel is aangeschoven.',
    ],
    modelAnswer:
      'Het spijt me, mevrouw Bakker is er vandaag niet. Zal ik uw naam en nummer even opschrijven? Dan geef ik het bericht aan haar door, en dan belt ze u morgen.',
  },

  // ── Trende detaylar (w 109, 112–116) ──
  {
    id: 'wt_b2_sp_031',
    ...DEEL2,
    topicNl: 'Op het station',
    situationNl:
      'Een toerist op het station vraagt u hoe hij in Zwolle komt. Kijk naar het plaatje. Leg hem uit wat hij moet doen.',
    translations: {
      tr: "İstasyonda bir turist size Zwolle'ye nasıl gideceğini soruyor. Resme bakın. Ona ne yapması gerektiğini açıklayın.",
      en: 'A tourist at the station asks you how to get to Zwolle. Look at the picture. Explain what he has to do.',
    },
    targetWords: ['w_b2_sp_109', 'w_b2_sp_113', 'w_b2_sp_112', 'w_b2_sp_114', 'w_b2_sp_115', 'w_b2_sp_116'],
    imageLabels: [
      'Op een station hangt een groot vertrekbord met één regel: "10.15 Zwolle – perron 5 – +10 min – overstappen in Amersfoort". Ervoor staat een toerist met een rolkoffer en een plattegrond in zijn hand. Rechts staat een paaltje om in te checken met een reiskaart.',
    ],
    modelAnswer:
      'Kijk, uw trein naar Zwolle vertrekt om kwart over tien van perron vijf. Maar er is tien minuten vertraging. U moet in Amersfoort overstappen. Hebt u een OV-chipkaart? Dan moet u eerst inchecken bij dit paaltje, en in Zwolle vergeet u niet uit te checken.',
  },

  // ── Ulaşım araçları + karşılaştırma (w 108, 110, 111, 117–120) ──
  {
    id: 'wt_b2_sp_032',
    ...DEEL3,
    topicNl: 'Naar het nieuwe kantoor',
    situationNl:
      "Uw bedrijf verhuist naar een nieuw kantoor aan de rand van de stad. U presenteert aan uw collega's drie manieren om er te komen. Vergelijk de drie mogelijkheden met behulp van de tabel, noem van elke mogelijkheid een nadeel, en zeg welke manier u de collega's aanraadt en waarom.",
    translations: {
      tr: 'Şirketiniz şehrin kenarındaki yeni bir ofise taşınıyor. İş arkadaşlarınıza oraya gitmenin üç yolunu sunuyorsunuz. Tablodan yararlanarak üç seçeneği karşılaştırın, her birinin bir dezavantajını söyleyin ve iş arkadaşlarınıza hangi yolu önerdiğinizi ve nedenini söyleyin.',
      en: 'Your company is moving to a new office on the edge of town. You present three ways to get there to your colleagues. Compare the three options using the table, name a disadvantage of each, and say which one you recommend to your colleagues and why.',
    },
    targetWords: ['w_b2_sp_108', 'w_b2_sp_110', 'w_b2_sp_111', 'w_b2_sp_117', 'w_b2_sp_118', 'w_b2_sp_119', 'w_b2_sp_120'],
    tableData:
      'Drie manieren naar het nieuwe kantoor:\nOpenbaar vervoer: reistijd 55 minuten; reiskosten € 110 per maand; milieuvriendelijk\nFiets: reistijd 40 minuten; reiskosten € 10 per maand; heel milieuvriendelijk\nCarpoolen: reistijd 30 minuten, met file 50 minuten; reiskosten € 80 per maand; minder milieuvriendelijk',
    modelAnswer:
      "Beste collega's. Zoals jullie weten, verhuizen we binnenkort naar het nieuwe kantoor aan de rand van de stad. Ik wil drie manieren vergelijken om daar te komen. Met het openbaar vervoer is de reistijd vijfenvijftig minuten, en de reiskosten zijn honderdtien euro per maand. Het nadeel is dat je lang onderweg bent, omdat je moet overstappen. Met de fiets ben je er in veertig minuten, en het kost bijna niets: ongeveer tien euro per maand. Het is ook het meest milieuvriendelijk. Een nadeel is wel dat je nat wordt als het regent. Carpoolen is het snelst: dertig minuten. Maar als er file staat, duurt het vijftig minuten. Het kost tachtig euro per maand en het is minder goed voor het milieu. Ik raad de meeste collega's de fiets aan. Ten eerste is het goedkoop en gezond, en je staat nooit in de file. Ten tweede is het goed voor het milieu. Voor collega's die ver weg wonen, is carpoolen een goede oplossing: dan rijden er minder auto's en delen jullie de kosten. Dank jullie wel.",
  },

  // ── Karşılaştırma (w 121, 122) + 117 ──
  {
    id: 'wt_b2_sp_033',
    ...DEEL2,
    topicNl: 'Bus of trein?',
    situationNl:
      'U gaat morgen naar Amsterdam. Een collega vraagt of u met de bus of met de trein gaat. Kijk naar het plaatje. Vertel wat u kiest en waarom.',
    translations: {
      tr: "Yarın Amsterdam'a gidiyorsunuz. Bir iş arkadaşınız otobüsle mi trenle mi gideceğinizi soruyor. Resme bakın. Neyi seçtiğinizi ve nedenini anlatın.",
      en: 'Tomorrow you are going to Amsterdam. A colleague asks whether you are going by bus or by train. Look at the picture. Say what you choose and why.',
    },
    targetWords: ['w_b2_sp_121', 'w_b2_sp_122', 'w_b2_sp_117'],
    imageLabels: [
      'Twee helften naast elkaar. Links een volle bus met staande reizigers, met een prijskaartje "€ 6" en een klokje met "60 min". Rechts een rustige trein met zachte stoelen, waar een man op zijn laptop werkt, met een prijskaartje "€ 9" en een klokje met "40 min".',
    ],
    modelAnswer:
      'Ik ga met de trein. De bus is wel goedkoper, maar de trein is veel comfortabeler: je hebt een zachte stoel en je kunt onderweg werken. Bovendien is de reistijd korter. Met de trein ben ik er in veertig minuten, met de bus pas na een uur.',
  },

  // ── Araştırma + grafik dili (w 123, 124, 126–130) ──
  {
    id: 'wt_b2_sp_034',
    ...DEEL3,
    topicNl: 'Naar school',
    situationNl:
      'U werkt bij de gemeente. Op een ouderavond presenteert u de resultaten van een onderzoek: hoe gaan scholieren naar school? Beschrijf wat de tabel laat zien, noem twee mogelijke oorzaken van de veranderingen en stel een maatregel voor om fietsen naar school te stimuleren.',
    translations: {
      tr: 'Belediyede çalışıyorsunuz. Bir veli toplantısında bir araştırmanın sonuçlarını sunuyorsunuz: öğrenciler okula nasıl gidiyor? Tablonun ne gösterdiğini anlatın, değişikliklerin iki olası nedenini söyleyin ve okula bisikletle gitmeyi teşvik etmek için bir önlem önerin.',
      en: "You work for the municipality. At a parents' evening you present the results of a study: how do pupils get to school? Describe what the table shows, give two possible causes of the changes and propose a measure to encourage cycling to school.",
    },
    targetWords: ['w_b2_sp_123', 'w_b2_sp_124', 'w_b2_sp_126', 'w_b2_sp_129', 'w_b2_sp_128', 'w_b2_sp_127', 'w_b2_sp_130'],
    tableData:
      'Scholieren (12–16 jaar) die zo naar school gaan:\nFiets: 60% (2015) → 45% (2025)\nBus of tram: 15% (2015) → 25% (2025)\nAuto (gebracht door ouders): 10% (2015) → 20% (2025)\nLopend: 15% (2015) → 10% (2025)',
    modelAnswer:
      'Goedenavond allemaal. De gemeente heeft onderzoek gedaan naar hoe scholieren van twaalf tot zestien jaar naar school gaan. Ik wil u graag de resultaten laten zien. Het meest opvallende is dat het percentage scholieren dat fietst, is gedaald: van zestig procent in 2015 naar vijfenveertig procent in 2025. Lopen is ook gedaald, van vijftien naar tien procent. Tegelijk zijn de bus en de tram gestegen, van vijftien naar vijfentwintig procent. En het aantal kinderen dat met de auto wordt gebracht, is zelfs verdubbeld: van tien naar twintig procent. Wat zijn de oorzaken? Ten eerste zijn veel ouders bang voor het drukke verkeer bij de school. Ten tweede liggen sommige nieuwe scholen verder weg, buiten het centrum. Wat kunnen we doen? Ik stel voor dat we veilige fietsroutes naar de scholen maken, met aparte fietspaden. Dan durven ouders hun kinderen weer met de fiets te laten gaan. Dank u wel.',
  },

  // ── Araştırma + grafik dili (w 125, 131–135) ──
  {
    id: 'wt_b2_sp_035',
    ...DEEL3,
    topicNl: 'Het nieuws volgen',
    situationNl:
      'In uw cursus Nederlands geeft u een korte presentatie over een onderzoek: hoe volgen volwassenen het nieuws? Beschrijf wat de tabel laat zien, geef een mogelijke verklaring voor de veranderingen en vertel hoe u zelf het nieuws volgt en waarom.',
    translations: {
      tr: 'Hollandaca kursunuzda bir araştırma hakkında kısa bir sunum yapıyorsunuz: yetişkinler haberleri nasıl takip ediyor? Tablonun ne gösterdiğini anlatın, değişiklikler için olası bir açıklama yapın ve haberleri kendiniz nasıl takip ettiğinizi ve nedenini anlatın.',
      en: 'In your Dutch course you give a short presentation about a study: how do adults follow the news? Describe what the table shows, give a possible explanation for the changes and say how you follow the news yourself and why.',
    },
    targetWords: ['w_b2_sp_125', 'w_b2_sp_132', 'w_b2_sp_131', 'w_b2_sp_133', 'w_b2_sp_135', 'w_b2_sp_134'],
    tableData:
      'Volwassenen die het nieuws elke dag volgen via:\nTelevisie: 70% (2015) → 62% (2025)\nKrant: 50% (2015) → 25% (2025)\nSociale media: 20% (2015) → 46% (2025)\nRadio: 15% (2015) → 9% (2025)',
    modelAnswer:
      'Goedemiddag. Ik wil iets vertellen over een onderzoek naar hoe volwassenen het nieuws volgen. Het onderzoek toont aan dat er in tien jaar veel is veranderd. De televisie is nog steeds het populairst: het merendeel, tweeënzestig procent, kijkt elke dag naar het nieuws op tv. Maar in 2015 was dat nog zeventig procent. Bij de krant is het aantal lezers gehalveerd, van vijftig naar vijfentwintig procent. De radio is het kleinst: slechts negen procent luistert elke dag naar het nieuws. Sociale media zijn sterk toegenomen, van twintig naar zesenveertig procent. Dat is bijna de helft van alle volwassenen. Hoe komt dat? Ik denk dat iedereen tegenwoordig een smartphone heeft. Je kunt het nieuws dus altijd en overal lezen, en het is gratis. Zelf volg ik het nieuws vooral via een app op mijn telefoon, in de trein naar mijn werk. Maar ik kijk ook graag naar het journaal op tv, omdat het daar rustig wordt uitgelegd en ik zo mijn Nederlands oefen. Dank u wel.',
  },

  // ═══ Parti 4 (2026-12-22): kelime 136–178 (gün 10–12, günde 15 kelimede) ═══

  // ── Neden / önlem (w 136–140, 142) ──
  {
    id: 'wt_b2_sp_036',
    ...DEEL3,
    topicNl: 'De bibliotheek',
    situationNl:
      'U werkt bij de openbare bibliotheek van uw stad. Op een vergadering presenteert u de bezoekersaantallen. Beschrijf wat de tabel laat zien, geef twee mogelijke oorzaken van de veranderingen en stel twee maatregelen voor om meer jongeren naar de bibliotheek te krijgen.',
    translations: {
      tr: 'Şehrinizdeki halk kütüphanesinde çalışıyorsunuz. Bir toplantıda ziyaretçi sayılarını sunuyorsunuz. Tablonun ne gösterdiğini anlatın, değişikliklerin iki olası nedenini söyleyin ve kütüphaneye daha çok genç çekmek için iki önlem önerin.',
      en: "You work at your town's public library. At a meeting you present the visitor numbers. Describe what the table shows, give two possible causes of the changes and propose two measures to get more young people to the library.",
    },
    targetWords: ['w_b2_sp_136', 'w_b2_sp_139', 'w_b2_sp_137', 'w_b2_sp_138', 'w_b2_sp_142', 'w_b2_sp_140'],
    tableData:
      'Bezoekers van de bibliotheek per jaar:\nKinderen (0–12 jaar): 40.000 (2015) → 42.000 (2025)\nJongeren (13–18 jaar): 15.000 (2015) → 6.000 (2025)\nVolwassenen: 30.000 (2015) → 21.000 (2025)',
    modelAnswer:
      'Goedemiddag allemaal. Ik wil u de bezoekersaantallen van de bibliotheek laten zien. Bij kinderen tot twaalf jaar is er weinig veranderd: van veertigduizend naar tweeënveertigduizend bezoekers per jaar. Maar bij volwassenen is het aantal bezoekers afgenomen, van dertigduizend naar eenentwintigduizend. En bij jongeren is het nog sterker afgenomen: van vijftienduizend naar zesduizend. Hoe kunnen we dat verklaren? Een eerste oorzaak is de smartphone: jongeren lezen en zoeken informatie vooral online. Een tweede oorzaak is dat veel jongeren de bibliotheek saai vinden; ze denken dat het alleen een plek voor boeken is. Welke maatregelen kunnen we nemen? Ten eerste kunnen we een campagne voeren op sociale media, zodat jongeren zien wat de bibliotheek allemaal te bieden heeft. Ten tweede kunnen we een rustige studieruimte met wifi maken, waar scholieren na school hun huiswerk kunnen doen. Die ruimte kunnen we dan ook op de scholen promoten. Zo wordt de bibliotheek weer een plek voor jongeren. Dank u wel.',
  },

  // ── Ulaşım / çevre önlemleri (w 141, 143, 144) + 138 ──
  {
    id: 'wt_b2_sp_037',
    ...DEEL2,
    topicNl: 'Meer mensen in de bus',
    situationNl:
      'De gemeente wil dat meer mensen de bus nemen. Er zijn twee ideeën. Een buurvrouw vraagt wat u het beste idee vindt. Kijk naar het plaatje. Vertel wat u kiest en waarom.',
    translations: {
      tr: 'Belediye daha çok kişinin otobüse binmesini istiyor. İki fikir var. Bir komşunuz hangi fikri en iyi bulduğunuzu soruyor. Resme bakın. Neyi seçtiğinizi ve nedenini anlatın.',
      en: 'The municipality wants more people to take the bus. There are two ideas. A neighbour asks which idea you think is best. Look at the picture. Say what you choose and why.',
    },
    targetWords: ['w_b2_sp_141', 'w_b2_sp_144', 'w_b2_sp_138', 'w_b2_sp_143'],
    imageLabels: [
      'Twee helften naast elkaar. Links een buskaartje met een grote sticker "−50%". Rechts een nieuwe, moderne bushalte met een overkapping, een fietsenstalling ernaast en een bus die net aankomt.',
    ],
    modelAnswer:
      'Als de gemeente het busgebruik wil stimuleren, is korting aanbieden een goede maatregel, want dan is de bus goedkoper dan de auto. Toch kies ik voor het tweede idee: de infrastructuur verbeteren, met nieuwe haltes en een fietsenstalling. Dan wordt de bus ook sneller en makkelijker.',
  },

  // ── Şikâyet dili (w 145–150) ──
  {
    id: 'wt_b2_sp_038',
    ...DEEL2,
    topicNl: 'Een beschadigd pakket',
    situationNl:
      'U hebt online een stofzuiger besteld. Vandaag komt het pakket, maar er is iets mis. U belt de webwinkel. Kijk naar het plaatje. Leg uit wat er aan de hand is en zeg wat u wilt.',
    translations: {
      tr: 'İnternetten bir elektrik süpürgesi sipariş ettiniz. Paket bugün geldi ama bir sorun var. Online mağazayı arıyorsunuz. Resme bakın. Ne olduğunu açıklayın ve ne istediğinizi söyleyin.',
      en: 'You ordered a vacuum cleaner online. The parcel arrives today, but something is wrong. You call the web shop. Look at the picture. Explain what is going on and say what you want.',
    },
    targetWords: ['w_b2_sp_145', 'w_b2_sp_147', 'w_b2_sp_148', 'w_b2_sp_150', 'w_b2_sp_149', 'w_b2_sp_146'],
    imageLabels: [
      'Een kapotte, ingedeukte kartonnen doos staat open op de vloer van een gang. Ernaast ligt een nieuwe stofzuiger met een gebroken handvat en een grote barst in de kap. Een vrouw kijkt er geschrokken naar.',
    ],
    modelAnswer:
      'Goedemiddag, ik bel omdat ik wil klagen over mijn bestelling. Het pakket kwam vandaag beschadigd aan, en de stofzuiger is kapot. Dit valt toch onder de garantie? Ik wil de stofzuiger graag terugsturen en omruilen voor een nieuwe. Anders dien ik een klacht in.',
  },

  // ── Şikâyet (w 151, 152) + 146 ──
  {
    id: 'wt_b2_sp_039',
    ...DEEL1,
    topicNl: 'Nog steeds betalen',
    situationNl:
      'U bent vorige maand gestopt met de sportschool, maar u betaalt nog steeds. U belt de sportschool. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Geçen ay spor salonunu bıraktınız ama hâlâ ödeme yapıyorsunuz. Spor salonunu arıyorsunuz. Resme bakın. Ne söylersiniz?',
      en: 'You stopped going to the gym last month, but you are still paying. You call the gym. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_151', 'w_b2_sp_152', 'w_b2_sp_146'],
    imageLabels: [
      'Een man zit aan de keukentafel en kijkt boos naar zijn telefoon. Op het scherm zie je een bankoverzicht met bovenaan de regel "Sportschool – € 35,00".',
    ],
    modelAnswer:
      'Goedemiddag, ik heb mijn abonnement vorige maand geannuleerd, maar u hebt deze maand toch vijfendertig euro afgeschreven. Daar ben ik het niet mee eens. Ik wil het geld graag terug, anders dien ik een klacht in.',
  },

  // ── Ofis / iş (w 153, 154, 156–158) ──
  {
    id: 'wt_b2_sp_040',
    ...DEEL2,
    topicNl: 'Een dienst overnemen',
    situationNl:
      'Uw collega is ziek. Uw leidinggevende vraagt of u morgen haar dienst kunt overnemen, maar u hebt het al heel druk. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'İş arkadaşınız hasta. Yöneticiniz yarın onun vardiyasını devralıp alamayacağınızı soruyor ama zaten çok yoğunsunuz. Resme bakın. Ne söylersiniz?',
      en: 'Your colleague is ill. Your manager asks whether you can take over her shift tomorrow, but you are already very busy. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_154', 'w_b2_sp_156', 'w_b2_sp_153', 'w_b2_sp_157', 'w_b2_sp_158'],
    imageLabels: [
      'Een vrouw zit \'s avonds laat nog achter haar bureau op kantoor, tussen stapels papier. Aan de muur hangen een klok die half zeven aangeeft en een volle weekplanning. Het kantoor om haar heen is leeg.',
    ],
    modelAnswer:
      'Ik begrijp dat mijn collega ziek is, maar de werkdruk is op dit moment erg hoog. Deze week heb ik al drie keer moeten overwerken, en morgen heb ik de hele ochtend een vergadering. Ik kan haar dienst daarom niet overnemen. Misschien kan iemand anders haar vervangen?',
  },

  // ── Telefon kalıpları (w 155, 159, 160) ──
  {
    id: 'wt_b2_sp_041',
    ...DEEL1,
    topicNl: 'Even navragen',
    situationNl:
      'U hebt twee weken geleden gesolliciteerd, maar u hebt nog niets gehoord. U belt het bedrijf. Kijk naar het plaatje. Wat zegt u tegen de receptionist?',
    translations: {
      tr: 'İki hafta önce bir işe başvurdunuz ama hâlâ bir haber alamadınız. Şirketi arıyorsunuz. Resme bakın. Resepsiyondaki kişiye ne söylersiniz?',
      en: "You applied for a job two weeks ago, but you haven't heard anything yet. You call the company. Look at the picture. What do you say to the receptionist?",
    },
    targetWords: ['w_b2_sp_160', 'w_b2_sp_155', 'w_b2_sp_159'],
    imageLabels: [
      'Een vrouw zit thuis aan tafel met een telefoon aan haar oor. Op het scherm van haar laptop zie je een verzonden e-mail met als onderwerp "Sollicitatie".',
    ],
    modelAnswer:
      'Goedemorgen, ik wil graag navragen of mijn sollicitatie is aangekomen. Kunt u me doorverbinden met de afdeling personeelszaken? Of kan iemand mij later terugbellen?',
  },

  // ── Konut problemleri (w 162, 163, 165) ──
  {
    id: 'wt_b2_sp_042',
    ...DEEL1,
    topicNl: 'Harde muziek',
    situationNl:
      'Het is twee uur \'s nachts. Uw buren hebben een feest met harde muziek, en uw kinderen kunnen niet slapen. U gaat naar de buren. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Gece saat iki. Komşularınız yüksek müzikli bir parti veriyor ve çocuklarınız uyuyamıyor. Komşulara gidiyorsunuz. Resme bakın. Ne söylersiniz?',
      en: "It is two o'clock at night. Your neighbours are having a party with loud music, and your children can't sleep. You go to the neighbours. Look at the picture. What do you say?",
    },
    targetWords: ['w_b2_sp_163', 'w_b2_sp_162', 'w_b2_sp_165'],
    imageLabels: [
      'Het is nacht. Een vrouw in een ochtendjas staat bij de voordeur van de buren. De deur staat open; binnen is een feest met harde muziek, gekleurde lampen en dansende mensen. Een buurman met een glas in zijn hand staat in de deuropening.',
    ],
    modelAnswer:
      'Goedenavond, sorry dat ik stoor. Ik wil niet klagen over een feestje, maar we hebben veel overlast van uw muziek. Mijn kinderen kunnen niet slapen. Wilt u de muziek zachter zetten? Anders moet ik de verhuurder bellen.',
  },

  // ── Konut problemleri (w 164, 166, 167) ──
  {
    id: 'wt_b2_sp_043',
    ...DEEL2,
    topicNl: 'Eerst de lekkage',
    situationNl:
      'U krijgt een brief van uw verhuurder: de huur gaat omhoog. Maar al twee maanden lekt het plafond, en er is nog niets aan gedaan. U belt uw verhuurder. Kijk naar het plaatje. Zeg wat u ervan vindt en wat u wilt.',
    translations: {
      tr: 'Ev sahibinizden bir mektup alıyorsunuz: kira artıyor. Ama iki aydır tavan su sızdırıyor ve hâlâ bir şey yapılmadı. Ev sahibinizi arıyorsunuz. Resme bakın. Ne düşündüğünüzü ve ne istediğinizi söyleyin.',
      en: 'You get a letter from your landlord: the rent is going up. But the ceiling has been leaking for two months, and nothing has been done yet. You call your landlord. Look at the picture. Say what you think and what you want.',
    },
    targetWords: ['w_b2_sp_164', 'w_b2_sp_166', 'w_b2_sp_167'],
    imageLabels: [
      'Een woonkamer met een grote natte vlek op het plafond. Er drupt water in een emmer op de vloer. Op de tafel ligt een brief met de kop "Huurverhoging: + 10%".',
    ],
    modelAnswer:
      'Goedemiddag, ik heb uw brief over de huurverhoging gekregen, maar daar ben ik het niet mee eens. Al twee maanden is er een lekkage in mijn plafond, en die is nog steeds niet gerepareerd. Eerst moet u de lekkage laten repareren. Daarna wil ik pas over de huur praten.',
  },

  // ── Telefon / hizmet (w 161) + 158, 160 ──
  {
    id: 'wt_b2_sp_044',
    ...DEEL1,
    topicNl: 'Het verkeerde gerecht',
    situationNl:
      'U werkt in een restaurant. Een gast heeft pasta besteld, maar hij krijgt vis. Hij is boos. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bir restoranda çalışıyorsunuz. Bir müşteri makarna sipariş etti ama ona balık geldi. Kızgın. Resme bakın. Ne söylersiniz?',
      en: 'You work in a restaurant. A guest ordered pasta, but he gets fish. He is angry. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_161', 'w_b2_sp_158', 'w_b2_sp_160'],
    imageLabels: [
      'In een restaurant zit een man aan tafel en wijst boos naar de gebakken vis met aardappels die voor hem staat. Naast de tafel staat een jonge ober met een notitieboekje in zijn hand.',
    ],
    modelAnswer:
      'Het spijt me heel erg, ik bied u mijn excuses aan. Ik vervang het meteen door uw pasta. Ik vraag even in de keuken na hoe lang het duurt. Uw drankje is van ons.',
  },

  // ── Buurt & gemeente (w 168–170) + 162 ──
  {
    id: 'wt_b2_sp_045',
    ...DEEL2,
    topicNl: 'De glascontainer',
    situationNl:
      'De gemeente heeft een glascontainer vlak voor uw huis gezet. U bent daar niet blij mee. U belt de gemeente. Kijk naar het plaatje. Leg uit wat het probleem is en zeg wat u wilt.',
    translations: {
      tr: 'Belediye evinizin hemen önüne bir cam kumbarası koydu. Bundan memnun değilsiniz. Belediyeyi arıyorsunuz. Resme bakın. Sorunun ne olduğunu açıklayın ve ne istediğinizi söyleyin.',
      en: 'The municipality has put a bottle bank right in front of your house. You are not happy about it. You call the municipality. Look at the picture. Explain the problem and say what you want.',
    },
    targetWords: ['w_b2_sp_170', 'w_b2_sp_162', 'w_b2_sp_168', 'w_b2_sp_169'],
    imageLabels: [
      'Een rustige straat met rijtjeshuizen in de avond. Recht voor een voordeur staat een nieuwe glascontainer. Een man gooit er lawaaierig flessen in. In het huis erachter brandt licht in de slaapkamer en een vrouw kijkt boos uit het raam.',
    ],
    modelAnswer:
      'Goedemorgen, ik bel over de nieuwe glascontainer in mijn straat. Hij staat recht voor mijn huis, en mensen gooien er ook \'s avonds laat flessen in. Dat geeft veel overlast. Ik wil daarom bij de gemeente bezwaar maken. Kan de container niet bij het parkeerterrein staan?',
  },

  // ── Trafik / kurallar (w 171–174) ──
  {
    id: 'wt_b2_sp_046',
    ...DEEL3,
    topicNl: 'Veilig naar school',
    situationNl:
      'In uw straat staat een basisschool, en veel auto\'s rijden er te hard. Op een bewonersavond van de gemeente geeft u een korte presentatie. Beschrijf het probleem met de cijfers uit de tabel, bespreek de twee voorstellen en zeg welk voorstel u kiest, met twee argumenten.',
    translations: {
      tr: 'Sokağınızda bir ilkokul var ve birçok araba orada çok hızlı gidiyor. Belediyenin bir mahalle toplantısında kısa bir sunum yapıyorsunuz. Sorunu tablodaki rakamlarla anlatın, iki öneriyi tartışın ve hangi öneriyi seçtiğinizi iki gerekçeyle söyleyin.',
      en: "There is a primary school in your street, and many cars drive too fast there. At a residents' evening of the municipality you give a short presentation. Describe the problem with the figures from the table, discuss the two proposals and say which proposal you choose, with two arguments.",
    },
    targetWords: ['w_b2_sp_171', 'w_b2_sp_172', 'w_b2_sp_173', 'w_b2_sp_174'],
    tableData:
      'Dorpsstraat, bij de basisschool:\nMaximumsnelheid: 30 km per uur\nGemiddelde snelheid: 45 km per uur\nAuto\'s die te hard rijden: 7 van de 10\nOngelukken per jaar: 2 in 2020, 6 in 2025\nVoorstel A – Verkeersdrempels: kosten € 20.000; auto\'s moeten bij elke drempel langzaam rijden\nVoorstel B – Flitspaal: kosten € 60.000; wie te hard rijdt, krijgt een boete',
    modelAnswer:
      'Goedenavond allemaal. Ik wil iets zeggen over de verkeersveiligheid in de Dorpsstraat, waar onze kinderen elke dag naar school gaan. De maximumsnelheid is daar dertig kilometer per uur. Maar de gemiddelde snelheid is vijfenveertig kilometer per uur, en zeven van de tien auto\'s rijden te hard. Veel automobilisten houden zich dus niet aan de regels. Het gevolg is duidelijk: in 2020 waren er twee ongelukken, in 2025 al zes. Er zijn twee voorstellen. Voorstel A zijn verkeersdrempels. Die kosten twintigduizend euro, en auto\'s moeten bij elke drempel langzaam rijden. Voorstel B is een flitspaal. Die kost zestigduizend euro, en wie de regels overtreedt, krijgt een boete. Ik kies voor de verkeersdrempels. Mijn eerste argument is dat een drempel altijd werkt: je kunt er niet hard overheen rijden, ook niet als je haast hebt. Bij een flitspaal rijden mensen alleen vlak bij de paal langzaam. Mijn tweede argument is de prijs: drempels zijn drie keer goedkoper. Van het geld dat overblijft, kunnen we bijvoorbeeld een zebrapad bij de school maken. Dank u wel.',
  },

  // ── Kurallar (w 175–178) ──
  {
    id: 'wt_b2_sp_047',
    ...DEEL2,
    topicNl: 'Regels in het park',
    situationNl:
      'U werkt als vrijwilliger in een natuurpark. Een nieuwe vrijwilliger vraagt wat de regels in het park zijn. Kijk naar het plaatje. Leg de regels uit.',
    translations: {
      tr: 'Bir doğa parkında gönüllü olarak çalışıyorsunuz. Yeni bir gönüllü parkın kurallarının neler olduğunu soruyor. Resme bakın. Kuralları açıklayın.',
      en: 'You volunteer in a nature park. A new volunteer asks what the rules in the park are. Look at the picture. Explain the rules.',
    },
    targetWords: ['w_b2_sp_175', 'w_b2_sp_176', 'w_b2_sp_177', 'w_b2_sp_178'],
    imageLabels: [
      'Bij de ingang van een natuurpark staat een groot houten bord met vier regels, elk met een eenvoudig pictogram: "Honden aan de lijn: verplicht", "Vuur maken: verboden", "Fietsen op de paden: toegestaan", "Barbecue: alleen met toestemming van de boswachter".',
    ],
    modelAnswer:
      'In het park zijn een paar regels. Je moet je hond aan de lijn houden; dat is verplicht. Vuur maken is verboden, want het bos kan gaan branden. Fietsen op de paden is wel toegestaan. En wie wil barbecueën, moet het eerst vragen, want de boswachter moet toestemming geven.',
  },

  // ═══ Parti 5 (2026-12-22): kelime 179–229 (gün 13–16, günde 15 kelimede) ═══

  // ── Dijital (w 179, 180, 182–184) ──
  {
    id: 'wt_b2_sp_048',
    ...DEEL2,
    topicNl: 'Telefoons in de klas',
    situationNl:
      'Op de middelbare school van uw dochter zijn telefoons in de klas voortaan verboden. Een andere ouder vraagt wat u daarvan vindt. Kijk naar het plaatje. Geef uw mening en zeg waarom.',
    translations: {
      tr: 'Kızınızın ortaokulunda artık sınıfta telefon yasak. Başka bir veli bu konuda ne düşündüğünüzü soruyor. Resme bakın. Fikrinizi söyleyin ve nedenini açıklayın.',
      en: "At your daughter's secondary school, phones are now banned in class. Another parent asks what you think about it. Look at the picture. Give your opinion and say why.",
    },
    targetWords: ['w_b2_sp_183', 'w_b2_sp_179', 'w_b2_sp_184', 'w_b2_sp_182', 'w_b2_sp_180'],
    imageLabels: [
      'Een klaslokaal. Een docent legt iets uit voor de klas, maar de leerlingen luisteren niet: ze kijken allemaal onder hun tafel naar hun telefoon. Op de schermen zie je filmpjes, hartjes en duimpjes.',
    ],
    modelAnswer:
      'Ik vind het een goede regel. In de klas is de telefoon een grote afleiding: leerlingen kijken steeds naar sociale media en verliezen hun concentratie. Bovendien hebben veel jongeren al een verslaving aan hun telefoon. Thuis is hun schermtijd al hoog genoeg.',
  },

  // ── Dijital (w 185, 186) + 153 ──
  {
    id: 'wt_b2_sp_049',
    ...DEEL1,
    topicNl: 'Even stil zijn',
    situationNl:
      'U werkt vandaag thuis. Over vijf minuten hebt u een belangrijke vergadering via de computer. Uw zoon van acht wil met u spelen. Kijk naar het plaatje. Wat zegt u tegen hem?',
    translations: {
      tr: 'Bugün evden çalışıyorsunuz. Beş dakika sonra bilgisayardan önemli bir toplantınız var. Sekiz yaşındaki oğlunuz sizinle oynamak istiyor. Resme bakın. Ona ne söylersiniz?',
      en: 'You are working from home today. In five minutes you have an important meeting on the computer. Your eight-year-old son wants to play with you. Look at the picture. What do you say to him?',
    },
    targetWords: ['w_b2_sp_186', 'w_b2_sp_153', 'w_b2_sp_185'],
    imageLabels: [
      'Een vrouw zit thuis aan de keukentafel achter haar laptop. Op het scherm zie je vier kleine vakjes met de gezichten van collega\'s. Naast haar staat een jongen van ongeveer acht jaar met een voetbal onder zijn arm; hij trekt aan haar mouw.',
    ],
    modelAnswer:
      'Lieverd, ik werk vandaag thuis, en ik heb zo een belangrijke vergadering. We gaan videobellen, dus je moet even stil zijn. Speel maar een uurtje op je kamer. Daarna gaan we samen voetballen, goed?',
  },

  // ── Dijital / toplum (w 181, 189, 192) + 179 ──
  {
    id: 'wt_b2_sp_050',
    ...DEEL2,
    topicNl: 'Foto\'s van je kind online',
    situationNl:
      'Een vriend zet elke dag foto\'s van zijn dochtertje online. Hij vraagt wat u daarvan vindt. Kijk naar het plaatje. Geef uw mening en zeg waarom.',
    translations: {
      tr: 'Bir arkadaşınız her gün küçük kızının fotoğraflarını internete koyuyor. Bu konuda ne düşündüğünüzü soruyor. Resme bakın. Fikrinizi söyleyin ve nedenini açıklayın.',
      en: 'A friend posts photos of his little daughter online every day. He asks what you think about it. Look at the picture. Give your opinion and say why.',
    },
    targetWords: ['w_b2_sp_179', 'w_b2_sp_192', 'w_b2_sp_181', 'w_b2_sp_189'],
    imageLabels: [
      'Een vader zit op een bankje in een speeltuin en kijkt naar zijn telefoon. Op het scherm zie je een foto van zijn dochtertje van ongeveer drie jaar op de glijbaan, met eronder veel hartjes en reacties van onbekende mensen. Het meisje speelt op de achtergrond.',
    ],
    modelAnswer:
      'Ik zou dat niet doen. Op sociale media kan iedereen de foto\'s zien, ook vreemden, en een foto blijft altijd online. Dat is een groot risico. Je dochter heeft ook recht op privacy. Als vader heb je de verantwoordelijkheid om haar te beschermen.',
  },

  // ── Toplum (w 187–192) ──
  {
    id: 'wt_b2_sp_051',
    ...DEEL3,
    topicNl: 'Een vuurwerkverbod?',
    situationNl:
      'In uw cursus Nederlands houdt u een korte presentatie over de vraag: moet de overheid vuurwerk met oud en nieuw verbieden? Beschrijf wat de tabel laat zien, geef twee argumenten voor een verbod en één argument ertegen, en zeg wat u zelf vindt.',
    translations: {
      tr: 'Hollandaca kursunuzda şu soru üzerine kısa bir sunum yapıyorsunuz: Devlet yılbaşında havai fişeği yasaklamalı mı? Tablonun ne gösterdiğini anlatın, yasak lehine iki, aleyhine bir gerekçe söyleyin ve kendi fikrinizi açıklayın.',
      en: "In your Dutch course you give a short presentation on the question: should the government ban fireworks on New Year's Eve? Describe what the table shows, give two arguments for a ban and one against, and say what you think yourself.",
    },
    targetWords: ['w_b2_sp_188', 'w_b2_sp_192', 'w_b2_sp_187', 'w_b2_sp_191', 'w_b2_sp_190', 'w_b2_sp_189'],
    tableData:
      'Oud en nieuw in Nederland:\nGewonden door vuurwerk: 700 (2015) → 1.200 (2025)\nSchade door vuurwerk: € 10 miljoen (2015) → € 20 miljoen (2025)\nMensen die een vuurwerkverbod willen: 40% (2015) → 60% (2025)',
    modelAnswer:
      'Goedemiddag. Mijn presentatie gaat over de vraag of de overheid vuurwerk moet verbieden. Eerst de cijfers. Het aantal gewonden door vuurwerk is in tien jaar gestegen, van zevenhonderd naar twaalfhonderd. Ook de schade is verdubbeld: van tien naar twintig miljoen euro. En steeds meer mensen willen een verbod: in 2015 was dat veertig procent, nu zestig procent. Wat zijn de argumenten voor een verbod? Ten eerste is vuurwerk een groot risico, niet alleen voor de mensen die het afsteken, maar ook voor kinderen en dieren. Ten tweede betaalt de hele samenleving voor de schade en voor het extra werk van de politie en de ziekenhuizen. Er is ook een argument tegen: veel mensen vinden vuurwerk een mooie traditie, en een verbod beperkt hun vrijheid. Bovendien is een verbod alleen effectief als de politie het ook kan controleren. Wat vind ik zelf? Ik ben voor een verbod, maar met een grote vuurwerkshow in elke stad. Zo kan iedereen toch genieten. De overheid heeft de verantwoordelijkheid om burgers te beschermen. Dank u wel.',
  },

  // ── Çevre / enerji (w 193, 195, 197, 198, 202, 204, 209) ──
  {
    id: 'wt_b2_sp_052',
    ...DEEL3,
    topicNl: 'Energie besparen',
    situationNl:
      'U zit in een werkgroep van uw gemeente. De gemeente wil een campagne beginnen om energie te besparen. Beschrijf wat de tabel laat zien, zeg voor welke groep inwoners de campagne vooral bedoeld moet zijn en waarom, en stel twee maatregelen voor.',
    translations: {
      tr: 'Belediyenizin bir çalışma grubundasınız. Belediye enerji tasarrufu için bir kampanya başlatmak istiyor. Tablonun ne gösterdiğini anlatın, kampanyanın özellikle hangi sakin grubuna yönelik olması gerektiğini ve nedenini söyleyin ve iki önlem önerin.',
      en: 'You are in a working group of your municipality. The municipality wants to start a campaign to save energy. Describe what the table shows, say which group of residents the campaign should mainly be aimed at and why, and propose two measures.',
    },
    targetWords: ['w_b2_sp_197', 'w_b2_sp_198', 'w_b2_sp_209', 'w_b2_sp_204', 'w_b2_sp_202', 'w_b2_sp_195', 'w_b2_sp_193'],
    tableData:
      'Huishoudens in onze gemeente:\nGemiddeld energieverbruik per jaar: 3.400 kWh (2015) → 2.900 kWh (2025)\nKoophuizen met zonnepanelen: 10% (2015) → 35% (2025)\nHuurhuizen met zonnepanelen: 2% (2015) → 6% (2025)',
    modelAnswer:
      'Goedemiddag allemaal. Ik wil u de cijfers over energie in onze gemeente laten zien. Het gemiddelde energieverbruik van een huishouden is gedaald, van drieduizend vierhonderd naar tweeduizend negenhonderd kilowattuur per jaar. Dat is goed nieuws. Ook gebruiken steeds meer mensen hernieuwbare energie: bij koophuizen is het aantal huizen met zonnepanelen gestegen van tien naar vijfendertig procent. Maar bij huurhuizen is dat maar zes procent. Daarom vind ik dat de doelgroep van de campagne huurders moeten zijn. Huurders kunnen zelf geen zonnepanelen op het dak leggen; dat moet de verhuurder doen. En vaak hebben huurders minder geld, dus een lagere energierekening helpt hen het meest. Ik stel twee maatregelen voor. Ten eerste kan de gemeente verhuurders een subsidie geven voor zonnepanelen. Ten tweede kunnen we gratis energiecoaches naar huurders sturen. Die geven tips om energie te besparen, bijvoorbeeld de verwarming een graad lager zetten. Zo daalt ook de uitstoot van CO2, en dat is goed voor het milieu. Dank u wel.',
  },

  // ── Atık (w 196, 199, 200) ──
  {
    id: 'wt_b2_sp_053',
    ...DEEL2,
    topicNl: 'Afval scheiden',
    situationNl:
      'U woont in een studentenhuis. Een nieuwe huisgenoot uit het buitenland gooit al zijn afval in één vuilnisbak. Kijk naar het plaatje. Leg hem uit hoe het werkt en waarom het belangrijk is.',
    translations: {
      tr: 'Bir öğrenci evinde yaşıyorsunuz. Yurt dışından gelen yeni bir ev arkadaşınız bütün çöpünü tek bir çöp kutusuna atıyor. Resme bakın. Ona sistemin nasıl işlediğini ve neden önemli olduğunu anlatın.',
      en: 'You live in a student house. A new housemate from abroad throws all his rubbish into one bin. Look at the picture. Explain how it works and why it is important.',
    },
    targetWords: ['w_b2_sp_199', 'w_b2_sp_200', 'w_b2_sp_196'],
    imageLabels: [
      'Een keuken in een studentenhuis. Een jonge man gooit een lege fles, een krant en een bananenschil samen in één vuilnisbak. Naast hem staan drie andere bakken met een plaatje erop: een blad papier, een fles en een appel.',
    ],
    modelAnswer:
      'Hier in Nederland moet je het afval scheiden. Papier gaat in deze bak, glas in de glasbak en groente en fruit in de groene bak. Dat is belangrijk, want papier en glas kunnen ze recyclen. Zo is er minder vervuiling.',
  },

  // ── Atık (w 201, 203) + 194, 202 ──
  {
    id: 'wt_b2_sp_054',
    ...DEEL2,
    topicNl: 'Eten weggooien',
    situationNl:
      'Een vriendin vertelt dat ze elke week veel eten weggooit. Ze vraagt u om tips. Kijk naar het plaatje. Wat raadt u haar aan?',
    translations: {
      tr: 'Bir arkadaşınız her hafta çok yemek attığını anlatıyor. Sizden öneri istiyor. Resme bakın. Ona ne tavsiye edersiniz?',
      en: 'A friend tells you she throws away a lot of food every week. She asks you for tips. Look at the picture. What do you advise her?',
    },
    targetWords: ['w_b2_sp_201', 'w_b2_sp_202', 'w_b2_sp_194', 'w_b2_sp_203'],
    imageLabels: [
      'Een vrouw staat bij een open vuilnisbak in de keuken en gooit een half brood, slappe groente en een vol pak melk weg. Achter haar staat de koelkast open; hij is overvol met eten.',
    ],
    modelAnswer:
      'Voedselverspilling is echt zonde. Maak eerst een boodschappenlijstje en koop niet te veel. Kijk wat er nog in je koelkast ligt. Zo kun je veel geld besparen. En het is ook duurzaam: je ecologische voetafdruk wordt kleiner.',
  },

  // ── Karşılaştırma (w 205–208, 210) ──
  {
    id: 'wt_b2_sp_055',
    ...DEEL2,
    topicNl: 'Welke fiets?',
    situationNl:
      'Uw buurvrouw heeft twee kleine kinderen. Ze wil een nieuwe fiets kopen en twijfelt tussen twee fietsen. Kijk naar het plaatje. Welke fiets raadt u haar aan, en waarom?',
    translations: {
      tr: 'Komşunuzun iki küçük çocuğu var. Yeni bir bisiklet almak istiyor ve iki bisiklet arasında kararsız. Resme bakın. Ona hangi bisikleti tavsiye edersiniz ve neden?',
      en: 'Your neighbour has two small children. She wants to buy a new bike and is choosing between two bikes. Look at the picture. Which bike do you recommend, and why?',
    },
    targetWords: ['w_b2_sp_207', 'w_b2_sp_205', 'w_b2_sp_206', 'w_b2_sp_208', 'w_b2_sp_210'],
    imageLabels: [
      'Twee helften naast elkaar in een fietsenwinkel. Links een grote bakfiets met een houten bak voorin, waarin twee kleine kinderen met een helmpje zitten. Rechts een lichte elektrische fiets met één kinderzitje achterop.',
    ],
    modelAnswer:
      'Er zijn twee opties. Het voordeel van de bakfiets is dat beide kinderen erin passen. Het nadeel is dat hij groot en zwaar is. De elektrische fiets is vooral geschikt voor één kind. Daarom beveel ik de bakfiets aan.',
  },

  // ── Eğitim karşılaştırması + yapı kelimeleri (w 211, 212, 214–218) ──
  {
    id: 'wt_b2_sp_056',
    ...DEEL3,
    topicNl: 'Hogeschool of universiteit?',
    situationNl:
      'Uw nichtje heeft haar eindexamen gehaald en twijfelt tussen twee opleidingen. Ze vraagt u om advies. Beschrijf de twee opleidingen met de informatie uit de tabel, noem van elke opleiding een voordeel en een nadeel, en zeg welke opleiding u haar aanraadt en waarom.',
    translations: {
      tr: 'Yeğeniniz lise bitirme sınavını geçti ve iki eğitim arasında kararsız. Sizden tavsiye istiyor. Tablodaki bilgilerle iki eğitimi anlatın, her birinin bir avantajını ve bir dezavantajını söyleyin ve ona hangisini tavsiye ettiğinizi ve nedenini açıklayın.',
      en: 'Your niece has passed her final exams and is choosing between two programmes. She asks you for advice. Describe the two programmes with the information in the table, name an advantage and a disadvantage of each, and say which one you recommend and why.',
    },
    targetWords: ['w_b2_sp_215', 'w_b2_sp_211', 'w_b2_sp_212', 'w_b2_sp_214', 'w_b2_sp_216', 'w_b2_sp_218', 'w_b2_sp_217'],
    tableData:
      'Twee opleidingen Bedrijfskunde:\nHogeschool: studieduur 4 jaar; praktisch gericht; twee stages bij een bedrijf; les in kleine groepen\nUniversiteit: studieduur 3 jaar, daarna 1 jaar master; theoretisch; veel zelfstudie; colleges met 300 studenten',
    modelAnswer:
      'Je hebt twee goede opties, dus ik zal eerst beide opleidingen beschrijven. Op de hogeschool is de studieduur vier jaar. De opleiding is praktisch gericht: je loopt twee keer stage bij een bedrijf, en je hebt les in kleine groepen. Het voordeel is dat je na je studie al veel werkervaring hebt. Het nadeel is dat het een jaar langer duurt dan de bachelor aan de universiteit. Aan de universiteit duurt de bachelor drie jaar, en daarna doe je meestal nog een master van een jaar. De opleiding is meer theoretisch, en er is veel zelfstudie: je moet zelf plannen en veel lezen. Het voordeel is dat je een hoger diploma haalt. Het nadeel is dat de colleges groot zijn, met wel driehonderd studenten, en dat je weinig persoonlijke hulp krijgt. Ik wil benadrukken dat beide opleidingen goed zijn; het hangt van jou af. Jij leert graag door te doen, en je werkt graag samen met anderen. Op basis van wat je mij vertelt, raad ik je de hogeschool aan. Kortom: kies de opleiding die bij jou past, en dat is volgens mij de hogeschool.',
  },

  // ── Hastane (w 220–222) ──
  {
    id: 'wt_b2_sp_057',
    ...DEEL1,
    topicNl: 'Op de afdeling',
    situationNl:
      'U werkt in een ziekenhuis. Een nieuwe collega vraagt wat hij bij de patiënt in kamer 3 moet doen. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bir hastanede çalışıyorsunuz. Yeni bir iş arkadaşınız 3 numaralı odadaki hastaya ne yapması gerektiğini soruyor. Resme bakın. Ne söylersiniz?',
      en: 'You work in a hospital. A new colleague asks what he has to do for the patient in room 3. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_222', 'w_b2_sp_221', 'w_b2_sp_220'],
    imageLabels: [
      'Een ziekenhuiskamer. Een oudere man ligt in bed. Op het nachtkastje staat een metalen blad met een thermometer en een spuit. Aan de muur hangt een klok die bijna tien uur aangeeft.',
    ],
    modelAnswer:
      'Eerst neem je de temperatuur van meneer De Vries op. Om tien uur moet je hem een injectie geven; de spuit ligt klaar. Twijfel je? Vraag het dan aan een andere verpleegkundige.',
  },

  // ── İş yeri (w 219) + 157, 213 ──
  {
    id: 'wt_b2_sp_058',
    ...DEEL1,
    topicNl: 'De eerste dag',
    situationNl:
      'U werkt in een supermarkt. Vandaag begint een stagiair. Hij vraagt waar hij zijn jas en tas kan laten en waar hij pauze kan houden. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bir süpermarkette çalışıyorsunuz. Bugün bir stajyer başlıyor. Ceketini ve çantasını nereye bırakabileceğini ve nerede mola verebileceğini soruyor. Resme bakın. Ne söylersiniz?',
      en: 'You work in a supermarket. An intern starts today. He asks where he can leave his coat and bag and where he can take a break. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_219', 'w_b2_sp_157', 'w_b2_sp_213'],
    imageLabels: [
      'Een kleine personeelsruimte achter de winkel: een rij kluisjes, een kapstok met jassen, een tafel met stoelen en een koffieapparaat. Op de deur hangt een bordje "Alleen personeel".',
    ],
    modelAnswer:
      'Welkom! Je jas en tas kun je in de personeelsruimte laten; daar staan kluisjes. Daar kun je ook pauze houden tijdens je dienst; de koffie is gratis. Veel succes met je stage!',
  },

  // ── Hastalık (w 222, 223) + 192 ──
  {
    id: 'wt_b2_sp_059',
    ...DEEL2,
    topicNl: 'Ziek naar het werk',
    situationNl:
      'Uw collega is duidelijk ziek, maar hij is toch naar het werk gekomen. Kijk naar het plaatje. Wat zegt u tegen hem, en wat raadt u hem aan?',
    translations: {
      tr: 'İş arkadaşınız belli ki hasta ama yine de işe geldi. Resme bakın. Ona ne söylersiniz ve ne tavsiye edersiniz?',
      en: 'Your colleague is clearly ill, but he has come to work anyway. Look at the picture. What do you say to him, and what do you advise him?',
    },
    targetWords: ['w_b2_sp_222', 'w_b2_sp_223', 'w_b2_sp_192'],
    imageLabels: [
      'Een man zit op kantoor achter zijn computer. Hij heeft een rode neus, een sjaal om en snuit zijn neus; naast hem ligt een stapel gebruikte zakdoeken. Een collega aan het bureau ernaast kijkt bezorgd naar hem.',
    ],
    modelAnswer:
      'Je ziet er echt ziek uit. Heb je je temperatuur al opgenomen? Volgens mij heb je koorts. Ga naar huis en houd een paar dagen rust. Anders is er een groot risico dat wij allemaal ziek worden.',
  },

  // ── Yangın güvenliği (w 224–229) ──
  {
    id: 'wt_b2_sp_060',
    ...DEEL2,
    topicNl: 'Niet veilig',
    situationNl:
      'U werkt in een restaurant. In de gang achter de keuken ziet u dat een paar dingen niet veilig zijn. Kijk naar het plaatje. Wat zegt u tegen uw leidinggevende?',
    translations: {
      tr: 'Bir restoranda çalışıyorsunuz. Mutfağın arkasındaki koridorda birkaç şeyin güvenli olmadığını görüyorsunuz. Resme bakın. Yöneticinize ne söylersiniz?',
      en: 'You work in a restaurant. In the corridor behind the kitchen you see that a few things are not safe. Look at the picture. What do you say to your manager?',
    },
    targetWords: ['w_b2_sp_224', 'w_b2_sp_228', 'w_b2_sp_225', 'w_b2_sp_229', 'w_b2_sp_226', 'w_b2_sp_227'],
    imageLabels: [
      'Een smalle gang achter een restaurantkeuken. Voor een groene nooduitgangsdeur staan hoge stapels kartonnen dozen. Een brandblusser staat op de grond, half achter de dozen. Aan het plafond hangt een rookmelder met een open klepje, en de batterij ligt eronder op de grond.',
    ],
    modelAnswer:
      'Ik maak me zorgen over de brandveiligheid. De dozen blokkeren de nooduitgang; die moeten we meteen verwijderen. De brandblusser staat achter de dozen, dus niemand kan erbij. En de rookmelder werkt niet, want de batterij is eruit.',
  },

  // ═══ Parti 6 (2026-12-22): kelime 230–278 (gün 16–19, günde 15 kelimede) ═══
  // Several of these words come from Examen 2025 topics; the situations here are deliberately
  // different from those exam tasks (ours, not CvTE's).

  // ── Arbo (w 230, 231, 233) ──
  {
    id: 'wt_b2_sp_061',
    ...DEEL1,
    topicNl: 'Een goede werkplek',
    situationNl:
      'U werkt als arbodeskundige. U bekijkt de werkplek van een medewerker die last heeft van zijn rug. Kijk naar het plaatje. Wat zegt u tegen hem?',
    translations: {
      tr: 'İş sağlığı uzmanı olarak çalışıyorsunuz. Sırtı ağrıyan bir çalışanın çalışma yerine bakıyorsunuz. Resme bakın. Ona ne söylersiniz?',
      en: 'You work as an occupational health expert. You look at the workplace of an employee who has back problems. Look at the picture. What do you say to him?',
    },
    targetWords: ['w_b2_sp_231', 'w_b2_sp_230', 'w_b2_sp_233'],
    imageLabels: [
      'Op een kantoor zit een man op een oude houten keukenstoel zonder rugleuning achter een bureau. Zijn laptop staat heel laag, dus hij zit voorovergebogen. Met één hand houdt hij zijn onderrug vast.',
    ],
    modelAnswer:
      'Als arbodeskundige zie ik meteen het probleem: deze stoel voldoet niet aan de eisen. Hij heeft geen rugleuning, en daardoor krijgt u rugklachten. Ik vraag vandaag nog een goede bureaustoel voor u aan.',
  },

  // ── Arbo (w 232, 234–236) ──
  {
    id: 'wt_b2_sp_062',
    ...DEEL2,
    topicNl: 'Oefeningen voor je nek',
    situationNl:
      'Veel collega\'s op uw werk hebben nekklachten. U laat in de pauze een korte oefening zien. Kijk naar de plaatjes. Leg de oefening stap voor stap uit.',
    translations: {
      tr: 'İş yerinizde birçok iş arkadaşınızın boyun ağrısı var. Molada kısa bir egzersiz gösteriyorsunuz. Resimlere bakın. Egzersizi adım adım açıklayın.',
      en: 'Many colleagues at work have neck problems. During the break you show a short exercise. Look at the pictures. Explain the exercise step by step.',
    },
    targetWords: ['w_b2_sp_232', 'w_b2_sp_234', 'w_b2_sp_235', 'w_b2_sp_236'],
    imageLabels: [
      'Plaatje 1: Een vrouw in kantoorkleding staat rechtop naast haar bureau en buigt haar hoofd langzaam naar rechts, met haar oor naar haar schouder.',
      'Plaatje 2: Dezelfde vrouw buigt haar hoofd naar voren, met haar kin naar haar borst.',
      'Plaatje 3: Dezelfde vrouw strekt haar armen hoog boven haar hoofd, met haar handen in elkaar.',
    ],
    modelAnswer:
      'Tegen nekklachten helpt deze oefening. Buig eerst je hoofd langzaam naar rechts, met je oor naar je schouder, en daarna naar links. Buig dan je hoofd naar voren. Strek tot slot je armen hoog boven je hoofd. Herhaal alles drie keer.',
  },

  // ── Görüş (w 237–242) ──
  {
    id: 'wt_b2_sp_063',
    ...DEEL3,
    topicNl: 'Een verplichte fietshelm?',
    situationNl:
      'In uw cursus Nederlands is er een debat over de vraag: moet de overheid een fietshelm verplicht stellen? U begint het debat met een korte presentatie. Beschrijf wat de tabel laat zien, zeg of u voor of tegen een verplichte fietshelm bent, en verdedig uw standpunt met twee argumenten.',
    translations: {
      tr: 'Hollandaca kursunuzda şu soru üzerine bir tartışma var: Devlet bisiklet kaskını zorunlu kılmalı mı? Tartışmayı kısa bir sunumla açıyorsunuz. Tablonun ne gösterdiğini anlatın, zorunlu kaskı destekleyip desteklemediğinizi söyleyin ve görüşünüzü iki gerekçeyle savunun.',
      en: 'In your Dutch course there is a debate on the question: should the government make bicycle helmets compulsory? You open the debate with a short presentation. Describe what the table shows, say whether you are for or against a compulsory helmet, and defend your position with two arguments.',
    },
    targetWords: ['w_b2_sp_242', 'w_b2_sp_237', 'w_b2_sp_241', 'w_b2_sp_238', 'w_b2_sp_239', 'w_b2_sp_240'],
    tableData:
      'Fietsen in Nederland:\nFietsers die een helm dragen: 2% (2015) → 5% (2025)\nErnstig gewonde fietsers per jaar: 8.000 (2015) → 11.000 (2025)\nVan hen 65 jaar of ouder: 40% (2015) → 55% (2025)',
    modelAnswer:
      'Goedemiddag. Vandaag gaat het debat over de vraag of de overheid een fietshelm verplicht moet stellen. Eerst de cijfers. Bijna niemand in Nederland draagt een helm: in 2015 was het twee procent, nu vijf procent. Tegelijk is het aantal ernstig gewonde fietsers gestegen, van achtduizend naar elfduizend per jaar. Meer dan de helft van hen is vijfenzestig jaar of ouder; dat komt waarschijnlijk door de elektrische fiets. Wat is mijn standpunt? Ik ben voorstander van een verplichte helm, maar alleen voor kinderen en voor ouderen op een elektrische fiets. Ik wil mijn standpunt met twee argumenten verdedigen. Ten eerste beschermt een helm je hoofd; volgens artsen is een helm bij een val heel effectief. Ten tweede rijden ouderen op een e-bike vaak sneller dan ze gewend zijn, dus voor hen is het risico het grootst. Tegenstanders zeggen dat mensen dan minder gaan fietsen, en dat zou slecht zijn voor de gezondheid. Daarom wil ik geen helmplicht voor iedereen. Maar voor deze twee groepen is een helm volgens mij de beste keuze. Dank u wel.',
  },

  // ── Müşteri hizmetleri (w 243–245, 248) ──
  {
    id: 'wt_b2_sp_064',
    ...DEEL1,
    topicNl: 'In de wacht',
    situationNl:
      'U hebt online een jas besteld, maar u hebt hem na twee weken nog steeds niet. U belt de klantenservice en u moet heel lang wachten. Eindelijk neemt iemand op. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'İnternetten bir mont sipariş ettiniz ama iki hafta sonra hâlâ gelmedi. Müşteri hizmetlerini arıyorsunuz ve çok uzun süre beklemeniz gerekiyor. Sonunda biri açıyor. Resme bakın. Ne söylersiniz?',
      en: "You ordered a coat online, but after two weeks you still haven't received it. You call customer service and have to wait a very long time. Finally someone answers. Look at the picture. What do you say?",
    },
    targetWords: ['w_b2_sp_245', 'w_b2_sp_244', 'w_b2_sp_243', 'w_b2_sp_248'],
    imageLabels: [
      'Een vrouw zit thuis aan tafel met haar telefoon op de luidspreker; er komen muzieknootjes uit. Op het scherm loopt een gesprekstimer die 42:15 aangeeft. Ze leunt verveeld met haar hoofd op haar hand.',
    ],
    modelAnswer:
      'Goedemiddag, ik heb een vraag over mijn bestelling: ik heb mijn jas na twee weken nog steeds niet. En de wachttijd bij uw klantenservice is veertig minuten! Kunt u niet beter een terugbelafspraak aanbieden?',
  },

  // ── Müşteri hizmetleri (w 246, 247) + 243, 244 ──
  {
    id: 'wt_b2_sp_065',
    ...DEEL2,
    topicNl: 'Een chatbot of meer mensen?',
    situationNl:
      'U werkt bij de klantenservice van een webwinkel. Klanten klagen over de lange wachttijden. Uw leidinggevende heeft twee ideeën en vraagt wat u ervan vindt. Kijk naar het plaatje. Welk idee kiest u, en waarom?',
    translations: {
      tr: 'Bir online mağazanın müşteri hizmetlerinde çalışıyorsunuz. Müşteriler uzun bekleme sürelerinden şikâyet ediyor. Yöneticinizin iki fikri var ve ne düşündüğünüzü soruyor. Resme bakın. Hangi fikri seçersiniz ve neden?',
      en: 'You work in the customer service department of a web shop. Customers complain about the long waiting times. Your manager has two ideas and asks what you think. Look at the picture. Which idea do you choose, and why?',
    },
    targetWords: ['w_b2_sp_243', 'w_b2_sp_244', 'w_b2_sp_247', 'w_b2_sp_246'],
    imageLabels: [
      'Twee helften naast elkaar. Links een grote smartphone met een chatvenster, waarin een vriendelijk robotje antwoord geeft op een vraag. Rechts een drukke klantenservice-afdeling met een rij medewerkers met een headset, en twee nieuwe collega\'s die net gaan zitten.',
    ],
    modelAnswer:
      'Bij onze klantenservice zijn de wachttijden echt te lang. Een chatbot gebruiken is goedkoop en werkt dag en nacht, maar hij kan alleen eenvoudige vragen beantwoorden. Daarom kies ik ervoor om extra medewerkers in te zetten. Klanten willen met een echt mens praten.',
  },

  // ── Öğrenci derneği (w 249–253) ──
  {
    id: 'wt_b2_sp_066',
    ...DEEL2,
    topicNl: 'Geen reis naar Rome',
    situationNl:
      'U zit in het bestuur van de studievereniging van uw opleiding. Dit jaar is er minder geld. Een student vraagt waarom de studiereis naar Rome niet doorgaat. Kijk naar het plaatje. Leg uit wat het bestuur in plaats daarvan organiseert.',
    translations: {
      tr: 'Bölümünüzün öğrenci derneğinin yönetimindesiniz. Bu yıl daha az para var. Bir öğrenci Roma\'ya eğitim gezisinin neden yapılmadığını soruyor. Resme bakın. Yönetimin onun yerine ne düzenlediğini açıklayın.',
      en: 'You are on the board of the student association of your programme. This year there is less money. A student asks why the study trip to Rome is not going ahead. Look at the picture. Explain what the board is organising instead.',
    },
    targetWords: ['w_b2_sp_251', 'w_b2_sp_250', 'w_b2_sp_249', 'w_b2_sp_252', 'w_b2_sp_253'],
    imageLabels: [
      'Een groep studenten met rugzakken staat in een museumzaal voor een groot schilderij. Een gids vertelt iets en wijst naar het schilderij. Door het raam zie je een oude stad met een kathedraal.',
    ],
    modelAnswer:
      'Als bestuurslid kan ik dat uitleggen. De studievereniging heeft dit jaar minder geld, dus de studiereis naar Rome gaat niet door. In plaats daarvan gaan we twee dagen met de trein naar Antwerpen, met een museumbezoek en een rondleiding. Zo besparen we veel kosten, en iedereen kan mee.',
  },

  // ── Çocuklar ve boş zaman (w 254, 257, 259, 262–265) ──
  {
    id: 'wt_b2_sp_067',
    ...DEEL3,
    topicNl: 'Kinderen en hun vrije tijd',
    situationNl:
      'U werkt als activiteitenbegeleider bij een naschoolse opvang. Op een ouderavond geeft u een korte presentatie. Beschrijf hoe de vrije tijd van kinderen in tien jaar is veranderd, noem een gevolg voor de kinderen, en stel een oplossing voor.',
    translations: {
      tr: 'Bir okul sonrası bakım merkezinde etkinlik koordinatörü olarak çalışıyorsunuz. Bir veli toplantısında kısa bir sunum yapıyorsunuz. Çocukların boş zamanının on yılda nasıl değiştiğini anlatın, çocuklar için bir sonucunu söyleyin ve bir çözüm önerin.',
      en: "You work as an activity supervisor at an after-school care centre. At a parents' evening you give a short presentation. Describe how children's free time has changed in ten years, name one consequence for the children, and propose a solution.",
    },
    targetWords: ['w_b2_sp_262', 'w_b2_sp_254', 'w_b2_sp_263', 'w_b2_sp_257', 'w_b2_sp_264', 'w_b2_sp_259', 'w_b2_sp_265'],
    tableData:
      'Kinderen van 6 tot 12 jaar, uren per week:\nBuiten spelen: 10 (2015) → 5 (2025)\nSporten: 4 (2015) → 3 (2025)\nOp een scherm: 8 (2015) → 16 (2025)\nLezen: 3 (2015) → 2 (2025)',
    modelAnswer:
      'Goedenavond allemaal. Ik ben activiteitenbegeleider hier op de opvang, en ik wil iets vertellen over de vrijetijdsbesteding van kinderen. De tabel laat zien hoeveel uur per week kinderen van zes tot twaalf jaar ergens aan besteden. Tien jaar geleden speelden kinderen tien uur per week buiten; nu is dat nog maar vijf uur. Ook sporten en lezen zijn iets minder geworden. De grootste verandering is de tijd op een scherm: die is verdubbeld, van acht naar zestien uur per week. Wat is het gevolg? Kinderen bewegen minder, en dat is slecht voor hun gezondheid. Ze zitten veel stil, en ze hebben minder contact met andere kinderen. Ik wil daarom een oplossing voorstellen. Vanaf volgende maand gaan we elke middag een uur met de kinderen naar buiten, ook als het regent. We doen spelletjes in het park, zoals voetbal en verstoppertje. Telefoons en tablets blijven in die tijd in een kast. Thuis kunnen ouders hetzelfde doen, bijvoorbeeld met een vaste tijd zonder scherm. Zo krijgen kinderen weer plezier in buiten spelen. Dank u wel.',
  },

  // ── Çocuklar ve ekran (w 255, 256, 258, 260, 261) ──
  {
    id: 'wt_b2_sp_068',
    ...DEEL2,
    topicNl: 'Altijd op zijn kamer',
    situationNl:
      'Uw neef van veertien zit na school altijd op zijn kamer achter een scherm. Zijn moeder maakt zich zorgen en vraagt u om advies. Kijk naar het plaatje. Wat raadt u haar aan, en waarom?',
    translations: {
      tr: 'On dört yaşındaki yeğeniniz okuldan sonra hep odasında ekran başında oturuyor. Annesi endişeleniyor ve sizden tavsiye istiyor. Resme bakın. Ona ne tavsiye edersiniz ve neden?',
      en: 'Your fourteen-year-old nephew always sits in his room behind a screen after school. His mother is worried and asks you for advice. Look at the picture. What do you advise her, and why?',
    },
    targetWords: ['w_b2_sp_255', 'w_b2_sp_258', 'w_b2_sp_261', 'w_b2_sp_260', 'w_b2_sp_256'],
    imageLabels: [
      'Een jongen van ongeveer veertien zit in een donkere slaapkamer met dichte gordijnen. Hij heeft een koptelefoon op, kijkt naar zijn computerscherm en heeft zijn telefoon in zijn hand. Door een kier in de gordijnen zie je buiten de zon en kinderen die voetballen.',
    ],
    modelAnswer:
      'Ik zou me ook zorgen maken. Hij gebruikt de hele dag sociale media, en zijn schermtijd is veel te hoog. Daardoor heeft hij op school minder concentratie, en hij kan in een sociaal isolement raken. Laat hem een sport kiezen, bijvoorbeeld voetbal met vrienden. Bewegen is ook goed voor hem.',
  },

  // ── Telefon (w 266–268) ──
  {
    id: 'wt_b2_sp_069',
    ...DEEL1,
    topicNl: 'De mentor spreken',
    situationNl:
      'U belt naar de school van uw zoon Daan. U wilt zijn mentor spreken, maar u krijgt de receptie. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Oğlunuz Daan\'ın okulunu arıyorsunuz. Onun rehber öğretmeniyle konuşmak istiyorsunuz ama resepsiyona bağlanıyorsunuz. Resme bakın. Ne söylersiniz?',
      en: "You call your son Daan's school. You want to speak to his mentor, but you get reception. Look at the picture. What do you say?",
    },
    targetWords: ['w_b2_sp_266', 'w_b2_sp_267', 'w_b2_sp_268'],
    imageLabels: [
      'Achter de balie van een school zit een receptioniste met een telefoon aan haar oor. Achter haar hangt een rek met postvakjes, en door het raam zie je een schoolplein met spelende kinderen.',
    ],
    modelAnswer:
      'Goedemorgen, u spreekt met Sara Yilmaz, de moeder van Daan. Kunt u mij doorverbinden met zijn mentor, meneer Bakker? O, hij geeft nu les. Kan hij mij dan na school terugbellen?',
  },

  // ── Telefon (w 269–272) ──
  {
    id: 'wt_b2_sp_070',
    ...DEEL1,
    topicNl: 'Kiespijn',
    situationNl:
      'U hebt al twee dagen kiespijn. U belt de tandarts. Kijk naar het plaatje. Wat zegt u tegen de assistente?',
    translations: {
      tr: 'İki gündür diş ağrınız var. Dişçiyi arıyorsunuz. Resme bakın. Asistana ne söylersiniz?',
      en: 'You have had toothache for two days. You call the dentist. Look at the picture. What do you say to the assistant?',
    },
    targetWords: ['w_b2_sp_270', 'w_b2_sp_272', 'w_b2_sp_271', 'w_b2_sp_269'],
    imageLabels: [
      'Een man zit thuis op de bank en belt met zijn mobiele telefoon. Met zijn andere hand houdt hij zijn dikke wang vast; hij heeft duidelijk pijn. Op tafel ligt een doosje pijnstillers.',
    ],
    modelAnswer:
      'Goedemiddag, ik heb al twee dagen kiespijn en ik wil graag zo snel mogelijk een afspraak maken. Als iemand een afspraak afzegt of verzet, kan ik meteen komen. Ik ben de hele dag bereikbaar op mijn mobiel.',
  },

  // ── Kargo (w 273, 274, 277, 278) ──
  {
    id: 'wt_b2_sp_071',
    ...DEEL1,
    topicNl: 'Afgeleverd?',
    situationNl:
      'Volgens de app van de bezorgdienst is uw pakket vanochtend afgeleverd, maar u hebt niets gekregen. U belt de bezorgdienst. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Kargo şirketinin uygulamasına göre paketiniz bu sabah teslim edilmiş ama size hiçbir şey gelmedi. Kargo şirketini arıyorsunuz. Resme bakın. Ne söylersiniz?',
      en: 'According to the delivery service app, your parcel was delivered this morning, but you have received nothing. You call the delivery service. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_277', 'w_b2_sp_274', 'w_b2_sp_278', 'w_b2_sp_273'],
    imageLabels: [
      'Een vrouw staat in de deuropening van haar huis en kijkt verbaasd naar een lege deurmat. In haar hand houdt ze haar telefoon; op het scherm zie je een pakje met een groen vinkje en het woord "Afgeleverd".',
    ],
    modelAnswer:
      'Goedemiddag, ik heb een vraag over een zending van uw bezorgdienst. Volgens de app is het pakket vanochtend afgeleverd, maar ik heb niets gekregen. Kunt u navragen waar het is?',
  },

  // ── Kargo (w 275, 276) + 274 ──
  {
    id: 'wt_b2_sp_072',
    ...DEEL2,
    topicNl: 'Bezorgen of ophalen?',
    situationNl:
      'Een collega vraagt hoe u uw boodschappen doet: laat u ze bezorgen, of haalt u ze zelf op bij een afhaalpunt? Kijk naar het plaatje. Wat doet u het liefst, en waarom?',
    translations: {
      tr: 'Bir iş arkadaşınız alışverişinizi nasıl yaptığınızı soruyor: eve getirtiyor musunuz, yoksa bir teslim noktasından kendiniz mi alıyorsunuz? Resme bakın. En çok hangisini tercih edersiniz ve neden?',
      en: 'A colleague asks how you do your shopping: do you have it delivered, or do you collect it yourself at a pick-up point? Look at the picture. What do you prefer, and why?',
    },
    targetWords: ['w_b2_sp_276', 'w_b2_sp_274', 'w_b2_sp_275'],
    imageLabels: [
      'Twee helften naast elkaar. Links zet een bezorger kratten met boodschappen voor de deur van een flat, naast een wit busje. Rechts laadt een vrouw zelf tassen met boodschappen in haar auto bij een overdekt afhaalpunt.',
    ],
    modelAnswer:
      'Ik laat mijn boodschappen het liefst bezorgen. Dat kost een paar euro, maar de bezorgdienst brengt alles tot aan de deur, ook zware kratten water. Zelf ophalen is goedkoper, maar dan moet ik toch weer met de auto, en dat kost tijd.',
  },

  // ═══ Parti 7 (2026-12-22): kelime 279–330 (gün 19–22, günde 15 kelimede) ═══
  // Words 312–330 repeat earlier words (review days in the list); they get their own review
  // tasks in new situations, so the last days are review days with speaking too.

  // ── Sıralı eylemler (w 279–282, 289) ──
  {
    id: 'wt_b2_sp_073',
    ...DEEL2,
    topicNl: 'Een nieuw paspoort',
    situationNl:
      'Een vriendin moet een nieuw paspoort aanvragen en vraagt hoe dat gaat. Kijk naar de plaatjes. Vertel wat ze moet doen, in de goede volgorde.',
    translations: {
      tr: 'Bir arkadaşınızın yeni pasaport çıkarması gerekiyor ve bunun nasıl olduğunu soruyor. Resimlere bakın. Ne yapması gerektiğini doğru sırayla anlatın.',
      en: 'A friend needs to apply for a new passport and asks how it works. Look at the pictures. Tell her what to do, in the right order.',
    },
    targetWords: ['w_b2_sp_289', 'w_b2_sp_282', 'w_b2_sp_279', 'w_b2_sp_280', 'w_b2_sp_281'],
    imageLabels: [
      'Plaatje 1: Een vrouw zit op een krukje bij een fotograaf, die een pasfoto van haar maakt.',
      'Plaatje 2: Dezelfde vrouw zit in de wachtruimte van het gemeentehuis met een nummertje in haar hand en kijkt naar een scherm boven de balie.',
      'Plaatje 3: Dezelfde vrouw zit aan een balie en vult een formulier in; met een pen zet ze haar handtekening onderaan.',
      'Plaatje 4: Dezelfde vrouw betaalt aan de balie met haar bankpas bij een pinautomaat.',
    ],
    modelAnswer:
      'Eerst laat je een pasfoto maken bij de fotograaf. Dan ga je naar het gemeentehuis en wacht je op je beurt. Aan de balie vul je een formulier in, en je ondertekent het. Tot slot reken je af met je pinpas. Na een week kun je je paspoort ophalen.',
  },

  // ── Sıralı eylemler (w 283–285) ──
  {
    id: 'wt_b2_sp_074',
    ...DEEL1,
    topicNl: 'Bij de ingang',
    situationNl:
      'U werkt als vrijwilliger bij een festival. Een bezoeker vraagt hoe hij naar binnen kan. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bir festivalde gönüllü olarak çalışıyorsunuz. Bir ziyaretçi içeri nasıl girebileceğini soruyor. Resme bakın. Ne söylersiniz?',
      en: 'You volunteer at a festival. A visitor asks how he can get in. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_283', 'w_b2_sp_284', 'w_b2_sp_285'],
    imageLabels: [
      'De ingang van een festival. Links controleren twee beveiligers de tassen van bezoekers. Daarachter staat een rij draaipoortjes waar mensen hun kaartje scannen. Een vrijwilliger in een geel hesje wijst de weg naar de poortjes.',
    ],
    modelAnswer:
      'Kijk, ik wijs het even aan: eerst controleren de beveiligers daar uw tas. Daarna scant u uw kaartje en gaat u door het poortje. Dan bent u binnen. Veel plezier!',
  },

  // ── Sıralı eylemler (w 286–288, 290) ──
  {
    id: 'wt_b2_sp_075',
    ...DEEL2,
    topicNl: 'Verhuizen op kantoor',
    situationNl:
      'Uw afdeling verhuist naar een andere verdieping. Een nieuwe collega vraagt wat hij met zijn computer en zijn spullen moet doen. Kijk naar de plaatjes. Leg het uit, in de goede volgorde.',
    translations: {
      tr: 'Departmanınız başka bir kata taşınıyor. Yeni bir iş arkadaşınız bilgisayarı ve eşyalarıyla ne yapması gerektiğini soruyor. Resimlere bakın. Doğru sırayla açıklayın.',
      en: 'Your department is moving to another floor. A new colleague asks what he should do with his computer and his things. Look at the pictures. Explain it, in the right order.',
    },
    targetWords: ['w_b2_sp_286', 'w_b2_sp_288', 'w_b2_sp_290', 'w_b2_sp_287'],
    imageLabels: [
      'Plaatje 1: Een jonge man zit op zijn knieën onder zijn bureau en trekt de stekker van zijn computer uit het stopcontact.',
      'Plaatje 2: Dezelfde man pakt zijn spullen in een kartonnen doos. Een paar pennen zijn op de grond gevallen; hij raapt ze op.',
      'Plaatje 3: Dezelfde man zit op een andere verdieping aan een nieuw bureau en sluit zijn computer aan op het stopcontact.',
    ],
    modelAnswer:
      'Eerst trek je de stekker van je computer eruit. Daarna pak je al je spullen in een doos. Let op dat er niets op de grond blijft liggen; raap alles op. Op de nieuwe verdieping sluit je je computer weer aan. Lukt dat niet, bel dan de helpdesk.',
  },

  // ── Gönüllülük (w 291–293) ──
  {
    id: 'wt_b2_sp_076',
    ...DEEL2,
    topicNl: 'Waarom vrijwilligerswerk?',
    situationNl:
      'U wilt vrijwilligerswerk doen bij de voedselbank in uw stad. In een kort gesprek vraagt de coördinator waarom u dit wilt doen. Kijk naar het plaatje. Wat antwoordt u?',
    translations: {
      tr: 'Şehrinizdeki gıda bankasında gönüllü çalışmak istiyorsunuz. Kısa bir görüşmede koordinatör bunu neden yapmak istediğinizi soruyor. Resme bakın. Ne cevap verirsiniz?',
      en: 'You want to do volunteer work at the food bank in your town. In a short interview, the coordinator asks why you want to do this. Look at the picture. What do you answer?',
    },
    targetWords: ['w_b2_sp_293', 'w_b2_sp_292', 'w_b2_sp_291'],
    imageLabels: [
      'In een grote ruimte pakken vrijwilligers van verschillende leeftijden samen dozen in met brood, groente en blikken. Een vrouw geeft lachend een volle doos aan een moeder met een kind.',
    ],
    modelAnswer:
      'Mijn motivatie is eenvoudig: ik wil graag bijdragen aan de samenleving. Toen ik net in Nederland was, hebben andere mensen mij ook geholpen. Vrijwilligerswerk bij de voedselbank past bij mij: ik werk graag samen, en op zaterdag ben ik altijd vrij.',
  },

  // ── Para toplama (w 294–299) ──
  {
    id: 'wt_b2_sp_077',
    ...DEEL3,
    topicNl: 'Geld inzamelen',
    situationNl:
      'U bent vrijwilliger bij een stichting die geld inzamelt voor een speeltuin bij het kinderziekenhuis. In mei is er een actieweek. Op een vergadering presenteert u drie manieren om geld in te zamelen. Beschrijf de drie manieren, kies er één, en geef twee argumenten voor uw keuze.',
    translations: {
      tr: 'Çocuk hastanesinin yanına bir oyun parkı için para toplayan bir vakıfta gönüllüsünüz. Mayısta bir kampanya haftası var. Bir toplantıda para toplamanın üç yolunu sunuyorsunuz. Üç yolu anlatın, birini seçin ve seçiminiz için iki gerekçe söyleyin.',
      en: "You volunteer at a foundation that raises money for a playground at the children's hospital. In May there is a campaign week. At a meeting you present three ways to raise money. Describe the three ways, choose one, and give two arguments for your choice.",
    },
    targetWords: ['w_b2_sp_299', 'w_b2_sp_295', 'w_b2_sp_296', 'w_b2_sp_294', 'w_b2_sp_297', 'w_b2_sp_298'],
    tableData:
      'Drie manieren om geld in te zamelen:\nLangs de deuren: 40 vrijwilligers nodig; opbrengst vorig jaar € 6.000\nTelevisiereclame op de regionale tv: kosten € 3.000; verwachte opbrengst € 8.000\nOnline actie: mensen doneren via de website; geen kosten; opbrengst onzeker',
    modelAnswer:
      'Goedemiddag allemaal. In mei hebben we onze actieweek, en ik wil drie manieren bespreken om geld in te zamelen voor de speeltuin. De eerste manier kennen we al: met vrijwilligers langs de deuren gaan. Vorig jaar hebben we zo zesduizend euro opgehaald. Maar we hebben daarvoor veertig vrijwilligers nodig, en dat worden er elk jaar minder. De tweede manier is een televisiereclame op de regionale tv. Die kost drieduizend euro, maar we verwachten dat hij achtduizend euro oplevert. De derde manier is een online actie: mensen kunnen via onze website doneren. Dat kost niets, maar we weten niet hoeveel het oplevert. Ik kies voor de televisiereclame. Mijn eerste argument is dat we met één reclame veel meer mensen bereiken dan met vrijwilligers langs de deuren. Mijn tweede argument is dat we minder vrijwilligers nodig hebben; die kunnen we dan inzetten in het ziekenhuis zelf. In de reclame noemen we ook onze website, zodat mensen meteen kunnen doneren. Zo combineren we twee manieren. Dank u wel.',
  },

  // ── Para ve resmî işler (w 300–304) ──
  {
    id: 'wt_b2_sp_078',
    ...DEEL2,
    topicNl: 'Nieuw in Nederland',
    situationNl:
      'Uw nieuwe buurman woont pas een week in Nederland. Hij vraagt wat hij allemaal moet regelen. Kijk naar het plaatje. Geef hem advies.',
    translations: {
      tr: 'Yeni komşunuz yalnızca bir haftadır Hollanda\'da yaşıyor. Neleri halletmesi gerektiğini soruyor. Resme bakın. Ona tavsiye verin.',
      en: 'Your new neighbour has only been living in the Netherlands for a week. He asks what he needs to arrange. Look at the picture. Give him advice.',
    },
    targetWords: ['w_b2_sp_300', 'w_b2_sp_302', 'w_b2_sp_301', 'w_b2_sp_303', 'w_b2_sp_304'],
    imageLabels: [
      'Een man zit aan een keukentafel vol open brieven en enveloppen. Hij heeft een laptop voor zich, een bankpas in zijn hand en kijkt verward. Achter hem staan nog verhuisdozen.',
    ],
    modelAnswer:
      'Eerst moet je een bankrekening openen. Daarna sluit je een zorgverzekering af; die is verplicht in Nederland. De huur betaal je het makkelijkst via automatische incasso. En omdat je huur hoog is, kun je misschien huurtoeslag aanvragen. Dat doe je online.',
  },

  // ── Kelime atlatma (w 305–307) ──
  {
    id: 'wt_b2_sp_079',
    ...DEEL1,
    topicNl: 'Hoe heet dat ook alweer?',
    situationNl:
      'U bent in een bouwmarkt. U zoekt iets, maar u weet het woord niet meer. Kijk naar het plaatje. Leg de verkoper uit wat u zoekt, zonder het woord te gebruiken.',
    translations: {
      tr: 'Bir yapı marketindesiniz. Bir şey arıyorsunuz ama kelimeyi hatırlamıyorsunuz. Resme bakın. Kelimeyi kullanmadan satıcıya ne aradığınızı anlatın.',
      en: "You are in a DIY store. You are looking for something, but you can't remember the word. Look at the picture. Explain to the shop assistant what you are looking for, without using the word.",
    },
    targetWords: ['w_b2_sp_307', 'w_b2_sp_305', 'w_b2_sp_306'],
    imageLabels: [
      'Een witte stekkerdoos met vier stopcontacten en een lang snoer ligt op een houten tafel.',
    ],
    modelAnswer:
      'Goedemiddag, ik zoek… hoe heet dat ook alweer? Het is een soort blok waarbij je vier stekkers in één stopcontact kunt doen. Ik bedoel het apparaat waarmee je meer stopcontacten krijgt.',
  },

  // ── Kelime atlatma (w 308–311) ──
  {
    id: 'wt_b2_sp_080',
    ...DEEL2,
    topicNl: 'Raad het woord',
    situationNl:
      'In uw cursus Nederlands doet u een spel: u beschrijft vier dingen zonder het woord te noemen, en de groep moet raden wat het is. Kijk naar het plaatje. Beschrijf de vier dingen.',
    translations: {
      tr: 'Hollandaca kursunuzda bir oyun oynuyorsunuz: dört şeyi adını söylemeden anlatıyorsunuz, grup ne olduğunu tahmin ediyor. Resme bakın. Dört şeyi anlatın.',
      en: 'In your Dutch course you play a game: you describe four things without saying the word, and the group has to guess what it is. Look at the picture. Describe the four things.',
    },
    targetWords: ['w_b2_sp_308', 'w_b2_sp_310', 'w_b2_sp_311', 'w_b2_sp_309'],
    imageLabels: [
      'Eén plaatje, verdeeld in vier vakjes. Linksboven een kurkentrekker. Rechtsboven een tram in een stadsstraat. Linksonder een badmeester in een geel shirt met een fluitje bij een zwembad. Rechtsonder een man die moe gaapt.',
    ],
    modelAnswer:
      'Het eerste is het ding waarmee je een fles wijn openmaakt. Het tweede is een soort voertuig dat op rails door de stad rijdt. Het derde is de persoon die verantwoordelijk is voor de veiligheid in het zwembad. En het laatste is iets wat je doet als je moe bent.',
  },

  // ── Tekrar (w 312–315: opstaan, stofzuigen, dweilen, de veter strikken) ──
  {
    id: 'wt_b2_sp_081',
    ...DEEL2,
    topicNl: 'Zaterdagochtend',
    situationNl:
      'Een collega vraagt wat u op zaterdagochtend doet. Kijk naar de plaatjes. Vertel wat u doet, in de goede volgorde.',
    translations: {
      tr: 'Bir iş arkadaşınız cumartesi sabahları ne yaptığınızı soruyor. Resimlere bakın. Ne yaptığınızı doğru sırayla anlatın.',
      en: 'A colleague asks what you do on Saturday morning. Look at the pictures. Say what you do, in the right order.',
    },
    targetWords: ['w_b2_sp_312', 'w_b2_sp_313', 'w_b2_sp_314', 'w_b2_sp_315'],
    imageLabels: [
      'Plaatje 1: Een vrouw van ongeveer veertig jaar stapt uit bed. Door het raam schijnt de zon.',
      'Plaatje 2: Dezelfde vrouw stofzuigt de woonkamer.',
      'Plaatje 3: Dezelfde vrouw dweilt de keukenvloer met een emmer en een dweil.',
      'Plaatje 4: Dezelfde vrouw zit in sportkleding op de trap bij de voordeur en strikt de veters van haar hardloopschoenen.',
    ],
    modelAnswer:
      'Op zaterdag sta ik meestal om acht uur op. Na het ontbijt stofzuig ik eerst de woonkamer. Daarna dweil ik de keukenvloer, want die is altijd vies. Als alles schoon is, strik ik mijn veters en ga ik een uurtje hardlopen in het park.',
  },

  // ── Tekrar (w 317–320: instappen / uitstappen, overstappen, afzeggen, de wachttijd) ──
  {
    id: 'wt_b2_sp_082',
    ...DEEL2,
    topicNl: 'Vertraging',
    situationNl:
      'U gaat met de trein naar een vriendin voor een lunch. Uw trein heeft veel vertraging. U belt haar. Kijk naar het plaatje. Wat zegt u?',
    translations: {
      tr: 'Bir arkadaşınıza öğle yemeğine trenle gidiyorsunuz. Treniniz çok gecikiyor. Onu arıyorsunuz. Resme bakın. Ne söylersiniz?',
      en: 'You are taking the train to a friend for lunch. Your train is badly delayed. You call her. Look at the picture. What do you say?',
    },
    targetWords: ['w_b2_sp_318', 'w_b2_sp_317', 'w_b2_sp_320', 'w_b2_sp_319'],
    imageLabels: [
      'Een vrouw staat op een perron en belt met haar telefoon. Ze kijkt bezorgd omhoog naar een vertrekbord waarop in rode letters "Vertraagd" staat. Andere reizigers wachten met koffers.',
    ],
    modelAnswer:
      'Hoi, met mij. Mijn trein heeft een half uur vertraging, dus ik kan in Utrecht niet meer op tijd overstappen. Ik moet daar uitstappen en op de volgende trein wachten; die wachttijd is een uur. Zullen we de lunch afzeggen en morgen afspreken?',
  },

  // ── Tekrar (w 321–324: brandveiligheid, nooduitgang, brandblusser, rookmelder) ──
  {
    id: 'wt_b2_sp_083',
    ...DEEL2,
    topicNl: 'In de gang van de flat',
    situationNl:
      'U woont in een flat. Uw buurman zet zijn fiets en dozen altijd in de gang. Kijk naar het plaatje. Wat zegt u tegen hem?',
    translations: {
      tr: 'Bir apartman dairesinde oturuyorsunuz. Komşunuz bisikletini ve kutularını hep koridora koyuyor. Resme bakın. Ona ne söylersiniz?',
      en: 'You live in a block of flats. Your neighbour always puts his bike and boxes in the corridor. Look at the picture. What do you say to him?',
    },
    targetWords: ['w_b2_sp_322', 'w_b2_sp_321', 'w_b2_sp_323', 'w_b2_sp_324'],
    imageLabels: [
      'Een gang in een flat. Voor een groene nooduitgangsdeur staan een fiets en een paar kartonnen dozen. Aan de muur hangt een brandblusser, half achter de fiets. Aan het plafond knippert een rood lampje op een rookmelder.',
    ],
    modelAnswer:
      'Sorry, mag ik even iets zeggen? Uw fiets en dozen staan voor de nooduitgang. Dat is slecht voor de brandveiligheid: bij brand kan niemand eruit, en de brandblusser is ook moeilijk te pakken. En de rookmelder knippert; misschien is de batterij leeg.',
  },

  // ── Tekrar (w 316, 325, 328: losmaken, buigen / strekken, nek- / rugklachten) ──
  {
    id: 'wt_b2_sp_084',
    ...DEEL1,
    topicNl: 'Even bewegen',
    situationNl:
      'Uw collega zit al de hele dag achter de computer en wrijft over haar nek. Kijk naar het plaatje. Wat zegt u tegen haar?',
    translations: {
      tr: 'İş arkadaşınız bütün gün bilgisayarın başında oturuyor ve boynunu ovuşturuyor. Resme bakın. Ona ne söylersiniz?',
      en: 'Your colleague has been sitting at the computer all day and is rubbing her neck. Look at the picture. What do you say to her?',
    },
    targetWords: ['w_b2_sp_328', 'w_b2_sp_316', 'w_b2_sp_325'],
    imageLabels: [
      'Een vrouw zit achter haar computer op kantoor en wrijft met één hand over haar nek. Ze kijkt moe. Buiten is het al donker.',
    ],
    modelAnswer:
      'Heb je weer nekklachten? Sta even op en maak je schouders los. Buig je hoofd langzaam naar voren en strek daarna je armen hoog boven je hoofd. Dat helpt echt.',
  },

  // ── Tekrar (w 326, 327, 329, 330: vrijetijdsbesteding, schermtijd, bestuurslid, overtuigen) ──
  {
    id: 'wt_b2_sp_085',
    ...DEEL3,
    topicNl: 'Minder jonge leden',
    situationNl:
      'U bent bestuurslid van een voetbalclub. Er komen steeds minder jonge leden. Op de ledenvergadering geeft u een korte presentatie. Beschrijf wat de tabel laat zien, geef een mogelijke verklaring, en probeer de leden te overtuigen van uw plan om meer jongeren naar de club te krijgen.',
    translations: {
      tr: 'Bir futbol kulübünün yönetim kurulu üyesisiniz. Kulübe giderek daha az genç üye geliyor. Üyeler toplantısında kısa bir sunum yapıyorsunuz. Tablonun ne gösterdiğini anlatın, olası bir açıklama yapın ve kulübe daha çok genç çekmek için planınıza üyeleri ikna etmeye çalışın.',
      en: "You are a board member of a football club. Fewer and fewer young people join. At the members' meeting you give a short presentation. Describe what the table shows, give a possible explanation, and try to convince the members of your plan to get more young people to the club.",
    },
    targetWords: ['w_b2_sp_329', 'w_b2_sp_326', 'w_b2_sp_327', 'w_b2_sp_330'],
    tableData:
      'Leden van onze voetbalclub:\nJeugdleden (6–17 jaar): 220 (2015) → 140 (2025)\nVolwassen leden: 300 (2015) → 310 (2025)\nVrijwillige trainers: 40 (2015) → 25 (2025)',
    modelAnswer:
      'Goedenavond allemaal. Als bestuurslid wil ik iets laten zien wat mij zorgen baart. Het aantal jeugdleden is in tien jaar gedaald, van tweehonderdtwintig naar honderdveertig. Het aantal volwassen leden is bijna gelijk gebleven. Ook hebben we minder vrijwillige trainers: vijfentwintig in plaats van veertig. Hoe komt dat? Ik denk dat de vrijetijdsbesteding van jongeren is veranderd. Ze zitten meer binnen, en hun schermtijd is de laatste jaren sterk gestegen. Bovendien zijn er minder trainers, dus de teams zijn groot en de kinderen spelen minder. Ik wil u graag overtuigen van mijn plan. Ten eerste organiseren we in september een gratis voetbalweek voor alle kinderen uit de buurt. Ten tweede vragen we ouders om één keer per maand te helpen als trainer; dat kost hun weinig tijd. En ten derde maken we de contributie voor het eerste jaar de helft goedkoper. Ik weet dat dit geld kost, maar zonder jeugd heeft de club geen toekomst. Kinderen die nu bij ons voetballen, zijn later onze volwassen leden en vrijwilligers. Stemt u voor mijn plan? Dank u wel.',
  },
];
