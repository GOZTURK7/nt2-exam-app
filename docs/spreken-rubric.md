# Spreken II (B2) — Değerlendirme Rubriği

Bu doküman uygulamanın konuşma kayıtlarını nasıl puanlayacağını tanımlar (FAZ 0c).

**Temel karar (kullanıcı, 2026-12-17):** Bütün setler tek bir ortak modelle puanlanır: **bizim
modelimiz**. Bu model CvTE'nin üç resmî *Openbaar examen Spreken II — Beoordelingsmodel*
belgesinden (2023, 2024, 2025) çıkarıldı.
- Puan yapısı ve ölçütler 2025'ten alındı. Üç yılda da aynılar; tek fark, 2023'te bazı görevlerde
  bazı ölçütlerin atlanması.
- `inhoud` şablonları üç yılın görev şemalarından toplandı (bkz. 4.1). Her şablon resmî bir göreve dayanıyor.
- Puan → yetkinlik puanı tablosu 2024 ve 2025 tablolarının ortalaması (bkz. 7).

Önceki sürümlerde puan tanımlarını önce ERK B2'den kendimiz türetmiştik, sonra yalnız 2025'i
kullanmıştık. Bu sürüm ikisinin de yerine geçer.

Uygulamanın verdiği puan **tahmindir, resmî puan değildir**; arayüzde böyle belirtilir.

---

## 1. Puan yapısı

| Deel | Görev | Hazırlık / konuşma | Ölçütler (en çok) | Görev | Toplam |
|------|-------|--------------------|-------------------|-------|--------|
| 1 | 4 kısa | 5 sn / 20 sn | inhoud 1 + woord- en zinsvorming 1 + woordkeus 1 | 3 | 12 |
| 2 | 8 orta | 15 sn / 30 sn | inhoud 3 + woord- en zinsvorming 3 + woordenschat 3 + uitspraak 3 + tempo 1 | 13 | 104 |
| 3 | 1 uzun | 2 dk / 2 dk | inhoud 3 + woord- en zinsvorming 3 + coherentie 3 + woordenschat 3 + uitspraak 3 + tempo 1 | 16 | 16 |
| | | | | | **132** |

Ölçüt toplamları 2025 modeliyle birebir aynı:
- inhoud 31, woordkeus 4, woordenschat 27, coherentie 3
- woord- en zinsvorming 31, uitspraak 27, tempo 9

Yönetmelik bir sınavda bazı ölçütlerin atlanmasına izin veriyor (kısa görev 2 veya 3, orta görev
9–13 puan). 2024 ve 2025'te hepsi kullanılmış (132). 2023'te üç görevde ölçüt atlanmış, toplam 126:
- #1'de `woord- en zinsvorming` yok
- #5'te `tempo` yok
- #9'da `uitspraak` ve `tempo` yok

Biz her görevde bütün ölçütleri kullanıyoruz.

Uygulamanın 7 setinin hepsi bu yapıya ve sürelere birebir uyuyor.

## 2. Ön koşul (*preconditie*)

- **1:** Cevap anlaşılır, Felemenkçe ve durumla *azıcık da olsa* ilgili.
- **0:** Cevap durumun ya da görevin tamamen dışında. Örnek: resimlerde ofiste çöp kutusu boşaltan
  biri varken adayın daktilo kursundan bahsetmesi. Aday hiç konuşmadıysa da 0.
- 0 ise diğer ölçütler puanlanmaz ve görev toplama 0 ile girer. Ön koşul puanı toplama hiç katılmaz.
- Resmî modelde puanlanmayan ölçüte "9" yazılır. Bizde bu "değerlendirilmedi" olarak gösterilir.

## 3. Deel 1 — kısa görev (her ölçüt 0/1)

- **`inhoud`:** 1 = istenen dil eyleminin açık bir örneği. Örnekler: "duidelijke beschrijving van de
  ruimte", "duidelijke instructie", "duidelijke beargumenteerde mening", "duidelijk voorstel".
  0 = açık değil.
- **`woord- en zinsvorming`:** 1 = hiç hata yok ya da tek bir küçük hata. 0 = birden fazla küçük hata.
  - Küçük hatalar yalnızca şunlar: artikel (*de/het*) ve ondan doğanlar ("een mooie huis",
    "een kind die"), çoğul, küçültme eki.
  - Diğer bütün hatalar küçük sayılmaz; tek biri bile 0 demektir. Bu bizim okumamız: resmî model
    bunu açıkça yazmıyor, ama 1 için "geen of een enkele kleine fout" şartı koyuyor.
- **`woordkeus`:** 1 = iyi ve/veya çeşitli kelime seçimi. 0 = yanlış ve/veya kısıtlı kelime seçimi.
  Örnekler: "een pot met dat spul" (doğrusu *een pot verf*); "één nummer kleiner" (doğrusu *één maat kleiner*).
  - Düzeltilmeden bırakılan tek bir açık yanlış kelime ya da kalıp 0 için yeter. Resmî modelde iki örnek de "nul punten" alıyor, aday ne demek istediğini anlatabilmiş olsa bile.
  - Bizim örneklerimiz: "in mijn mening" (*naar mijn mening*), "een besluit maken" (*een besluit nemen*).
  - Duraksamayla bölünmüş kelime ("achter … over leunen") yanlış kelime değildir (bkz. aşağıdaki kural).
  - (2026-12-20) Haiku, hatalı cümle testinde "In mijn mening"i hiç fark etmedi ve 1 verdi; talimata bu örnekler eklendi.

**Duraksama, yeniden başlama ve kendini düzeltme hata değildir (2026-12-20, bütün görevler).**
- Aday cümleyi yarıda kesip baştan söylüyorsa ya da bir kelimeyi düzeltiyorsa, vardığı son hâl değerlendirilir.
- Yarıda kesilip sonra tam söylenen başlangıç ne dilbilgisi hatası ne kelime hatası sayılır. `inhoud`'da da belirsiz nokta sayılmaz.
- Hata yalnızca aday onu düzeltmeden bırakırsa sayılır.
- Konuşmada doğal olan fiilsiz kısa ifadeler ("dus veel licht", "eerst de nek") de hata değildir.
- (2026-12-21) Kısa bir konu ifadesi + emir kipi de böyledir, noktalama olmasa da: "eerst de nek draai uw hoofd" = "eerst de nek: draai uw hoofd"; "dan de rug leun achterover" = "dan de rug: leun achterover". Özne eksik ya da sözcük sırası hatası sayılmaz. Neden: Haiku test 7'de ve test setinde (test 8) bu kalıbı kategori 2 saydı. **Yalnızca ikinci kısım emir kipiyse** (fiil başta, özne yok). "eerst/dan/daar/daarna" + özne + fiil yine sözcük sırası hatasıdır (kategori 2): "eerst we gingen" → "eerst gingen we", "daar we hebben" → "daar hebben we". Neden: kural ilk hâliyle (2026-12-21.1) test 9'da Haiku'ya "eerst we gingen"i kaçırttı.
- (2026-12-21) Cümle bir yer ifadesiyle başlıyor ve özne belirsizse *er* isteğe bağlıdır: "links is een koffiehoek", "in het midden staat een tafel", "achterin is een groot raam" doğrudur ("links is er een koffiehoek" de doğru). Neden: Haiku test 7'de bunu kategori 2 saydı (test 8'de saymadı; tutarsız).

