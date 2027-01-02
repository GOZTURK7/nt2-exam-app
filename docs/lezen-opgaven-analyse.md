# B2 Lezen II: geçmiş kitapçıkların sayımı

Bu doküman 2022–2025 *openbaar examen Lezen II* kitapçıklarını ve puanlama modellerini sayar. Amacı,
kendi deneme setlerimizi yazarken sınavın biçimine sadık kalmak.

- **Kaynak:** 4 *tekst- en opgavenboekje* + 4 *beoordelingsmodel* (CvTE). Kullanıcı 2027-01-02'de verdi.
  Yerel kopyalar `content-pipeline/sources/lezen-opgaven/` altında; bu klasör git'e girmez (CvTE telifi,
  metinlerin kendisi de başka yayınlardan).
- **Repoda yalnızca** sayımlar ve kendi tariflerimiz var. Metinlerden ve sorulardan cümle alınmaz.
- **Sayım:** `tel.mjs` + `parse.mjs` aynı klasörde. Soru başına katalog `catalogus.json`: yıl, numara, metin, alan,
  metin türü, soru türü, senaryo, şık sayısı, anahtar.
- Script'in yaptığı kontroller (hepsi geçti):
  - anahtar harfi her soruda şık sayısının içinde;
  - soru sayısı kitapçıkta, modelde ve sınıflandırmada aynı;
  - her tablo kesin artan;
  - geçme sınırı tablodaki ilk ≥ 500 puan.
- Örneklem küçük (4 yıl, 24 metin). Bu yüzden yüzde değil, sayı veriliyor.

## 1. Sınav başına

| Yıl | Metin | Soru | Geçme (puan) | Geçme oranı | Toplam kelime (yaklaşık) |
|---|---|---|---|---|---|
| 2022 | 6 | 35 | 21 (503) | 60 % | 6 100 |
| 2023 | 6 | 36 | 21 (504) | 58 % | 5 700 |
| 2024 | 6 | 36 | 23 (504) | 64 % | 5 300 |
| 2025 | 6 | 36 | 25 (504) | 69 % | 5 350 |

- Metin başına soru: 2022 5-5-6-6-7-6, 2023 5-7-5-8-6-5, 2024 5-6-6-7-6-6, 2025 6-7-6-6-5-6. Yani metin
  başına 5–8 soru.
- Süre her yıl 100 dakika. Sorular çoktan seçmeli, tek doğru şık, her soru 1 puan.
- Geçme sınırı 21 ile 25 arasında oynuyor. Sınavın zorluğuna göre konuyor (bkz. `docs/lezen-rubric.md` §4).
- Kelime sayısı `pdftotext` çıktısından, başlıklar ve ara başlıklar dahil. Yaklaşık bir sayı.

## 2. Metinler

Tarifler bizim: metnin konusu ve kaynağı. Başlıklar yalnızca tanımak için.

| Yıl · sıra | Alan | Metin türü | Kaynak (kitapçığın giriş satırına göre) | Soru | Kelime |
|---|---|---|---|---|---|
| 2022 · 1 | overig | descriptief | ulusal gazete; bir konudaki yaygın inanışlar tek tek | 5 | 760 |
| 2022 · 2 | educatie | descriptief | organizasyon bilimi kitabı; proje usulü çalışma | 5 | 740 |
| 2022 · 3 | werk | persuasief | iş ve kariyer sitesi; internet suçu | 6 | 1 140 |
| 2022 · 4 | educatie | persuasief | ulusal gazete; sabah ve akşam insanları | 6 | 680 |
| 2022 · 5 | educatie | beschouwend | üniversite dergisi; "hep en iyisi olmak" üzerine | 7 | 1 000 |
| 2022 · 6 | werk | instructief | hastalıktan uzun süre çalışamayanlara broşür | 6 | 1 790 |
| 2023 · 1 | werk | persuasief | gazete; koçluk | 5 | 700 |
| 2023 · 2 | educatie | descriptief | plasebo etkisi üzerine | 7 | 880 |
| 2023 · 3 | educatie | beschouwend | üniversite gazetesi; üniversitede hangi dil | 5 | 840 |
| 2023 · 4 | overig | descriptief | dergi; iki araştırmacıyla söyleşi (sporda başarı) | 8 | 1 160 |
| 2023 · 5 | educatie | persuasief | üniversite sitesi; bir yüksek lisans programının tanıtımı | 6 | 590 |
| 2023 · 6 | werk | instructief | toplu iş sözleşmesinden bir bölüm (işe alma) | 5 | 1 520 |
| 2024 · 1 | overig | descriptief | gazete; yemek tariflerinin zamanla değişmesi | 5 | 640 |
| 2024 · 2 | werk | persuasief | yöneticilik üzerine | 6 | 870 |
| 2024 · 3 | educatie | descriptief | psikolojik gelişim (ders kitabı bölümü) | 6 | 860 |
| 2024 · 4 | werk | instructief | işte hedefe daha kolay varma teknikleri | 7 | 750 |
| 2024 · 5 | educatie | beschouwend | gazete; bugünün öğrencisi ile eskisi | 6 | 850 |
| 2024 · 6 | overig | instructief | apartmanın iç yönetmeliğinden bir bölüm | 6 | 1 330 |
| 2025 · 1 | werk | instructief | iş dergisi; yıllık performans görüşmesi | 6 | 940 |
| 2025 · 2 | educatie | beschouwend | dil araştırması sitesi; dijital çağda okumak | 7 | 770 |
| 2025 · 3 | overig | persuasief | derinlemesine makale sitesi; şüphe etmenin yararı (grafikli) | 6 | 860 |
| 2025 · 4 | educatie | descriptief | işletme bölümü için ders metni; vizyon, misyon, strateji | 6 | 490 |
| 2025 · 5 | educatie | beschouwend | üniversite sitesi; öğrenciler intihalin ne olduğunu bilmiyor | 5 | 850 |
| 2025 · 6 | werk | descriptief | evde bakım kurumunun karşılama rehberi | 6 | 1 440 |

