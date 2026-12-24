# Spreken: bölüme özel bilgiler

B2 Spreken II hazırlanırken (2026-12) öğrenilenler. Genel yöntem [SKILL.md](SKILL.md)'de.
"B2:" ile başlayan sayılar örnektir. B1 Spreken I'in yapısı ve sayıları kendi resmî belgesinden
yeniden çıkarılır.

Ayrıntılı rubrik: `docs/spreken-rubric.md`. Kalibrasyon günlüğü ve test metinleri bu dosyanın §10'unda.

---

## Sınav yapısı (B2 örneği)
- B2: 13 görev, en çok **132** puan, geçme **74/132** (2024 ve 2025 tablolarının ortalaması).

  | Deel | Görev sayısı | Hazırlık / konuşma | En çok puan (görev başına) |
  |---|---|---|---|
  | 1 | 4 | 5 sn / 20 sn | 3 |
  | 2 | 8 | 15 sn / 30 sn | 13 |
  | 3 | 1 | 2 dk / 2 dk | 16 |

- Her görevde önce bir **ön koşul** bakılır: konuşma değerlendirilebiliyor mu? Ölçütler:
  - Deel 1: inhoud, woord- en zinsvorming, woordkeus (her biri 0/1).
  - Deel 2: inhoud (şablona göre), woord- en zinsvorming, woordenschat, uitspraak, tempo.
  - Deel 3: inhoud, woord- en zinsvorming, coherentie, woordenschat, uitspraak, tempo.
- Yedi setin süreleri sınavla birebir aynı.

## Veri ve dosyalar
- **Görev:** `ExamSimTask` (`src/types/index.ts`). Alanları: `id`, `deel`, `topic`, `instructionNl`,
  `imageUrls`, `imageLabels`, `tableData`, `prepSeconds`, `speakSeconds`, `modelAnswer`.
  - `imageUrls` veri dosyasında boş bırakılır; medya dosya adından bağlanır.
  - `promptNl` ve ses alanları veri dosyasına yazılmaz: `withMedia` (`src/data/simMedia.ts`) doldurur.
- **Setler:** `SimSet { key, kind, title, tasks }`. Tek kaynak `src/data/b2-spreken-sets.ts`:
  `b2SprekenSets` sınav ekranının sırasını tutar, `b2SprekenTrainingSets` ekranda görünmez. Görevlerin
  kendisi şu dosyalarda:
  - `b2-spreken-exam-tasks.ts`: Examen 2021–2025;
  - `b2-spreken-sim.ts`: Oefenexamen 1–2 ve Training Deel 3.
- **Kimlikler:**
  - Gerçek sınav: `exam_b2_{yıl}_{NN}`.
  - Deneme ve alıştırma: `sim_b2_d{deel}_{NN|NNN}`. Dosyada hem iki hem üç basamaklı kimlik var. En
    yüksek numaradan devam edilir; hiçbir kimlik çakışmaz.
  - Kelime görevi: `wt_b2_sp_{NNN}`.
- **Replik:** `src/data/b2-spreken-interlocutor.ts` (taskId → `{ text, voice: 'f'|'m', status }`).
  Deel 3'te replik yok.
- **Puanlama bilgisi:** `src/data/b2-spreken-scoring.ts` → `TaskScoring`.
  - Alanlar: `template`, `taalhandeling`, `count`, `unit`, `requires`, `elements`, `notRealised`,
    `nb`, `status`.
  - Felemenkçe yazılır, çünkü değerlendirici Felemenkçe çalışır.
  - Görev ya da puanlama verisi değişince: `npm run score:data` (sunucu kopyası
    `api/_lib/tasks.ts`), sonra `npm run content:check`.
- **Medya dosyaları:**
  - Resim: `src/assets/sim/{taskId}_{n}.webp`.
  - Ses: `src/assets/audio/{taskId}_instr.mp3` (görev metni) ve `{taskId}_prompt.mp3` (replik).
  - Prompt listesi: `content-pipeline/images/<set>.md` + `.codes.json`.
