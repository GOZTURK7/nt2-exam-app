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
// Batch 2 (2026-12-22): words 046–090 (days 4–6), 13 tasks. Further batches of ~45 words follow.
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
];