**Sayılan düzenler:**
- **Metin türleri:** her yıl dört türün dördü de var: descriptief, persuasief, beschouwend, instructief.
  Toplam 24 metinde descriptief 8, persuasief 6, beschouwend 5, instructief 5.
- **Alanlar:** her yıl üç alan da var (werk, educatie, overig). Toplamda educatie 11, werk 8, overig 5.
  *Educatie* metinleri çoğunlukla üniversite ve yükseköğretim ortamından (Programma II'nin hedef kitlesi).
- **Son metin her yıl bir *zoektekst*:** aday önce soruyu okur, sonra cevabı metinde arar. Alan werk ya da
  overig; tür instructief (3) ya da descriptief (1). Kaynağı hep bir kurumun belgesi: broşür, toplu iş
  sözleşmesi, iç yönetmelik, karşılama rehberi.
  - Sınavın en uzun metni: 1 330–1 790 kelime. 1–5. metinler 490–1 160, ortalaması ≈ 820.
  - Ara başlıklı ve numaralı bölümlü.
- **Giriş satırı:** her metnin üstünde kaynağı söyleyen italik bir satır var ("Bu metin … geliyor").
  Gerekirse zor bir kelimeyi de açıklıyor (2022 · 5 ve 2025 · 5).
  - Zoektekst'in giriş satırı her yıl "önce soruyu oku, sonra cevabı metinde ara" diye bitiyor.
- **Başlık bloğu:** her metnin başında hangi soruların ona ait olduğu yazıyor. Soruların önünde de tekrar
  ediliyor: "vraag 1 tot en met 5, tekst …, pagina …".
- **Metnin içindeki düzen:**
  - Bazı metinlerde kenarda beşer satır numarası var (2022 · 1 ve 3, 2023 · 1 ve 2).
  - Birçoğu ara başlıklı ya da numaralı paragraflı.
  - Sorular satıra, paragrafa (*alinea*) ya da ara başlığa (*kopje*) gönderme yapıyor.
  - 2025 · 3'te bir grafik var. Sorulardan biri grafiği metinle birlikte okutuyor.
- **Kaynakların türü:** gazete 6 (biri üniversite gazetesi), site 5, dergi 3, kurum belgesi 4, kitap ya da ders
  metni 3. Üç metnin giriş satırı kaynağı söylemiyor, yalnızca konuyu söylüyor (2023 · 2, 2024 · 2 ve 4).

## 3. Soru türleri (bizim sınıflandırmamız)

Resmî modelde soru türü yok, yalnızca anahtar var. Aşağıdaki türleri biz koyduk. Her soru tek bir türe
sayıldı. Yönetmeliğin okuma eylemleriyle karşılığı `docs/lezen-rubric.md` §3'te.

| Tür | Ne sorar | 2022 | 2023 | 2024 | 2025 | Toplam | Zoektekst'te |
|---|---|---|---|---|---|---|---|
| toepassing | metindeki bilgiyi bir kişinin durumuna uygula ("X ne yapmalı?") | 7 | 7 | 10 | 12 | 36 | 16 |
| reden | neden, açıklama | 2 | 8 | 5 | 1 | 16 | 0 |
| detay | metinde açıkça yazan bir bilgi | 2 | 4 | 4 | 3 | 13 | 1 |
| functie | bir paragrafın, cümlenin ya da örneğin metindeki işlevi | 3 | 2 | 5 | 3 | 13 | 0 |
| standpunt | yazarın ya da metindeki birinin görüşü, ne ölçüde katıldığı | 5 | 1 | 2 | 4 | 12 | 0 |
| betekenis | bir ifadenin ya da cümlenin bağlamdaki anlamı ("bununla ne kastediliyor?") | 5 | 3 | 0 | 2 | 10 | 0 |
| samenvatting | metnin ya da bir bölümün ana fikri, en iyi özeti | 2 | 3 | 2 | 3 | 10 | 0 |
| doel | yazarın amacı (çoğunlukla bütün metin için) | 3 | 3 | 0 | 4 | 10 | 2 |
| relatie | iki bölüm arasındaki ilişki (karşıtlık, neden-sonuç, örnek) | 3 | 1 | 1 | 2 | 7 | 0 |
| vindplaats | bilgi hangi bölümde ya da ara başlıkta | 1 | 2 | 3 | 1 | 7 | 4 |
| conclusie | metinden çıkarılabilecek sonuç | 2 | 1 | 2 | 1 | 6 | 0 |
| bron / publiek | metin nereden geliyor, kimin için yazılmış | 0 | 1 | 2 | 0 | 3 | 0 |
| **Toplam** | | 35 | 36 | 36 | 36 | 143 | 23 |

**Sayılan düzenler:**
- **Senaryolu sorular:** soru bir kişi ve durum anlatıyor ("Annie'nin görüşmesi yakında …"), aday metni
  onun durumuna uyguluyor. Toplam 44 soru: 2022'de 9, 2023'te 9, 2024'te 14, 2025'te 12.
  - Zoektekst'te 23 sorunun 20'si senaryolu. 1–5. metinlerde 120 sorunun 24'ü.
  - Yıldan yıla artıyor.
- **Zoektekst'in soruları** neredeyse yalnızca iki tür: uygulama (16) ve bilginin yeri (4). Zoektekst'te
  bütün metnin amacını soran soru iki kez var.
- **1–5. metinlerde türler dağınık:** her yıl 10–12 farklı tür. En sık yine uygulama (20), sonra neden (16),
  işlev (13), görüş ve ayrıntı (12'şer), anlam (10).
- **Son soru:** 24 metnin 10'unda son soru yazarın amacı. 2024'te hiç yok, 2025'te dört metinde var.
- **Şıklar:** 3 ya da 4 şık. Oran yıldan yıla çok değişiyor:

  | Yıl | 3 şıklı | 4 şıklı |
  |---|---|---|
  | 2022 | 17 | 18 |
  | 2023 | 27 | 9 |
  | 2024 | 35 | 1 |
  | 2025 | 26 | 10 |

  Dört şık belli bir türe bağlı değil. En çok uygulama (7), anlam (6) ve işlev (5) sorularında var.
- **Doğru şıkkın harfi:**

  | Yıl | A | B | C | D |
  |---|---|---|---|---|
  | 2022 | 9 | 13 | 8 | 5 |
  | 2023 | 7 | 13 | 16 | – |
  | 2024 | 7 | 19 | 10 | – |
  | 2025 | 8 | 16 | 9 | 3 |

  Belirgin bir düzen yok. 2024'te B ağır basıyor.
- **Soru dili:** yönetmelik soruları olabildiğince sık kullanılan kelimelerle yazmayı söylüyor. Kaynakları
  *A frequency dictionary of Dutch* (Core + General) ve CvTE'nin ek kelime listesi. Metinlerin kendi
  dilinde böyle bir sınır yok.

## 4. Kendi setlerimiz için taslak şablon

Kullanıcı onayından sonra kesinleşir (bkz. `docs/lezen-rubric.md` §7). Bir set için:

1. 6 metin, 100 dakika, 36 soru (ortak tablo bunu varsayıyor). Metin başına 5–8 soru; dağılım o yılın
   kitapçığındaki gibi.
2. Her metin kitapçıktaki karşılığının alanını, metin türünü, kaynak türünü ve yaklaşık uzunluğunu
   (± %15) korur. Satır numarası, ara başlık, numaralı paragraf ya da grafik gibi düzen öğeleri de
   korunur.
3. Metnin üstünde giriş satırı olur (kaynak + gerekirse zor kelime). Zoektekst'te "önce soruyu oku"
   satırı olur.
4. Sorular kitapçıktaki karşılıklarının türünü, sırasını, şık sayısını ve senaryo biçimini korur. Soru
   cümleleri sık kelimelerle yazılır.
5. Şıklar:
   - Yanlış şıklar, metni yanlış ya da eksik okuyan birine makul gelir.
   - Doğru şık metindeki cümleyi kelimesi kelimesine tekrarlamaz.
   - Doğru şıkkın harfi set içinde dengeli dağılır (bizim önerimiz; kitapçıklarda belirgin bir düzen yok).
6. Her sorunun cevabı metinde kanıtlanabilir. Kanıt paragrafı ya da satırı veride tutulur (açıklama için,
   bkz. rubrik §7).