- **Set anahtarları:** `examen-2025` … `examen-2021`, `oefenexamen-1`, `oefenexamen-2`,
  `training-deel-3`. Kelime görevleri: `kelime-gorevleri`.

## Görev yazma
**Talimatın yapısı** (Deel 1–2):
1. Bağlam: rol + durum (Deel 1'de 1–2 cümle, Deel 2'de 2–3 cümle).
2. Kısa, doğrudan eylem talimatı: "Vertel X wat Y. Gebruik daarbij (alle) de plaatjes."
3. Son cümle her zaman: "U hoort eerst de [persoon]."

**Görev türleri:**
- **Deel 1:**
  - iki resimle bir şeyi anlatmak;
  - önce/sonra (sorun → öneri);
  - görüş + gerekçe (resimsiz);
  - bir duyuruyu ya da panoyu aktarmak (tek resim; tarih, saat, yer resimde).
- **Deel 2:**
  - bir süreci anlatmak (üç resim, adım adım);
  - ikna etmek ya da görüş bildirmek;
  - bir tabloyu anlatmak;
  - sorun + çözüm (iki resim).
- **Deel 3 (sunum):** iki paragraf (rol, arka plan, sunumda ne yapılacak), ardından "Wat moet u
  doen?" ve üç madde, sonunda "U krijgt nu eerst twee minuten de tijd …".
  - Görsel ya bir grafiktir (3–5 kategori) ya da iki plan + tablo.
  - Grafik rakamları `imageLabels`'ta yazılır; yıl her çubuğun yanında.

**Model cevap:**
- Süreye sığar. B2'de yaklaşık 35 kelime (Deel 1), 50 kelime (Deel 2), 200 kelime (Deel 3).
- *u* hitabı kullanılır; resimdeki somut ayrıntılar geçer.
- Deel 3'te bütün maddeler sırayla işlenir; sayılar yazıyla söylenir ("veertig procent").
- Bağlaç ve söylem kalıpları: *bovendien*, *daardoor*, *terwijl*, *omdat*, *dat betekent dat*,
  *aan de ene kant … aan de andere kant*, *het is opvallend dat*, *daarnaast*, *ten eerste … ten
  tweede*, *allereerst … vervolgens … tot slot*.

**Konu bankası:**
- iş ve okul: kantoor, school, ziekenhuis, supermarkt, gemeente, bibliotheek, sporthal, fabriek,
  restaurant, hotel, kinderopvang, apotheek;
- sağlık: zorg, gezondheid, EHBO, sport en beweging, voeding, arbo;
- toplum: veiligheid, milieu, onderwijs, technologie, mobiliteit, vrije tijd, wonen, media;
- kişisel: opvoeding, financiën, integratie, buurt, vrijwilligerswerk.

**`inhoud` şablonları** (puanlama bilgisi; ayrıntı `docs/spreken-rubric.md` §3–5):
- `kort` (Deel 1, katı): istenen her parça ve gerekçe olmalı; biri eksikse `inhoud` 0. Süre
  kullanımı sayılmaz.
- `P`: resimlerle anlatma.
- `A`: sayılan birim + zorunlu eş (`requires`; eşi yoksa en çok 1).
- `M`: gerekçeli görüş; tek gerekçe yeter. Talimat sayı vermiyorsa bu şablon kullanılır.
- `T`: iki ayrı eylem, ikisi de zorunlu. Biri eksikse 1. Süre kuralı yok.
- `L`: sayılı şeyleri sıralamak. Eksikse 1. Hepsi olsa bile tam puan için süre dolmalı.
- `lang` (Deel 3): üç öğe.
- Rica ya da ikna görevlerinde kaba bir cevap 0 alır; bu `nb` alanına yazılır.

## Replikler
- Claude yazar (`draft`), kullanıcı dinleyerek onaylar (`approved`). Bu durum alanı yalnızca kontrol
  listesidir; uygulamada hiçbir şeyi değiştirmez.
- Replik, görevi başlatan doğal bir soru ya da cümledir ve görevin cevabını vermez.
- Sesler: `f` = Fenna, `m` = Maarten; görev metni Colette.
  - Maarten bazı kısa soru cümlelerinde takılıyor ve yedek sese (`nl-BE-ArnaudNeural`) düşüyor.
    Çare: cümleyi virgülle birleştirmek.
  - Repliği değişen görevin sesi `npm run audio:generate <set>` ile yeniden üretilir; değişen metin
    kendiliğinden algılanır.

