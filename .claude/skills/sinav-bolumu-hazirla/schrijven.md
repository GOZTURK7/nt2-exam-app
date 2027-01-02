# Schrijven: bölüme özel bilgiler

**Taslak (2026-12-24; Examen 2025 yazıldıktan sonra güncellendi, 2026-12-28).** Değerlendirme hattı kurulunca son hâli verilir. Genel yöntem [SKILL.md](SKILL.md)'de.

"B2:" ile başlayan sayılar örnektir. B1 Schrijven I'in görev türleri farklı (yönetmelikte form doldurma, kısa mesaj). B1'in yapısı ve sayıları kendi resmî belgesinden yeniden çıkarılır.

- Rubrik: `docs/schrijven-rubric.md`.
- Kitapçık analizi ve sayımlar: `docs/schrijven-opgaven-analyse.md`.
- Görev başına yerel katalog (git'e girmez): `content-pipeline/sources/schrijven-opgaven/catalogus.json`, sayım `tel.mjs`.

---

## Sınav yapısı (B2 örneği)

- B2: 10 görev, 100 dk, en çok **58** puan, geçme **32/58** (2023–2025 tablolarının ortalaması, kullanıcı onayı).

  | Görev | Tür | Puan |
  |---|---|---|
  | 1–4 | cümle tamamlama (*aanvullen*): boşluk bir bağlaç ya da zarftan sonra başlar | 2'şer |
  | 5–7 | araya cümle ekleme (*tussenvoegen*): iki cümle arasında boş satır | 2'şer |
  | 8 | kısa metin, 50–100 kelime, 3–4 madde | 10 |
  | 9–10 | orta metin, 100–150 kelime, 2–4 bölüm (*delen*) | 17'şer |

- Sıra 2021–2025'te hiç değişmedi.
- Eski voorbeeldexamens (2012–2017) farklı: 6 görev, 60 dk. Deneme setleri güncel biçimde olur.
- Yönetmelik:
  - **yazım denetimi yok**: uygulamada yazma alanında `spellCheck={false}`, `autoCorrect="off"`, `autoCapitalize="off"`, `autoComplete="off"`;
  - tek sözlük serbest;
  - görev metninden cümle kopyalamak puan getirmez, cümle parçası kopyalanabilir.

## Görev yazma

Her deneme seti bir yılın **kendi versiyonumuz**dur (karar 2026-12-24).

- **Korunan:** görev türü, ekran biçimi, iletişim işlevi, istenen yapı, metin türü ve okur, madde ve "minimaal" sayıları, tablo ya da resim türü, genel konu.
- **Değişen:** durum, adlar, kurumlar, yerler, rakamlar, tablo verisi ve bütün cümleler.
- **Ölçü:** isimler değiştirildiğinde durum hâlâ kitapçıktakiyse görev bizim değildir. Başka bir olay yazılır: aynı işlev, aynı yapı. Opdracht da bizim cümlelerimizle yazılır; aşağıdaki şablonlar bizim kalıplarımızdır, kitapçığınkiler değil. Yazdıktan sonra her görev kitapçıkla cümle cümle karşılaştırılır (ders, 2026-12-28).
- Gerçek kurum adı kullanılmaz; kitapçıklar da hayalî adlar kullanıyor ("Hogeschool van …", "woningbouwvereniging …"). Eski kitapçıklarda gerçek ad geçen yerler var (bir film festivali, bir üniversite); onlar da değişir.

### Set kuralları (kitapçıklardan)

- 1–4'te en az bir **yan cümle**, bir **devrik ana cümle**, bir ***om … te* + mastar** (2021–2025'te her yıl böyle).
- 5–7 araya ekleme; yapı serbest.
- 8–10'da 1–2 görev tablolu ya da resimli.
- Bağlam: çoğu görev iş ya da yükseköğretim ortamında. 82 görevin 47'si böyle; konular boş zaman, tüketici, konut ve trafikle karışık.
- E-posta en sık çerçeve (cümle görevlerinin 34/56'sı). Hitap ile hitap zamiri uyumlu olmalı: *Geachte* + *u*, *Beste/Hoi* + *je/jullie*.

### Cümle tamamlama (1–4) şablonu

- **Durum** (1–2 cümle): kim, kime, hangi kanaldan ("U werkt bij … U stuurt een e-mail naar …").
- **Çerçeve:** e-posta başlığı (Van/Aan/Onderwerp) + hitap, ya da metin kutusu.
- **Önceki cümle(ler):** işlevi doğuran durum.
- **İpucu kelime + boşluk:**
  - yan cümle için: *zodat, aangezien, hoewel, terwijl, op voorwaarde dat, met als gevolg dat, we vragen ons af of …*;
  - devrik cümle için: *Daarom, Toch, Daardoor, Daarna, Daarnaast …*;
  - *om … te* için: *om, besloten om, afspreken om …*
- **Sonraki cümle:** işlevi daraltır, cevabın göreve uyup uymadığını belli eder.
- **Kapanış + selam.**
- İpucu kelime yapıyı **zorlamalı**. *zodat* yan cümle ister. *Daarom* devrik cümle ister. *maar* ve *dus* güncel kitapçıklarda yok, çünkü yapı istemiyorlar.

Örnek (bizim, yayında kullanılabilir):

> *U werkt bij de bibliotheek van Hogeschool Dalfsen. U stuurt een e-mail naar alle studenten.*
> Onderwerp: Nieuwe openingstijden
> Beste studenten,
> Vanaf 1 maart is de bibliotheek ook op zaterdag open. We hebben de openingstijden veranderd, zodat ___
> Tot ziens in de bibliotheek!

- Model cevap: *zodat jullie ook in het weekend rustig kunnen studeren.*
- Puanlama bilgisi:
  - adequaatheid: yeni açılış saatlerinin bir **amacı** söylenmiş;
  - grammatica: **yan cümle**, çekimli fiil sonda;
  - e-postayı imzalamak gerekmez.
- Hatalı örnek: *zodat jullie kunnen ook in het weekend studeren* → adequaatheid 1, grammatica 0 (fiil yeri).

### Araya ekleme (5–7) şablonu

- Durum + çerçeve aynı.
- **Önceki cümle** bir durum kurar.
- **Sonraki cümle** eksik cümleye geri gönderme yapar: *dit plan, dat, daardoor, vanaf dat moment, Willen jullie dat aanpassen?* Böylece işlev tek olur (öneri, sorun, neden, zaman, avantaj …).
- Model notu: dilbilgisi için özel kural yok. Başa bağlaç eklemek serbest.

Örnek (bizim):

> *U studeert Bouwkunde aan de Hogeschool van Zeewolde. U stuurt een e-mail naar uw docent.*
> Onderwerp: Verslag inleveren
> Beste meneer Visser,
> Volgende week moet ik mijn verslag over duurzaam bouwen inleveren. ___
> Mag ik het verslag daarom een week later inleveren?
> Met vriendelijke groet,

- Model cevap: *Helaas ben ik twee weken ziek geweest, waardoor ik nog niet klaar ben.*
- Puanlama bilgisi:
  - adequaatheid: ertelemek için uygun bir **neden** var (*daarom* buna geri bağlanıyor);
  - grammatica: özel not yok.

### Kısa metin (8) şablonu

- Durum: rol, okur, neden yazıyor.
- "Opdracht" (bizim kalıbımız): "Schrijf een e-mail aan … van ongeveer 50 tot 100 woorden. Langer mag ook." + "Zet in uw e-mail:"
- 3–4 madde, her biri bir eylem: *wat u hebt onderzocht en hoe …; wat de uitkomsten zijn. Noem daarbij minimaal …; welk advies u … geeft …*
- Uydurmaya izin: "Dit mag u bedenken."
- Amaç cümlesi: "Met de e-mail laat u … weten … en geeft u … een advies." (bilgilendirmek, ikna etmek, tavsiye vermek, görüş bildirmek).
- Varsa tablo ve "De … krijgt de tabel niet te zien. Uw e-mail moet dus ook zonder de tabel duidelijk zijn."
- Cevap alanı çerçevesi: e-posta (başlık + hitap + selam hazır), mektup şablonu ya da başlıklı kutu.

### Orta metin (9–10) şablonu

- Durum biraz daha uzun (3–5 cümle). Gerekirse tablo, şema ya da resim.
- "Opdracht" (bizim kalıbımız): "Schrijf … van ongeveer 100 tot 150 woorden. Langer mag ook." + amaç cümlesi.
- "Het artikel / Uw reactie heeft drie delen:" + "Deel 1: …", "Deel 2: …". Her bölüm 1–3 eylem ve bir "minimaal" içerir.
- Kitapçıklardaki beş kalıp:
  1. araştırma raporu + tablo;
  2. resimle süreç;
  3. bir kuruma ikna edici mektup;
  4. görüş/tepki;
  5. tanıtım/davet.
  Bir yılın versiyonunu yazarken o yılın kalıbı korunur.
- "komt niet bij uw tekst" diyorsa model cevap tablo ya da resimdeki her istenen şeyi kelimelerle anlatır. "volledige afbeelding" diyorsa bütün adımları anlatır.

### Tablo ve resim

- Tablolar uygulamada çizilir (spreken kararı: rakamlar birebir).
- Yüzdeler toplamı tutmalı. Olumlu ve olumsuz değerlendirmeler, "minimaal" sayısından az olmamalı.
- Süreç şeması ChatGPT'de tek resim olarak üretilebiliyor (Examen 2025 #10: 9 numaralı sahne, daire şeklinde oklar; resimde yalnızca rakamlar ve gereken tek kelime). Prompt veride (`material.imagePrompt`). Kontrolde sıra ve oklar da bakılır.
- **Resimdeki yazılar o yılın kitapçığındaki resme göre** (2026-12-31, kullanıcı sordu): kitapçıkta her adımın altında adı varsa bizimkinde de var (2022 #9, 2021 #10), yalnızca numara varsa yalnızca numara (2025 #10). Böylece resim sınavdakinden ne kolay ne zor olur. Aday her adımı yine cümleyle anlatır.
- Harita, resim dizisi ya da sahne gerekirse spreken'deki düzen geçerli: prompt listesi → kullanıcı ChatGPT'de üretir → her resim kontrol edilir.

### Puanlama bilgisinin yazılışı

- **1–7:** işlev cümlesi ("… bir amaç söylenmiş") + yapı (yan cümle / devrik cümle / *te* + mastar / özel not yok) + "imzalamak gerekmez".
- **8–10:** amaç, maddeler ve "minimaal" sayıları, ek malzemenin tamamı kullanılmalı mı, kelime aralığı.
- Okuma kuralları rubrik §9'daki a–e'ye uyar. e: tablonun sonuçlarını anlatan görevde sonucun kendisi (kaçı lehte, kaçı karşı) sözle ya da sayıyla metinde olmalı; tam yüzde zorunlu değil (kullanıcı kararı B, 2026-12-28).
- Taslağı Claude yazar, kullanıcı bir kez onaylar.

## Veri modeli, dosyalar ve ekran (2026-12-24)

- Tipler `src/types/index.ts`: `SchrijfTask`, `SchrijfSet`, `SchrijfMaterial`.
- Setler `src/data/b2-schrijven-sets.ts`. Anahtar `schrijven-examen-{yıl}`, çünkü spreken `examen-{yıl}` kullanıyor.
- Görevler `src/data/b2-schrijven-examen-{yıl}.ts`. `basedOn` kitapçıktaki görevi gösterir, metnini içermez.
- Puanlama bilgisi `src/data/b2-schrijven-scoring.ts`, Felemenkçe, `status: 'draft' | 'approved'`.
- Cümle görevi alanları:
  - `before`: 1–4'te ipucu kelimeyle biter;
  - `after`;
  - `mail` (Van / Aan / Onderwerp) + `greeting` + `closing`, ya da `heading` (metin kutusu).
- Metin görevi alanları:
  - `material`: `table` (kitapçıktaki gibi: `caption`, `head`, `rows`; hücrede `\n` yeni satır), `post` (tepki verilecek ileti) ya da `image`;
  - `assignment` ("- " ile başlayan satır madde olur; `__kelime__` altı çizili, kitapçık "minimaal twee" ve "niet" kelimelerinin altını çizer);
  - `words`.
- Resim prompt'u veride (`material.imagePrompt`): bir süreç şeması, spreken'in tek sahne stiline uymuyor. Komutlar spreken'dekilerle aynı, set anahtarıyla (`images:prompts schrijven-examen-2025` …).
- Ekran `src/components/schrijven/`. Kullanıcı kararları (2026-12-24):
  - kitapçıktaki gibi e-posta penceresi;
  - boşluk cümlenin içinde;
  - kelime sayacı;
  - tek sayaç (gerçek sınavdaki gibi);
  - görevler istenen sırayla, cevaplar teslime kadar değiştirilebilir;
  - yazım yardımları kapalı + klavye uyarısı.
- Uygulamanın kendi kuralı (gerçek sınavda yok): sınav ekranından çıkınca süre durur. Girişte bu yazar.
- Görünüş kitapçığın ekran görüntülerinden (kullanıcı, 2026-12-28; resimler repoda yok). Kitapçığa göre gerçek sınav bilgisayarda yapılıyor.
  - E-posta penceresi: mavi başlık çubuğu (konu + süs pencere düğmeleri), gri menü (Bestand · Bericht · Invoegen · Opties), çerçeveli küçük Van / Aan kutuları, Onderwerp, alt çizgili alanlar.
  - Metin kutusu: ince siyah çerçeve, ilk satırda kalın başlık. Tepki verilecek ileti de böyle.
  - Tablo: üstte "Tabel: …", gri başlık satırı, ortalanmış hücreler.
  - 1–4: ipucudan sonra bir çizgi; 5–7: iki çizgili satır; 8–10: pencerenin ya da kutunun içi boş alan.
  - Adayın yazdığı mavi (kalem rengi), görevin verdiği metin siyah. Kâğıt iki temada da beyaz.
- Cümle içi boşluk satır içi bir `contentEditable` alan. Tarayıcı, sona yazılan boşluğu bölünmez boşluk (U+00A0) olarak yazar. Karşılaştırmadan önce normalleştir, yoksa her boşlukta imleç başa atlar.
- Ek deneme (2026-12-31, Proefexamen 6–7): eski kitapçıkların (2012–2017) görevlerinden bugünkü biçimde kurulan set. `basedOnYear` yok (kartta "Ek deneme"); her görevin `basedOn`'u eski görev (ör. `2012B-4`). Görev türü yerine göre seçilir (1–4 tamamlama, 5–7 araya ekleme, 8 kısa metin, 9–10 orta metin), 1–4 kuralı (yan cümle + devrik + *om … te*) yine geçerli. Dağılım `docs/schrijven-opgaven-analyse.md` §11.
- Görev alıştırması (2027-01-02; Çalış → Yazma alıştırması): bütün setlerin görevleri + bir sınava ait olmayan ek görevler, türe göre dört grupta, karışık sırayla. Ek görevler `src/data/b2-schrijven-oefentaken.ts`'te (`sw_b2_ot_NN`, set anahtarı `schrijven-oefentaken`, `b2SchrijvenOefenSet`). Ek görevin `nr`'ı o türün bugünkü sınavdaki yeri, çünkü puanlayıcı görevi "task N of 10" diye okur. Script'ler (sunucu verisi, resimler) `b2SchrijvenTaskSets`'i okur: ek görev de `npm run score:data` ve `images:* schrijven-oefentaken` ile çalışır. Kurallar setlerdekiyle aynı (kendi versiyonumuz, puanlama bilgisi, test vakası). Sınavın 1–4 kuralı (yan cümle + devrik + *om … te*) ek görevlerde yok: bir set değiller.

## Yaşanan tuzaklar

| Tuzak | Ne yapılır |
|---|---|
| Resmî modelde olmayan bir kuralı (ör. sıkı noktalama) resmîymiş gibi yazmak | Resmî metinde yoksa "bizim çıkarımımız" diye yazılır, kullanıcıya sorulur (2026-12-24) |
| Resmî model kitapçıkla uyuşmuyor (2023 #6 başka görev, #3'te ters anlam) | Model körü körüne izlenmez; bağlamdan okunur, işaretlenir |
| Aynı görev birden çok kitapçıkta (4 kez) | Sayım farklı görevler üzerinden yapılır (`herhalingVan`) |
| Taranmış kitapçıkta metin yok | Sayfa resimlerini `pypdf` ile çıkarıp (DCTDecode = JPEG) okumak. Çift sayfalar ters taranmış, okurken çevir |
| Yazım denetimi açık kalırsa puan yüksek çıkar | Yazma alanında yazım denetimi ve otomatik düzeltme kapalı. Telefon klavyesi bunu dinlemeyebilir: girişte uyarı |
| Cümle içi boşlukta her boşluk tuşunda imleç başa atlıyordu | Bölünmez boşluk (U+00A0) karşılaştırmadan önce normal boşluğa çevrilir (testte bulundu, 2026-12-24) |
| Set anahtarı spreken'le aynıydı (`examen-2025`) | Schrijven anahtarları `schrijven-` ile başlar |
| Görev "kendi versiyonumuz" sanıldı ama durum yalnızca isim değişikliğiydi (ilk sürüş dersi + kırık bacak → ilk yemek dersi + kırık el) ve Opdracht cümleleri kitapçığınkini neredeyse aynen izliyordu (2026-12-28) | Yazdıktan sonra her görev kitapçıkla **cümle cümle** karşılaştırılır. Durum, isimler değişince aynı kalıyorsa yeni bir durum yazılır (aynı işlev ve yapı, başka olay). Opdracht da kendi cümlelerimizle; yalnızca istenen bölümler, sayılar ve "minimaal" gibi anahtar kelime kalır |
| Olay başkaydı ama cümlelerin iskeleti kitapçığınkiydi ("X için teşekkürler. Okudum. [sorun] Değiştirir misiniz?"; "Ben saat … kantindeyim. Sen de?"), tablo kitapçığın oylama karışımını (iki ++, bir +, bir +/-, bir -, bir --) aynen taşıyordu (2026-12-30) | Karşılaştırmada cümle iskeletine de bakılır; ilk ve son cümle başka bir iş yapsın. Tablo verisinde dağılım da bizim olsun (satır sayısı, oylama karışımı) |
| Uydurulan ad gerçek bir kurummuş ("Linde College" Wolvega'da okul, "De Wilgenhof" bakım evleri, "Duinpieper" Texel'de tatil evi) (2026-12-30) | Her kurum ve yer adı bir kez web'de aranır; sonuç çıkan ad değiştirilir |
| Model cevap görevin bir maddesini karşılamıyordu (2023 #10: her sonuca kısa açıklama yok) ve kelime sınırını aşıyordu (2023 #8: 105/100) (2026-12-30) | Model cevap görevin her maddesiyle tek tek karşılaştırılır; kelime sayısı script'le sayılır |
| Tablo 320 px'te sağdan taşıyordu (2021-8; Proefexamen 7-9'da *ondergrondse*, *Vuilniswagen* sütunları genişletti) (2026-12-31) | Kitapçık tablosunda yatay kaydırma yok. Hücrelerde uzun bileşik kelimeden kaçınılır, satır adı kısa tutulur; tarayıcı testi her tabloyu 320 px'te ölçer |
| Resim prompt'u "siyah-beyaz çizim" diyordu ama kadına yeşil tişört giydiriyordu (2026-12-31) | Stil cümlesi öteki yazma resimleriyle aynı: düz renkler, koyu çizgiler, sade açık zemin |
| Claude'un kanıtı doğru, puanı kanıtıyla çelişiyordu (bölüm "no", sonraki cümle bağlanamıyor, ama `adequaatheid` 1) ve cümleyi kafasında düzeltip yazıyordu ("Daarna we gaan" → "Daarna gaan we") (2027-01-02) | Kuralı sunucu uygular: dar bir kanıt sorusu (geri gösteren kelimeleri alıntıla, karşılığı cevapta var mı) ya da yargısız bir kontrol (devrik cümle isteyen görevde cevap özne zamiri ya da tanımlıkla başlamaz). Geniş evet/hayır ("uyuyor mu?") gürültülü; Claude'un biçimine dayanan kural biçimden sapmaya dayanıklı olmalı ("bütün bölümler" değil "herhangi bir bölüm") |

## Bir set için "bitti" kontrol listesi (taslak)

- [ ] 10 görev, sıra ve türler sınavdaki gibi; görevin yılı ve hangi görevin versiyonu olduğu kayıtlı.
- [ ] Her görev kitapçıkla cümle cümle karşılaştırıldı: durum isim değişikliği değil, durum metni, çerçeve metni, Opdracht ve tepki verilecek ileti bizim cümlelerimiz.
- [ ] 1–4'te yan cümle + devrik cümle + *om … te*; ipucu kelime yapıyı zorluyor.
- [ ] 5–7'de sonraki cümle işlevi tek yapıyor.
- [ ] Hayalî adlar; gerçek kurum, marka, kişi yok (her kurum adı web'de arandı).
- [ ] 8–10: kelime aralığı, bölümler, "minimaal" sayıları, "komt niet bij uw tekst" notu.
- [ ] Tablo rakamları tutarlı; resim gerekiyorsa prompt'u yazıldı ve her resim kontrol edildi.
- [ ] Her tablo 320 px'e sığıyor (yatay kaydırma yok).
- [ ] Tarayıcıda uçtan uca deneme: her görev türüne yazmak, kelime sayacı, görev seçici, ekrandan çıkınca süre duruyor, süre bitince kendiliğinden teslim, sonuç ekranı, açık/koyu ve 320 px, `/api` isteği yok.
- [ ] Her görevin model cevabı kelime sınırında ve B2 düzeyinde.
- [ ] Puanlama bilgisi yazıldı ve kullanıcı onayladı. Kullanıcı yetki verdiyse (2026-12-30): bu listeye göre denetlendi, "bizim çıkarımımız" olan okumalar kullanıcıya ayrıca söylendi.
- [ ] Yöneticiye o set için "Hatalı deneme" (`schrijf-sample-attempts.ts`, görev başına beklenen puan).
- [ ] (Değerlendirme kurulunca) test setine en az bir doğru ve bir bilerek hatalı vaka.
- [ ] Preview'da `npm run eval:preview` turu (test seti + setin Hatalı denemesi) geçti; kod değişikliği yoksa set canlıya (2026-12-30).