Neden:
- Resmî modeller bu konuda bir şey söylemiyor.
- CvTE'nin B2 tanımı küçük kaymaların "vaak hersteld" olduğunu söylüyor. Yani kendini düzeltmek B2'de beklenen bir davranış.
- Akıcılık `uitspraak` ile ölçülüyor.
- Haiku, Examen 2025 #2'de doğru ve tam söylenmiş bir talimatın önündeki bocalamayı kategori 2 hatası saydı ve `woord- en zinsvorming`'e 0 verdi.

Kuralın katı kalan kısmı: aday hatayı düzeltmeden bırakırsa kısa görevde tek bir kategori 2 hatası yine 0 demektir.

**Birden çok parça ya da gerekçe isteyen kısa görevler** (ör. "geef twee redenen", "beschrijf de
situatie en uw voorstel"). Kural katı: talimatın istediği her şey açıkça varsa `inhoud` 1, biri
eksikse 0. Süre kullanımı kısa görevde puanı değiştirmez.

**Zorunlu olan yalnızca görev bilgisinde sayılan parçalardır; resim tarifi kontrol listesi değildir
(2026-12-20).** Resmî 2025 #1 sadece "Duidelijke beschrijving van de nieuwe personeelsruimte" diyor,
ayrıntı listesi yok. Bir tarif, dinleyici ana şeyleri ve yerlerini gözünde canlandırabiliyorsa
açıktır; 20 saniyede resimdeki her ayrıntı beklenmez. Neden yazıldı: Haiku, Examen 2025 #1'de resim
tarifindeki dört ayrıntıyı (kahve köşesi, masa, pano, pencere) tek tek "istenenler" listesine
çevirdi ve katı kuralla birleştirince pencereyi söylemeyen bir cevap da 0 alacaktı.

Neden katı:
- Resmî 2024 #1'de 1 puan için iki parça birden isteniyor: "Duidelijke uitleg waarom men geen
  examen kan doen, **en** een oplossing daarvoor".
- Resmî modeller süre kuralını her orta ve uzun görev şemasına açıkça yazıyor. Hiçbir kısa görev
  şemasında bu kural yok.

Bu kural önceki çıkarımın yerine geçer ("eksik ama süre dolarken hâlâ konuşuyordu → 1").

Ek notlar (resmî 2023 şemalarından):
- Seçim isteyen görevde aday seçimi gerekçeleriyle açık bırakabilir ("eventueel laat men de
  voorkeur beargumenteerd in het midden", 2023 #1). Bu da 1 alır.
- Birini ikna etme ya da ondan bir şey isteme görevlerinde kaba bir cevap 0 alır ("Als de uiting
  onbeleefd overkomt, scoort u 0 punten", 2023 #3). Bu not, görev bilgisinde (bkz. 8) `nb` olarak
  bu tür görevlere eklenir.

## 4. Deel 2 — orta görev

### 4.1 `inhoud` (0–3): görev tipine göre şablon

**Tip P — resimlerle** (3 resim; anlatmak, betimlemek, ikna etmek, talimat vermek…)

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama cevap tamamen belirsiz. |
| 1 | Dil eylemi yapılmamış (ör. ikna etmek yerine betimleme), en fazla birkaç belirsizlik var. **ya da** tek resim kullanılmış. **ya da** en az iki resim var ama çok belirsizlik var. |
| 2 | En az iki resim, birkaç belirsizlik. **ya da** iki resim, açık, ama konuşma süresi yeterince kullanılmamış. |
| 3 | İki resim, açık, konuşma süresi tamamen kullanılmış. **ya da** üç resim, açık. |

**Tip A — sayılan birim + zorunlu eş** ("geef uw mening met (twee) argumenten", "overtuig … met
argumenten", "geef een oplossing en argumentatie", "beschrijf wat u last heeft en geef een oplossing")

Sayılan birim: gerekçe, öneri, sorun… Eş (`requires`): cevapta mutlaka olması gereken şey. Bir kez yeter, her birimin yanında ayrı ayrı gerekmez (resmî 2025 #6: "ten minste twee oplossingen en een argumentatie daarvoor"; test 9'a kadar istekte "her birimin yanında" yazıyordu, Haiku bu yüzden ikinci öneri için ayrı gerekçe aradı).
Örnekler:
- görüş/seçim/öneri → eşi gerekçe (2024 #10, 2025 #6)
- yaşanan rahatsızlık → eşi çözüm (2023 #5)

Eş yoksa cevap ne kadar açık olursa olsun en çok 1.

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama cevap tamamen belirsiz. |
| 1 | Dil eylemi yapılmamış (ör. görüş yerine soru sormak ya da açıklama yapmak). **ya da** birim var ama eşi yok (ör. görüş/öneri var ama gerekçe yok). **ya da** en az bir birim var ama çok belirsizlik var. |
| 2 | Bir birim, en fazla birkaç belirsizlik. **ya da** bir birim, açık, ama süre yeterince kullanılmamış. **ya da** en az iki birim, birkaç belirsizlik. |
| 3 | Bir birim, açık, süre tamamen kullanılmış. **ya da** en az iki birim, açık. |

Talimat "twee argumenten" dese de şablon budur. Resmî genel örnek tam da bu durumu anlatıyor:
"ten minste twee argumenten" istenmiş, tek açık gerekçe + süre dolana kadar konuşma = 3.

**Tip T — iki farklı eylem, ikisi de zorunlu** (resmî 2024 #6: "geef een reden **en** doe een nieuw voorstel")

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama cevap tamamen belirsiz. |
| 1 | İki eylemden hiçbiri yapılmamış (ör. sadece betimleme). **ya da** sadece biri yapılmış, cevap açık olsa bile. **ya da** ikisi de var ama çok belirsizlik var. |
| 2 | İkisi de var, birkaç belirsizlik. |
| 3 | İkisi de var, açık. |

Süre kuralı uygulanmaz: eksik eylem, süre dolana kadar konuşulsa da 1 demektir.

**Tip L — sayılı şeyleri sıralamak** (resmî 2023 #11: "noem twee dingen die de secretaresse kan doen")

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama cevap tamamen belirsiz. |
| 1 | Dil eylemi yapılmamış (ör. bir şey saymak yerine görüş bildirmek). **ya da** istenenden az şey sayılmış. **ya da** hepsi var ama çok belirsizlik var. |
| 2 | Hepsi var, birkaç belirsizlik. **ya da** hepsi var, açık, ama süre yeterince kullanılmamış. |
| 3 | Hepsi var, açık, süre tamamen kullanılmış. |

**Hangi şablon?** Görev bilgisi yazılırken talimata bakılır:

| Talimat ne istiyor | Şablon |
|--------------------|--------|
| Resimlerle anlatmak, betimlemek, talimat vermek, ikna etmek | P |
| Gerekçeli görüş, seçim, öneri ya da çözüm; ikna etmek (sayı verilmiş olsun olmasın) | A |
| Gerekçeli görüş, ama sayı yok ve tek gerekçe yeter diye düşünülmüş (her yıl #12) | M |
| İki ayrı eylem ("leg uit waarom … **en** doe een voorstel") | T |
| Gerekçe değil, somut şeyler saymak ("noem twee dingen/tips/manieren") | L |
| İki resim, önce/sonra: "ne değişti?" | A (birim = değişiklik, 2; resim sayılmaz) |
| Tablodan "en dikkat çeken gelişmeler/rakamlar" (sayı yok, çoğul) | A (birim = gelişme, 2) |

A ile L arasındaki fark: A'da sayılan şey bir görüşü destekler (gerekçe, çözüm + gerekçe). L'de
sayılan şeylerin kendisi istenen bilgidir. Emin olunamazsa A seçilir (resmî modellerde daha sık).

**Tip M — tek gerekçe yeter** (üç yılda da #12; "NB: één argument/reden is voldoende")

| Puan | Ne zaman |
|------|----------|
| 0 | Göreve değiniyor ama cevap tamamen belirsiz. |
| 1 | Dil eylemi yapılmamış. **ya da** sadece görüş var, gerekçe yok (cevap açık olsa bile). |
| 2 | Gerekçeli görüş, birkaç belirsizlik. |
| 3 | Gerekçeli görüş, açık. |

**Süre kuralı (resmî örnek):**
- Aday tek gerekçe (ya da iki resim) verip süre dolarken hâlâ konuşuyorsa ve cevap açıksa: 3.
- Aynı cevabı verip süre bitmeden erken susmuşsa: 2 (ikinci gerekçeye vakti vardı).
- İki açık gerekçeyi kısa sürede verip erken bitiren de 3 alır.

**Görev notları (NB):** Bazı görevlere özel not eklenir. Örnek: "eylemlerin sırasını açıkça belirt;
resimlerin sırasına uymak zorunda değil".

### 4.2 `woord- en zinsvorming` (0–3)

| Puan | En az 3 cümle (>2) | En çok 2 cümle (≤2) |
|------|--------------------|---------------------|
| 0 | Çok fazla hata; cevabı takip etmek çok zor. | (aynı) |
| 1 | Çok kategori 1 hatası **ya da** birden çok kategori 2 hatası | Çok kategori 1 hatası **ya da** bir ya da daha çok kategori 2 hatası |
| 2 | Birkaç kategori 1 hatası **ya da** tek kategori 2 hatası | Birkaç kategori 1 hatası |
| 3 | En fazla bir kategori 1 hatası | (aynı) |

- **Kategori 1:** artikel (*de/het*) ve ondan doğanlar, çoğul, küçültme eki.
- **Kategori 2:** diğer bütün hatalar. Örnekler:
  - sözcük sırası (inversiyon yapılmaması)
  - yanlış fiil zamanı ya da çekimi
  - yanlış *voltooid deelwoord*
  - karşılaştırma ve üstünlük biçimleri
  - zamir olarak *het*'in atlanması ("…gekocht maar ~~was~~ *het was* heel duur")

### 4.3 Diğer ölçütler

- **`woordenschat`** (kelime seçimi ve çeşitliliği):
  - 0 = neredeyse hiç kelime yok
  - 1 = az
  - 2 = makul
  - 3 = geniş
- **`uitspraak`:**
  - 0 = kötü
  - 1 = yetersizin biraz altında (*net niet voldoende*)
  - 2 = makul
  - 3 = iyi
- **`tempo`:** 0 = çok yavaş, 1 = yeterli.

## 5. Deel 3 — uzun görev

**`inhoud` (0–3):** Görevin istediği 3 öğe üzerinden puanlanır. Üç yılda da ilk öğe araştırma
sonuçlarını betimlemek:
- 2023: sonuçlar · trenin tanıtımı için öneriler · en iyi fikir için gerekçeler
- 2024: sonuçlar · her gürültü tipine bir örnek · gürültüyü azaltmanın iki yolu
- 2025: sonuçlar · iki sorun · her sorun için bir çözüm

Bir öğe birden çok şey istiyorsa (ör. "iki yol"), öğe ancak hepsi varsa sayılır. Bu bizim kuralımız
("istenen ne ise o aranır"); resmî şemalar bunu ayrıca yazmıyor.

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama tamamen belirsiz. **ya da** tek öğe var ve çok belirsizlik var. |
| 1 | Tek öğe, en fazla birkaç belirsizlik. **ya da** en az iki öğe ama çok belirsizlik. |
| 2 | En az iki öğe, birkaç belirsizlik (üç öğe de olsa). **ya da** iki öğe, açık, süre yeterince kullanılmamış. |
| 3 | İki öğe, açık, süre tamamen kullanılmış. **ya da** üç öğe, açık. |

**`woord- en zinsvorming` (0–3)** — cümle sayısı ayrımı yok:
- 0 = çok fazla hata, takip etmek çok zor
- 1 = çok kategori 1 **ya da** birden çok kategori 2
- 2 = birkaç kategori 1 **ya da** tek kategori 2
- 3 = en fazla bir kategori 1

**`coherentie` (0–3):**
- 0 = Hiç yapı yok; görevin öğeleri (ör. sonuçlar, sorunlar, çözümler) birbirinden ayrılmıyor.
- 1 = Yapı zor seçiliyor. Yapı kuran ifadeler neredeyse hiç kullanılmamış
  (*ten eerste, in tegenstelling tot, naar mijn mening, ik vind*).
- 2 = Makul bir yapı var; bu ifadeler ara sıra kullanılmış.
- 3 = Mantıklı bir yapı var; bu ifadeler düzenli kullanılmış.

**`woordenschat`, `uitspraak`, `tempo`:** Deel 2 ile aynı.

## 6. Genel kurallar (bütün görevler)

- Aday bir resmi farklı yorumlasa da görevi doğru yaptıysa, kendi yorumuna göre aynı şablonla puanlanır.
- Gerekçelerin geçerliliği değerlendirilmez; bize tuhaf gelen bir gerekçe konuşan için geçerli olabilir.
- Görev şemasında yazmayan ama duruma uygun bir cevap da, açıksa, tam `inhoud` alabilir.
- Sadece ekrandaki metni sesli okuyan aday `inhoud` ve `woord- en zinsvorming`'den en çok 1 alır.
- İstenen dil eylemi yapılmadıysa `inhoud` en çok 1 olur.
- Telefon görevlerinde adayın kendini tanıtması beklenmez.

## 7. Toplam puan ve tahmini yetkinlik puanı

- Bütün ölçütlerin toplamı alınır (en çok 132; ön koşul hariç).
- Toplam, ortak tabloyla (aşağıda) yetkinlik puanına (*vaardigheidsscore*) çevrilir. 500 ve üstü
  B2 için yeterli demek.
- Gerçekte geçme sınırı her sınavda biraz farklı, çünkü görevlerin zorluğu değişiyor:

  | Sınav | En çok | Geçme sınırı | Oran |
  |-------|--------|--------------|------|
  | 2023 | 126 | 67 | %53 |
  | 2024 | 132 | 75 | %57 |
  | 2025 | 132 | 73 | %55 |

  Bu yüzden sonuç "tahmini" diye gösterilir.
- `uitspraak` ölçülemiyorsa (bkz. 9) set en çok 105 puan üzerinden gösterilir ve yetkinlik puanı
  gösterilmez. Tablo 132 puan için yapıldığından eksik toplamla kullanılamaz.

**Ortak tablo:** 2024 ve 2025 tablolarının ortalaması, tam sayıya yuvarlanmış. İkisi de 132 puan
üzerinden. 2023 tablosu 126 puan üzerinden olduğu için ortalamaya girmedi.

Bu tabloda geçme sınırı **74/132** (74 → 501; 73 → 499). Bu, 2025'in 73'ü ile 2024'ün 75'i
arasında. Kod da aynı tabloyu kullanır: `vaardigheidsscoreTable` (`src/data/b2-spreken-scoring.ts`).

**Puan → yetkinlik puanı (ortak).** Satır onlar basamağı, sütun birler basamağı.
Örnek: 74 puan → satır 70, sütun +4 → 501.

| | +0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 268 | 298 | 317 | 328 | 338 | 346 | 352 | 358 | 363 | 368 |
| 10 | 372 | 376 | 379 | 383 | 387 | 389 | 392 | 395 | 398 | 401 |
| 20 | 403 | 406 | 408 | 411 | 413 | 415 | 418 | 420 | 422 | 424 |
| 30 | 426 | 428 | 430 | 432 | 433 | 435 | 437 | 439 | 441 | 443 |
| 40 | 445 | 446 | 448 | 450 | 452 | 454 | 455 | 457 | 458 | 460 |
| 50 | 461 | 463 | 465 | 467 | 468 | 470 | 472 | 473 | 475 | 476 |
| 60 | 478 | 480 | 481 | 483 | 485 | 486 | 488 | 490 | 491 | 493 |
| 70 | 494 | 496 | 497 | 499 | **501** | 503 | 504 | 506 | 507 | 509 |
| 80 | 511 | 512 | 514 | 515 | 517 | 519 | 520 | 522 | 523 | 525 |
| 90 | 527 | 528 | 530 | 532 | 534 | 536 | 538 | 539 | 541 | 543 |
| 100 | 545 | 547 | 549 | 550 | 553 | 555 | 557 | 559 | 561 | 563 |
| 110 | 565 | 568 | 571 | 573 | 576 | 579 | 581 | 584 | 588 | 591 |
| 120 | 594 | 598 | 602 | 607 | 612 | 617 | 623 | 630 | 638 | 649 |
| 130 | 663 | 683 | 716 | | | | | | | |

## 8. Görev başına bilgi (açık iş)

Şablon herkes için aynı. Ama her görev için şunlar yine de yazılmalı:

- **Deel 1:** `inhoud` için istenen dil eylemi ve talimat birden çok şey istiyorsa onlar (parçalar
  ya da gerekçe sayısı). Örnek: "duidelijke instructie hoe de twee oefeningen moeten worden
  uitgevoerd · nekoefening, rugoefening".
- **Deel 2:** şablon (P / A / M / T / L, bkz. 4.1), dil eylemi, neyin sayılacağı, A'da zorunlu eş,
  T'de iki eylem, gerekirse görev notu (NB). Örnek: "Tip P · overtuigen om deel te nemen · plaatjes".
- **Deel 3:** üç öğe.

**Neden resmî şemaları kopyalamıyoruz:** Uygulamadaki Examen 2025 görevleri orijinalin yeniden
yazılmış hâli ve bazılarında dil eylemi farklı:
- #5: bizde "uitleggen", orijinalde "overtuigen"
- #8: bizde "iki seçenekten tercih", orijinalde "elke maand naar een museum (overtuigen)"
- #13: bizde "oorzaken en gevolgen", orijinalde "twee problemen + oplossingen"

Bu yüzden görev bilgisi her zaman **bizim talimat metnimize** göre yazılır. Talimat ne istiyorsa
tam puan için o aranır (kullanıcı kararı); eksik kalınca puanın ne kadar düşeceğini şablon belirler:
- **Deel 1:** eksik parça ya da gerekçe → 0 (bkz. 3).
- **Deel 2, A ve P:** "twee argumenten" istenip tek gerekçe verilmişse 2. Aday süre dolarken hâlâ
  konuşuyorduysa 3 (resmî süre kuralı).
- **Deel 2, T ve L:** eksik eylem ya da eksik madde → 1. Süre kuralı uygulanmaz.
- **Deel 2, sayı yok, gerekçeli görüş:** M (tek gerekçe yeter).

Resmî şemalar yalnızca örnek olarak kullanılır. Taslakları Claude yazar, kullanıcı bir kez okuyup
onaylar (repliklerdeki taslak/onay akışı gibi).

## 9. Teknik notlar (değerlendirme hattı için)

**Değerlendiriciye görev başına giden bilgi:**
- talimat, karşı tarafın repliği, resim tarifleri, tablo
- görev bilgisi (bkz. 8)
- transkript
- konuşma süresi ve kaydın süre dolunca mı yoksa "Durdur" ile mi bittiği

**Kaydın nasıl bittiği gerekli,** çünkü `inhoud`'da "süre tamamen kullanıldı mı" sorusu puanı
değiştiriyor (bkz. 4.1). Kayıtta `durationMs` var; `speakSeconds` ile karşılaştırılır.

**Cümle sayısı** (>2 / ≤2) transkriptten sayılır. Orta görevde hangi `woord- en zinsvorming`
sütununun kullanılacağını bu belirler.

**Transkript birebir olmalı.** Konuşma tanıma modelleri hataları sessizce düzeltebilir:
artikeli düzeltebilir, "eh"leri ve tekrarları silebilir. Bu, hata sayısını ve `tempo`'yu yanlış
gösterir.

**Yanlış duyulan kelime adayın hatası değildir (2026-12-19).** İlk testte "Het ziet er heel goed
uit" Azure'da "Het Dieter heel goed" diye çıktı; üç model de bunu dil hatası saydı (Deel 1 0/3).
Kural:
- Yerinde anlamsız duran bir kelime, isim ya da parça, yerine sesçe benzeyen bilinen bir kalıp
  oturuyorsa tanıma hatasıdır. Hata listesine girmez; `woord- en zinsvorming`, `woordkeus` ve
  `woordenschat`'ı düşürmez.
- `inhoud` için bağlamdan anlaşılan anlam alınır. Anlam yine belirsiz kalıyorsa o nokta belirsiz sayılır.
- Tanınabilen kelimelerdeki gerçek hatalar (artikel, kelime sırası, fiil biçimi, kelime seçimi) yine sayılır.
- Değerlendiriciye Azure'un en az emin olduğu kelimeler (kelime doğruluğu < 40) ayrıca bildirilir:
  ilk şüpheliler bunlardır, ama listedeki bir kelime gerçekten söylenmiş olabilir.
- Azure'a görev başına kelime listesi verilir (görevin kendi kelimeleri + sık kalıplar), böylece
  aksanlı söyleyişte doğru kelimeyi duyma olasılığı artar. Liste dilbilgisini düzeltmez; bunu birebir
  yazıya dökme testi doğrulayacak.
- Kullanıcı yazıya dökmeyi "Bu metin söylediğim değil" diye işaretleyebilir. İşaretli kayıt puanlanmaz.
- (2026-12-20) Talimata iki örnek daha eklendi, çünkü Haiku kuralı tek örnekle uygulamadı:
  "Oh ho je arm" (yerine "omhoog je armen" oturuyor) ve İngilizceye benzeyen "road rasters"
  (görevdeki "roosters"). İkisini de dil hatası saymıştı.

**Değerlendirici Azure'un noktalamasını görmez (2026-12-20).**
- Azure duraklamada cümleyi bitiriyor. Örnek: "…prikbord met de roosters en Er is ook. Een groot raam, dus veel licht."
- Haiku, "noktalamaya değil dilbilgisine bak" talimatına rağmen iki yarımı bozuk cümle saydı. Model cevabını okuyan kullanıcı bu yüzden `woord- en zinsvorming`'den 0 aldı.
- Artık sunucu, değerlendiriciye giden metni Azure'un kelimelerinden kuruyor: noktalama ve büyük harf yok, sayılar yazıyla ("vier stoelen"). 0,6 saniyeden uzun duraklama "…" ile işaretleniyor.
- Talimat şunu söylüyor: duraklama cümle sonu değildir. Cümleler dilbilgisinden bulunur.
- Kullanıcıya gösterilen metin değişmedi; o Azure'un noktalamalı hâli.

**Hangi ölçüt nereden ölçülür:**
- `tempo`: kelime zaman damgalarından (dakikadaki kelime, uzun duraksamalar).
- `uitspraak`: transkriptten ölçülemez. Sesi doğrudan dinleyen bir model ya da telaffuz servisi
  gerekir; o zamana kadar "değerlendirilmedi" gösterilir.

**Kalibrasyon:**
- Aynı kayıt iki kez puanlanır; puanlar tutmalı.
- Bilinçli hata konulmuş örnek cevaplarla test edilir: kategori 2 hatası, sadece okuma, eksik resim,
  erken susma.

---

## 10. Kalibrasyon günlüğü ve devam planı

**Durum: park edildi (2026-12-20, kullanıcı kararı).**
- Kullanıcının değerlendirmesi: "Bu değerlendirme sistemi bu kalibrasyonla şimdilik iş görür."
- Önce uygulamanın geri kalanı yapılacak. Kalibrasyona 3–6 ay sonra bu bölümden devam edilebilir.
- O sırada geçerli olan:
  - model: Haiku 5.5 (Opus ve Sonnet yalnızca `EVAL_PREMIUM_HOLDERS`'a açık; değişken kurulmadı)
  - talimat: `RUBRIC_VERSION` **2026-12-20.3**

Devam ederken önce bu bölümü, sonra CLAUDE.md'deki 2026-12-19/20 kararlarını oku. Talimatı değiştirince
`RUBRIC_VERSION`'ı yükselt (`api/_lib/rubricVersion.ts`) ve bu dokümanı da güncelle (talimat bu dokümanın
İngilizcesi). Bütün testler Examen 2025'in görevleriyle, kullanıcının iPhone'unda, Vercel preview'da yapıldı.

### 10.1 Test günlüğü

| # | Tarih · talimat | Test | Sonuç | Olması gereken | Neden / ne yapıldı |
|---|---|---|---|---|---|
| 1 | 12-19 · (sürümsüz) | #1 (Deel 1) ve #13 (Deel 3), üç modelle | Deel 1 üçü 0/3; Deel 3 Opus 10, Sonnet 11, Haiku 10 /16 | — | Toplamlar aynı. Sonnet ve Haiku gerekçeleri Felemenkçe yazdı → dil şemaya ve isteğe yazıldı. Bu veriyle Haiku varsayılan oldu |
| 2 | 12-20 · 2026-12-19.2 | Kullanıcının eşi #1, oğlu #2 (Haiku) | 0/3, 0/3 | 0/3, 0–1/3 | Cevaplar gerçekten zayıf. Ama iki kusur: resim tarifi kontrol listesine dönmüş (§3), yanlış duyma kuralı uygulanmamış ("Oh ho je arm", "road rasters") → 2026-12-20.1 |
| 3 | 12-20 · 2026-12-20.1 | Kullanıcı #1 model cevabını okudu; #2 bocalayıp doğru söyledi | 2/3, 1/3 | 3/3, 3/3 | Azure duraklamada nokta koydu ("en Er is ook. Een groot raam") → wz 0. Bocalama kategori 2 sayıldı → noktalamasız metin + yeniden başlama kuralı (§3, §9) → 2026-12-20.2 |
| 4 | 12-20 · 2026-12-20.2 | Aynı iki görev, yeni kayıtlar | 3/3 ✓, 2/3 | 3/3, 3/3 | #2'de "achter … over leunen" (duraksamayla bölünmüş kelime) woordkeus hatası sayıldı; kural wz'de uygulandı, woordkeus'ta uygulanmadı |
| 5 | 12-20 · 2026-12-20.2 | Bilerek hatalı A, B, C (aşağıda) | A 2/3 ✓, B 2/3 ✓, C 3/3 ✗ | 2/3, 2/3, 2/3 | C'de "In mijn mening" hiç fark edilmedi; geri bildirim Felemenkçe yazıldı → toplu düzeltme, 2026-12-20.3 |
| 6 | 12-20 · 2026-12-20.3 | Kullanıcı Examen 2025'i set olarak yaptı (12/13 görev, #11 kaydı yok), Haiku | 80/132 → ≈ 511 (eksik görev 0) | Kullanıcının gerçek sınav sonucu 529 | Tek veri noktası, makul. Ama 80'in 32'si geçici eşiklerden: `uitspraak` 24/24, `tempo` 8/8. Claude ölçütlerinde oran %55 (48/87); bu oranla ≈ 66/132 → ≈ 488. Eşik ayarı §10.4 madde 4 |
| 7 | 12-21 · 2026-12-20.3 | Kullanıcı Examen 2025'i **canlıda** set olarak yaptı, eksiksiz yazılmış metinleri okuyarak (§10.2 "Okuma seti"); 12/13 görev, #6 kaydı yok, Haiku | 106/132 → ≈ 557 (eksik görev 0). Deel 1 8/12 (#1 2, #2 1, #3 2, #4 3), Deel 2 83/104 (7/8 görev: 13, 12, 12, 11, 12, 11, 12), Deel 3 15/16. inhoud 28/28, wz 23/28 (Deel 1'de 1/4), woordkeus 3/4, woordenschat 17/24, coherentie 3/3 | Deel 1'de 3/3'e yakın. Deel 2'de woordenschat 2/3 kabul edilebilir: metinler bilerek sade (§4.3: 3 = geniş) | İçerik kuralları doğru çalışıyor (inhoud tam). Claude ölçütlerinde %85 (74/87; 6. testte %55). #6 da 12 alsaydı ≈ 118/132 → ≈ 588. #6'yı kullanıcı yanlışlıkla atladı. **Deel 1 incelemesi:** #1 transkript birebir doğru; Haiku "Links is een koffiehoek" ve "achterin is een groot raam"da *er* eksik dedi → yanlış: başta yer zarfı varken *er* isteğe bağlı (puanlayıcı hatası). #2'de Haiku "dan de rug leun achterover"u (konu + emir kipi) kategori 2 saydı; aynı kalıbı "eerst de nek"te kabul etti (puanlayıcı hatası, noktalamasız metinde ayırt edemiyor). Ayrıca Azure "houd"u "gaat" yazdı, güvenle (emin olunmayanlarda yok) → woordkeus 0. Kullanıcı kaydı dinledi: "houd" açık duyuluyor; "laag"ı kısa ("lag") söylemiş, Azure onu doğru yazmış. #3'te "wark/werk", "allen/alleen" düzeltmeleri doğru affedildi; "suggesties" → "cysten" (48) yanlış duyma sayıldı; ama sondaki "wat ze beter" → "wat is de beter" (güvenle) kategori 2 sayıldı. Kullanıcı kaydı dinledi: açıkça "wat ze beter kunnen doen" diyor → Azure yanlış duyması. Düzeltilmiş tahmin: Deel 1 11–12/12 → 109–110 → ≈ 563–565; #6 ile ≈ 600 |
| 8 | 12-21 · 2026-12-20.3 | Puanlama test seti (27 vaka, kayıtsız), preview, Haiku, 1× | 25/27 vaka, 74/76 ölçüt (≈ 0,03 $) | 27/27 | d1-okuma-2 ve d1-bocalama: konu + emir kipi kategori 2 sayıldı ("eerst de nek draai" bile, oysa talimatta örnek). d1-okuma-1 bu turda geçti; test 7'de *er* eksik demişti → Haiku aynı cevaba farklı puan verebiliyor; panele 3× seçeneği eklendi. Deel 2/3'teki süre ve şablon kuralları, A/B/C ve hata yakalama vakalarının hepsi uyumlu. → 2026-12-21.1 (iki örnek) |
| 9 | 12-21 · 2026-12-21.1 | Test seti, preview, Haiku, 1× | 25/27 vaka, 74/76 ölçüt (≈ 0,03 $) | 27/27 | Hedeflenen iki vaka (d1-okuma-2, d1-bocalama) ve d1-okuma-1 geçti. Yeni kaçaklar: **d2-fouten wz 2 (beklenen 1)**: "daar we hebben" yakalandı, "eerst we gingen" kaçtı; büyük olasılıkla yeni konu + emir kipi kuralı ("eerst de nek draai…") genellendi. Yukarı yönlü hata → kabul eşiğini geçmiyor (§10.4 madde 7). **d2-okuma-6 inhoud 2 (beklenen 3)**: istekte "Must come with each unit" yazıyordu, Haiku ikinci öneri için ayrı gerekçe aradı; resmî 2025 #6'da gerekçe bir kez yeter. → 2026-12-21.2 (kural yalnızca emir kipine daraltıldı + karşı örnekler; `requires` bir kez) |
| 10 | 12-21 · 2026-12-21.2 | Test seti, preview, Haiku, 1× | 27/27 vaka, 76/76 ölçüt (≈ 0,03 $) | 27/27 | Hepsi uyumlu; bilerek hatalı vakaların hepsi yakalandı (d2-fouten iki inversiyonu da). Kabul eşiği (§10.4 madde 7) geçildi. Tek tur: Haiku turdan tura değişebildiği için (test 7 ve 8) 27/27 her turda garanti değil; eşik en az 25/27. |

**Test setinde (test 8): C beklendiği gibi 2/3; bocalamalı #2 yalnızca konu + emir kipi yüzünden 2/3 (bocalama kuralı çalıştı).** Beklenen: C 2/3, bocalamalı #2 3/3, A ve B 2/3.

### 10.2 Test metinleri (tekrar kullanılabilir)

Akıcı okunur; duraksama olursa bocalama kuralına girer.

| | Görev | Metin | Beklenen |
|---|---|---|---|
| Model #1 | Examen 2025 #1 | Uygulamadaki model cevabı | 3/3 |
| Bocalama #2 | Examen 2025 #2 | Doğru talimat; başta yarım bırakılıp yeniden söylenen bir cümle ve "achter… over leunen" gibi bölünmüş bir kelime | 3/3 |
| A | Examen 2025 #1 | *Hé, de nieuwe personeelsruimte is echt fijn. Links staat een koffiehoek met een machine. In het midden er staat een grote tafel met vier stoelen. Rechts hangt een prikbord met de roosters. Gisteren ik heb daar geluncht.* | inhoud 1, wz 0 (iki sözcük sırası hatası), woordkeus 1 → 2/3 |
| B | Examen 2025 #2 | *Voor je nek moet je je hoofd langzaam naar links en naar rechts draaien. Dat is heel goed voor je nek. Je moet dat elke dag een paar keer doen.* | inhoud 0 (sırt egzersizi yok), wz 1, woordkeus 1 → 2/3 |
| C | Examen 2025 #1 | *Het ziet er heel goed uit! Links is een koffiehoek, in het midden staat een tafel met vier stoelen en rechts hangt een prikbord. In mijn mening is het een fijne ruimte.* | Azure "Het ziet er heel goed uit" ve "In mijn mening" yazmalı (ikisi de 12-20'de ✓). inhoud 1, wz 1, woordkeus 0 → 2/3 |

**Okuma seti — Examen 2025 (2026-12-21).** Her görevin istediği her şeyi içeren, süreye sığan sade
metinler (Deel 1 ~30, Deel 2 ~47, Deel 3 ~180 kelime). Doğru okunduğunda beklenen: `inhoud` hep tam,
Deel 1 3/3, Deel 2 `woordenschat` 2/3 (sade kelimeler), toplam 500'ün belirgin üstü. Sonuç: §10.1 test 7.

1. *Hoi, de nieuwe personeelsruimte is mooi. Links is een koffiehoek, in het midden staat een tafel met vier stoelen, rechts hangt een prikbord met roosters en achterin is een groot raam.*
2. *Eerst de nek: draai uw hoofd langzaam naar links en rechts, en houd uw schouders laag. Dan de rug: leun achterover in uw stoel en houd uw armen gestrekt boven uw hoofd.*
3. *Ik vind dat we het werk ook uitgebreid moeten verbeteren. Ten eerste leren leerlingen meer van suggesties dan van alleen een cijfer. Ten tweede weten ze dan wat ze beter kunnen doen.*
4. *De glasbak staat nu vlak voor onze ingang en er ligt altijd rommel omheen. Ik stel voor om hem naar het parkeerterrein te verplaatsen, vijftig meter verderop, achter een groen scherm.*
5. *Ik leg uit hoe het mentorprogramma werkt. Eerst heb je een introductiegesprek met je mentor, zodat jullie elkaar leren kennen. Daarna hebben jullie elke week overleg en helpt de mentor je bij je taken. Na drie maanden volgt een evaluatiegesprek en tekenen jullie samen het evaluatieformulier.*
6. *Ik vind optie B het beste, want die is goedkoper dan optie A. Mijn eerste aanbeveling is dus een chatbot voor eenvoudige vragen. Mijn tweede aanbeveling is om medewerkers extra te trainen voor de complexe vragen. Zo wordt de wachttijd van achttien minuten korter en worden klanten weer tevredener.*
7. *Ik had een pakket besteld, maar ik was niet thuis. De bezorger belde aan, maar niemand deed open. Daarom bracht hij het pakket naar de buren en de buurvrouw tekende ervoor. Toen ik thuiskwam, heb ik het bij haar opgehaald. Ik was er heel blij mee.*
8. *Ik heb liever reis A, naar Berlijn. Ten eerste is die veel goedkoper: 280 euro in plaats van 420. Ten tweede gaan we met de trein, en dat is beter voor het milieu dan vliegen. Bovendien lijkt een bedrijfsbezoek me nuttig voor onze opleiding.*
9. *Ik leg uit wat u moet doen bij brand. Als de brandmelder afgaat, hoort u een signaal en knippert er een rode lamp. Dan loopt u rustig via de gemarkeerde vluchtroute naar de nooduitgang. Buiten gaat u naar het verzamelpunt, en daar tel ik of iedereen er is.*
10. *We zijn naar Rotterdam geweest. Eerst gingen we naar de Erasmusbrug en daar hebben we een selfie gemaakt. Daarna kregen we een rondleiding in de Markthal, en de gids vertelde over de architectuur. Tot slot hebben we op een terras aan de Maas geluncht, lekker in de zon.*
11. *Ik vind het een goed plan. Ten eerste wordt de straat veiliger, vooral voor kinderen die naar school fietsen. Ten tweede wordt de lucht schoner en is er minder lawaai. Natuurlijk moeten bewoners met een auto ergens anders kunnen parkeren, maar al met al zie ik vooral voordelen.*
12. *Ik vind meer vrije tijd belangrijker dan meer geld. Ten eerste heb je dan tijd voor familie en vrienden, en dat maakt het leven leuker. Ten tweede is het beter voor je gezondheid, want je hebt minder stress. Natuurlijk is geld ook nodig, maar meer geld maakt je niet altijd gelukkiger.*
13. *Ik presenteer de resultaten van een onderzoek naar de vrije tijd van kinderen van acht tot twaalf jaar in Nederland. De grafiek vergelijkt 2014 met 2024 en laat vier activiteiten zien: sociale media, tv kijken, sporten en muziek luisteren. Twee veranderingen vallen op. Ten eerste is het gebruik van sociale media enorm gestegen, van 5 procent in 2014 naar 40 procent in 2024. Dat is acht keer zoveel. Ten tweede is sporten gehalveerd, van 40 naar 20 procent. Tv kijken is iets gestegen, van 25 naar 30 procent, en muziek luisteren is gedaald van 25 naar 10 procent. Wat zijn de oorzaken? De belangrijkste oorzaak is volgens mij dat bijna alle kinderen nu een eigen smartphone hebben. Apps en filmpjes zijn heel aantrekkelijk en gratis. Daarnaast is sporten bij een club vaak duur en kost het ouders veel tijd. Dit heeft ook gevolgen. Kinderen bewegen minder, en dat is slecht voor hun gezondheid. Bovendien kan veel tijd online leiden tot een slechtere nachtrust en minder concentratie op school. Daarom denk ik dat scholen en ouders sporten meer moeten stimuleren. Dank u wel voor uw aandacht.*

### 10.3 Bulgular

**Azure (yazıya dökme):**
- Kelime listesi adayın hatasını düzeltmedi: "In mijn mening" kaldı, "naar mijn mening" olmadı. "Het ziet er heel goed uit" kelime listesiyle doğru tanındı (ilk testte "Het Dieter heel goed" idi).
- Duraklamada cümle bitiriyor. Bu hem hata uyduruyor ("en Er is ook. Een groot raam") hem hatayı gizliyor ("roosters gisteren. Ik heb daar geluncht" ekranda doğru görünüyor). Çözüm: Claude noktalamasız metin alıyor (§9). Ekrandaki metin noktalamalı; kullanıcı bunu bilmeli.
- Görülen yanlış duymalar: "Dieter" (ziet er), "Oh ho" (omhoog), "road rasters" (roosters), "aan" (een), "trekken"/"strikken" (strekken), "achter een over" (achter… over; dolgu sesi "een" olmuş olabilir), başta hiç söylenmemiş kelimeler ("van je hoofd nemen", "raad").
- "eh" gibi dolgu sesleri genelde siliniyor; sayılar ekranda rakam (Claude yazıyla görüyor).
- Telaffuz puanı düşük kelimeler (< 60) çoğu zaman doğru duyulmuş ama zor kelimeler; < 40 olanlar Claude'a "emin olunmayan" diye gidiyor.
- (2026-12-21, test 7) Azure bazı kelimeleri yanlış duyup yine de emin görünüyor (doğruluk ≥ 40): "houd" → "gaat", "wat ze" → "wat is de" (ikisi de kullanıcı kaydı dinleyerek doğruladı). Bunlar Claude'a emin olunmayan diye gitmiyor; kullanıcının "Bu metin söylediğim değil" işareti tek koruma.

**Haiku 5.5 (puanlama):**
- Kuralları tutarsız uyguluyor: aynı cevapta yeniden başlama kuralını iki ölçütte uygulayıp üçüncüde unuttu.
- Tek bir kelime hatasını kaçırabiliyor ("In mijn mening").
- Dili zaman zaman kaçırıyor: gerekçeler Türkçe, geri bildirim Felemenkçe.
- Resim tarifini madde listesine çevirmeye eğilimli. İstekte "yalnızca dil eylemi" yazınca düzeldi.
- Deel 1'de gereksiz yere süre kullanımından söz ediyor (puanı etkilemiyor).
- (2026-12-21, test 7) Doğru cümleyi hata sayabiliyor: "Links is een koffiehoek"te *er* istedi (başta yer zarfı varken *er* isteğe bağlı). Konu + emir kipini ("dan de rug leun achterover") sözcük sırası hatası saydı; aynı cevaptaki "eerst de nek"i kabul etti. Deel 1'in katı kuralıyla tek yanlış pozitif görevi 0'a düşürüyor ve öğrenciye yanlış kural öğretiyor.
- (2026-12-21, test 9) Talimata eklenen bir istisnayı benzer görünen kalıplara genelliyor: "eerst de nek draai uw hoofd" örneğinden sonra "eerst we gingen" hatasını kaçırdı. İstisna kuralları neye uygulanmadığını gösteren karşı örnekle yazılır ve test setindeki bilerek hatalı vakalarla denenir. İsteğin ifadesini de harfiyen alıyor: "Must come with each unit" yazınca her öneri için ayrı gerekçe aradı.
- Toplam puanda sapma çoğunlukla 0 ya da 1 puan. Talimata somut örnek eklemek Haiku'ya yardım ediyor.
- Bir görev Haiku ile yaklaşık 0,001–0,002 $.

### 10.4 Devam planı (sırayla)

1. **2026-12-20.3'ü dene:** C ve bocalamalı #2'yi yeniden kaydet (beklenenler §10.1). Değerlendirme paneli yalnızca yeni kaydın altında açılıyor; eski kayıtlar sonuç/geçmiş ekranı gelene kadar yeniden puanlanamıyor.
2. **Model karşılaştırması:** Vercel'e `EVAL_PREMIUM_HOLDERS=gokhan` ekle → aynı kayıtları "Diğer modeller" ile Sonnet ve Opus'a puanlat. Haiku §10.3'teki hataları sürdürüp Sonnet yapmıyorsa varsayılanı Sonnet yapmayı düşün (bir set ~0,3 $, Haiku ~0,03 $). Kullanıcının ölçütü: "kalite pek farklı değilse fazla para verme."
3. **Deel 2 ve Deel 3:** neredeyse hiç denenmedi (yalnızca #13 bir kez). Her şablon için (P, A, M, T, L) bir iyi, bir eksik cevap; Deel 3'te iki öğe + erken susma.
4. **`uitspraak` ve `tempo` eşikleri** hâlâ geçici (`api/score.ts`: telaffuz 80/70/60 → 3/2/1, dakikada 60 kelime). Puanı bilinen kayıtlarla ayarlanmalı.
5. **Kelime listesi:** görevdeki model cevabının kelimelerini eklemek "strekken" gibi kelimeleri kurtarır ama adayın gerçek kelime hatasını gizleyebilir. Önce hatalı cümle testiyle denenmeli.
6. **Sabit test seti (2026-12-21, dal `admin-eval`):** `src/data/eval-test-set.ts`, 27 vaka: §10.2'deki metinler, okuma seti, test 7'nin Deel 1 bulguları ve Deel 2/3 süre/şablon kuralları için bilerek eksik ya da hatalı cevaplar. Diğer → Yönetici → "Puanlama test seti" ile preview'da ya da canlıda çalışır (yalnızca yönetici kodu; anahtar bilgisayarda değil). Her talimat değişikliğinde önce eski talimatla taban alınır, sonra yeni talimatla karşılaştırılır; "Kopyala" raporu sohbete yapıştırılır. Yeni bulunan her puanlama hatası sete vaka olarak eklenir. Varsayılan 1×; 3× yalnızca bir vakanın puanı turdan tura değişiyor gibiyse.
7. **Kabul edilebilirlik eşiği (kullanıcı kararı, 2026-12-21):** puanlayıcı test setinde en az %90 uyumlu (27'de 25) ve bilerek hatalı vakaların hepsi yakalanmış; set tahmini geçme çizgisi yakınında insan değerlendirmesinden en çok ±10 yetkinlik puanı sapar, yukarı sapma daha ciddidir. Eşik geçiliyorsa puanlayıcı ayarı bırakılır. Sonnet karşılaştırması yalnızca eşiğin altında. Asıl açık risk madde 4 (`uitspraak`/`tempo`): ölçmek için insanın puanladığı kayıt gerekir.

---

## Kaynaklar

- CvTE, *Openbaar examen Spreken Programma II — Beoordelingsmodel*, 2023, 2024 ve 2025. Bu rubriğin
  asıl kaynağı. Puan yapısı 2025'ten, şablonlar üç yıldan, puan tablosu 2024 + 2025'ten.
  - Repoda değil. Telif notu yalnızca kişisel çalışma için çoğaltmaya izin veriyor.
  - Yerel kopya: `content-pipeline/sources/` (git'e girmez).
  - Ürün aşamasında değerlendirici talimatları kendi cümlelerimizle yazılır.
- Regeling beoordelingsnormen Staatsexamen Nt2, Stcrt. 2022, 408 (Bijlage 2) —
  https://zoek.officielebekendmakingen.nl/stcrt-2022-408.pdf
- Wijziging (sınav süresi 25 → 30 dk), Stcrt. 2022, 34930 —
  https://zoek.officielebekendmakingen.nl/stcrt-2022-34930.pdf
- Cito, *cesuurindicatie Spreken en Schrijven Programma 2* (2004; B2 eşiğinin 500'e konması) —
  https://cito.nl/media/bc0lrttc/staatsexamen-nt2-het-gewenste-niveau-cesuurindicatie-spreken-en-schrijven-programma-2.pdf