## Resimler
- Stil, `scripts/media/export-image-prompts.mjs` içindeki tek sabit `STYLE` metninden gelir (gerçek
  logo yok kuralı dahil).
- Pilotta ChatGPT Felemenkçe yazıları (tarih, saat, %, €) doğru üretti. Bu yüzden yazı resmin
  üstüne sonradan konmuyor.
- Seri resimlerin prompt'u yalnızca şunu içerir: "Picture i of n in a short picture story. Show only
  this moment" + o resmin etiketi. Tek resimli görevlerde durum cümlesi kalır.
- Resme dokununca tam ekran açılır; zamanlayıcı orada da çalışır.

## Değerlendirme hattı (spreken'e özel)
- **Azure Speech (F0):** yazıya dökme ve referans metinsiz telaffuz değerlendirmesi.
  - SDK kullanılıyor, çünkü REST telaffuzu en çok 30 sn ölçüyor.
  - Ses 16 kHz, mono, 16 bit WAV olmalı; ≤ 4,2 MB ve 1–130 sn.
  - Görev başına kelime listesi (`api/_lib/phrases.ts`) aksanlı söyleyişte doğru kelimeyi duymaya
    yardım eder. Adayın hatalı kalıbını doğru kalıba çevirmemeli.
- **Claude'a giden metin:** noktalamasız, büyük harfsiz, sayılar yazıyla; 0,6 sn'den uzun duraklama
  "…". Azure'un emin olmadığı kelimeler (doğruluk < 40) `<unsure_words>` olarak gider. Ekranda
  gösterilen metin noktalamalı kalır.
- **Kurallar:**
  - Tanıma hatası adayın hatası değildir. Yerinde anlamsız duran ve yerine sesçe benzer bir kalıp
    oturan kelime tanıma hatası sayılır.
  - Bocalama, yeniden başlama ve kendini düzeltme hata değildir. Adayın vardığı son hâl
    değerlendirilir (kullanıcı onayı, 2026-12-20).
  - Resim tarifi bir kontrol listesi değildir. Zorunlu olan yalnızca görev bilgisinde sayılanlardır.
- **uitspraak ve tempo:** Azure puanı ve dakikadaki kelime sayısı. Eşikler geçicidir (`api/score.ts`
  başındaki sabitler). Tahmindeki en büyük yukarı sapma riski bunlardır; ancak bir insanın puanladığı
  kayıtla ayarlanabilir.
- Kullanıcı yazıya dökmeyi "Bu metin söylediğim değil" diye işaretleyebilir; işaretli kayıt
  puanlanmaz.
- **Yetkinlik puanı:** telaffuzu ölçülmemiş bir görev varsa gösterilmez. Eksik görev 0 sayılır.
  Set değerlendirmesi ve 500'lük tahmin yalnızca tam sınavda yapılır (Deel alıştırmasında yok).

## Kelime listesi ve kelime görevleri
**Kelime listesi** (`src/data/extracted-b2-spreken.ts`; yeni dosyalar `src/data/{level}-{skill}.ts`,
`content.ts`'e kaydedilir):
- `Word { id, nl, translations {tr, en}, context, examples?, category, isConcreteWord }` ve
  `Phrase { id, nl, translations, examples? }`.
- Kimlikler `w_{level}_{skill}_{NNN}` ve `p_{level}_{skill}_{NNN}`; beceri kısaltmaları sp, sw, lz, ls.
- `isConcreteWord: true` olanlar: fiziksel nesneler (giysi, aksesuar, vücut parçası, güvenlik
  ekipmanı, tıbbi araç) ve stres altında kaybolan özel fiiller (`stofzuigen`, `dweilen`).
  Öteki her şey `false`.
- Kaynaktan gelen liste kontrol edilir; B2 listesinde hatalar çıktı:
  - bozuk örnek cümleler (305, 306, 309);
  - yanlış tür: 330 "de overtuigen" isim olarak yazılmıştı, aslında fiil;
  - başka dilde çeviri: 085'in tr karşılığı Endonezce bir kelimeydi.

**Kelime görevleri** (`src/data/b2-spreken-word-tasks.ts`, tip `WordTask`; günün dersinin konuşma
adımı):
- 3–6 hedef kelime (Deel 3 sunumunda en çok 7). Her görev bir Deel'e göre kurulur ve süreleri
  sınavdakiyle aynıdır.
- Örnek cevap bütün hedef kelimeleri kullanır.
- Her görevde bakılacak bir şey vardır: Deel 1–2'de hedef kelimeleri gösteren bir resim, Deel 3'te
  uygulamanın çizdiği bir tablo. Soyut kelimeler (grafik dili, görüş) Deel 3 tablolarıyla verilir.
- Görev, hedef kelimelerinin çoğunun bulunduğu güne düşer; eşitlikte önceki gün. Günde 5, 15 ve 30
  kelime ayarlarında her görevin tam bir güne düştüğü bir script'le kontrol edilir.
- Resim prompt'una durum cümlesi girmez. Örnek: "işteyken arıyorsunuz" cümlesi girerse ChatGPT bir
  ofis çizer.
- Tablo dar ekrana sığmalı. Üç sütunlu karşılaştırmada Markdown tablo yerine "Seçenek: …" satırları
  kullanılır.
- Partiler: yaklaşık 45 kelime ≈ 13 görev. Claude bir parti önden yazar (görev, ses, prompt listesi),
  kullanıcı o sırada resimleri üretir.
- Yazıya dökme ve puan yoktur (kullanıcı: "kendini dinlese yeter"). Kayıt `nt2-audio` →
  `kelime/<taskId>`; sunucuya istek gitmez.

## Yaşanan tuzaklar
| Ne oldu | Ders |
|---|---|
| Azure duraklamada cümleyi bölüyor; Haiku iki yarımı bozuk cümle saydı | Claude'a noktalamasız metin |
| "Het ziet er heel goed uit" → "Het Dieter heel goed" | Kelime listesi + emin olunmayan kelimeler + "tanıma hatası" kuralı + kullanıcının işareti |
| Haiku resim tarifindeki dört ayrıntıyı zorunlu madde yaptı | Zorunlu olan yalnızca görev bilgisinde sayılanlar |
| Haiku iki doğru yapıyı hata saydı (*er* isteğe bağlı; konu + emir kipi) | Talimata örnek; önce test setinde dene (2026-12-21.2: 27/27) |
| Okuma setinde 106 puanın 32'si uitspraak ve tempodan, ikisi de tam puan | Eşikler cömert; insanın puanladığı kayıt olmadan ayarlanmaz |
| Görev durumu prompt'a girince ChatGPT hikâye yerine durumu çizdi; görev adı ("Lekkage fiets") 1. resimde lastiği patlak çizdirdi | Serilerde prompt'ta ne durum ne ad |
| ChatGPT gerçek UNICEF logosu çizdi | Stilde "gerçek logo yok"; `sharp` ile genel bir ikon |
| Grafik ve tablo aynı rakamları iki kez gösterdi | Grafikse `tableData: null` |
| Eski komut dosyasında Deel 3 süresi 10/60 sn idi (sınavda 2/2 dk) | Sayılar her zaman resmî belgeden; CLAUDE.md kuraldır |

## Bir set için "bitti" kontrol listesi
- [ ] Görevler ve model cevaplar yazıldı; kimlikler çakışmıyor; süreler sınavla aynı.
- [ ] Deel 1–2 replikleri ve bütün sesler hazır; yedek sese düşen yok.
- [ ] Resim prompt'ları yazıldı; resimler içe aktarıldı; **her resim** ızgarayla kontrol edildi.
- [ ] Puanlama bilgisi kullanıcı tarafından onaylandı; `npm run score:data` çalıştırıldı.
- [ ] `npm run content:check` temiz; `npm run build` geçti.
- [ ] CLAUDE.md'de içerik tablosu, yol haritası ve kararlar güncellendi.
