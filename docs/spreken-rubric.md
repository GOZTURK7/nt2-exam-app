# Spreken II (B2) — Değerlendirme Rubriği

Bu doküman uygulamanın konuşma kayıtlarını nasıl puanlayacağını tanımlar (FAZ 0c).

**Temel karar (kullanıcı, 2026-12-17):** Bütün setler, CvTE'nin yayımladığı
*Openbaar examen 2025 Spreken II — Beoordelingsmodel* ile aynı şablonla puanlanır.
Bu belge resmî; görev bazında puan tanımlarını ve puan → yetkinlik puanı tablosunu içeriyor.
Önceki sürümde bu tanımları ERK B2'den kendimiz türetmiştik; bu sürüm onların yerine geçer.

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
9–13 puan). 2025'te hepsi kullanılmış; biz de hepsini kullanıyoruz.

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

**Birden çok parça ya da gerekçe isteyen kısa görevler** (ör. "geef twee redenen", "beschrijf de
situatie en uw voorstel"). Kural (kullanıcı kararı: istenen ne ise o aranır):
- Hepsi açıkça var → `inhoud` 1.
- Eksik, ama aday süre dolduğunda hâlâ konuşuyordu → 1.
- Eksik ve aday erken sustu → 0.

Resmî modelde kısa görev şemaları sayı belirtmiyor. Bu kural, resmî modelin genel "süre kullanımı"
kuralından (bkz. 4.1) çıkarıldı.

Önceki "ikisinden düşük olanı say" kararı bununla kalktı: 2025 modelinde ikisi de ayrı ayrı sayılıyor
(kısa görev en çok 3).

## 4. Deel 2 — orta görev

### 4.1 `inhoud` (0–3): görev tipine göre şablon

**Tip P — resimlerle** (3 resim; anlatmak, betimlemek, ikna etmek, talimat vermek…)

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama cevap tamamen belirsiz. |
| 1 | Dil eylemi yapılmamış (ör. ikna etmek yerine betimleme), en fazla birkaç belirsizlik var. **ya da** tek resim kullanılmış. **ya da** en az iki resim var ama çok belirsizlik var. |
| 2 | En az iki resim, birkaç belirsizlik. **ya da** iki resim, açık, ama konuşma süresi yeterince kullanılmamış. |
| 3 | İki resim, açık, konuşma süresi tamamen kullanılmış. **ya da** üç resim, açık. |

**Tip A — gerekçeyle** ("geef uw mening met (twee) argumenten", "overtuig … met argumenten",
"geef een oplossing en argumentatie")

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama cevap tamamen belirsiz. |
| 1 | Dil eylemi yapılmamış (ör. görüş yerine soru sormak ya da açıklama yapmak). **ya da** görüş/öneri var ama gerekçe yok. **ya da** en az bir gerekçe var ama çok belirsizlik var. |
| 2 | Bir gerekçe, en fazla birkaç belirsizlik. **ya da** bir gerekçe, açık, ama süre yeterince kullanılmamış. **ya da** en az iki gerekçe, birkaç belirsizlik. |
| 3 | Bir gerekçe, açık, süre tamamen kullanılmış. **ya da** en az iki gerekçe, açık. |

**Tip M — tek gerekçe yeter** (2025 #12 gibi; "NB: één argument is voldoende")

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

**`inhoud` (0–3):** Görevin istediği 3 öğe üzerinden puanlanır. 2025'te öğeler şunlardı:
araştırma sonuçlarını betimlemek, iki sorun söylemek, her sorun için bir çözüm önermek.

| Puan | Ne zaman |
|------|----------|
| 0 | Duruma değiniyor ama tamamen belirsiz. **ya da** tek öğe var ve çok belirsizlik var. |
| 1 | Tek öğe, en fazla birkaç belirsizlik. **ya da** en az iki öğe ama çok belirsizlik. |
| 2 | En az iki öğe, birkaç belirsizlik. **ya da** iki öğe, açık, süre yeterince kullanılmamış. |
| 3 | İki öğe, açık, süre tamamen kullanılmış. **ya da** üç öğe, açık. |

**`woord- en zinsvorming` (0–3)** — cümle sayısı ayrımı yok:
- 0 = çok fazla hata, takip etmek çok zor
- 1 = çok kategori 1 **ya da** birden çok kategori 2
- 2 = birkaç kategori 1 **ya da** tek kategori 2
- 3 = en fazla bir kategori 1

**`coherentie` (0–3):**
- 0 = Hiç yapı yok; sonuçlar, sorunlar ve çözümler birbirinden ayrılmıyor.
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
- Toplam, 2025 tablosuyla yetkinlik puanına (*vaardigheidsscore*) çevrilir. 2025'te geçme sınırı
  73/132 idi: 73 → 501.
- Bu tablo bütün setlerde kullanılır. Gerçekte geçme sınırı her sınavda biraz farklı, çünkü
  görevlerin zorluğu değişiyor. Bu yüzden sonuç "tahmini" diye gösterilir.
- `uitspraak` ölçülemiyorsa (bkz. 8) set en çok 105 puan üzerinden gösterilir ve yetkinlik puanı
  gösterilmez. Tablo 132 puan için yapıldığından eksik toplamla kullanılamaz.

**Puan → yetkinlik puanı (2025).** Satır onlar basamağı, sütun birler basamağı.
Örnek: 73 puan → satır 70, sütun +3 → 501.

| | +0 | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 265 | 296 | 316 | 328 | 337 | 345 | 351 | 357 | 362 | 367 |
| 10 | 371 | 375 | 378 | 382 | 385 | 388 | 391 | 393 | 396 | 399 |
| 20 | 401 | 404 | 406 | 409 | 411 | 413 | 416 | 418 | 420 | 422 |
| 30 | 424 | 426 | 428 | 430 | 432 | 434 | 436 | 438 | 440 | 442 |
| 40 | 444 | 445 | 447 | 449 | 451 | 453 | 455 | 456 | 458 | 460 |
| 50 | 461 | 463 | 465 | 467 | 468 | 470 | 472 | 474 | 475 | 477 |
| 60 | 479 | 481 | 482 | 484 | 486 | 488 | 489 | 491 | 493 | 494 |
| 70 | 496 | 498 | 499 | **501** | 503 | 505 | 506 | 508 | 509 | 511 |
| 80 | 513 | 515 | 516 | 517 | 519 | 521 | 523 | 524 | 526 | 527 |
| 90 | 529 | 531 | 533 | 534 | 536 | 538 | 540 | 541 | 543 | 545 |
| 100 | 547 | 549 | 551 | 553 | 555 | 557 | 559 | 561 | 563 | 565 |
| 110 | 567 | 570 | 572 | 575 | 577 | 580 | 582 | 586 | 589 | 592 |
| 120 | 595 | 599 | 603 | 608 | 613 | 618 | 624 | 631 | 640 | 651 |
| 130 | 665 | 687 | 723 | | | | | | | |

## 8. Görev başına bilgi (açık iş)

Şablon herkes için aynı. Ama her görev için şunlar yine de yazılmalı:

- **Deel 1:** `inhoud` için istenen dil eylemi ve talimat birden çok şey istiyorsa onlar (parçalar
  ya da gerekçe sayısı). Örnek: "duidelijke instructie hoe de twee oefeningen moeten worden
  uitgevoerd · nekoefening, rugoefening".
- **Deel 2:** tip (P / A / M), dil eylemi, neyin sayılacağı ve gerekirse görev notu (NB).
  Örnek: "Tip P · overtuigen om deel te nemen · plaatjes".
- **Deel 3:** üç öğe.

**Neden resmî şemaları kopyalamıyoruz:** Uygulamadaki Examen 2025 görevleri orijinalin yeniden
yazılmış hâli ve bazılarında dil eylemi farklı:
- #5: bizde "uitleggen", orijinalde "overtuigen"
- #8: bizde "iki seçenekten tercih", orijinalde "elke maand naar een museum (overtuigen)"
- #13: bizde "oorzaken en gevolgen", orijinalde "twee problemen + oplossingen"

Bu yüzden görev bilgisi her zaman **bizim talimat metnimize** göre yazılır.
- Talimat bir sayı istiyorsa ("twee argumenten", "twee redenen") tam puan için o sayı aranır.
  Eksikse puan şablona göre düşer (kullanıcı kararı).
- Talimat sayı söylemiyorsa M tipi uygulanır (tek gerekçe yeter). Resmî 2025 şemaları
yalnızca örnek olarak kullanılır. Taslakları Claude yazar, kullanıcı bir kez okuyup onaylar
(repliklerdeki taslak/onay akışı gibi).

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

**Hangi ölçüt nereden ölçülür:**
- `tempo`: kelime zaman damgalarından (dakikadaki kelime, uzun duraksamalar).
- `uitspraak`: transkriptten ölçülemez. Sesi doğrudan dinleyen bir model ya da telaffuz servisi
  gerekir; o zamana kadar "değerlendirilmedi" gösterilir.

**Kalibrasyon:**
- Aynı kayıt iki kez puanlanır; puanlar tutmalı.
- Bilinçli hata konulmuş örnek cevaplarla test edilir: kategori 2 hatası, sadece okuma, eksik resim,
  erken susma.

---

## Kaynaklar

- CvTE, *Openbaar examen 2025 Spreken Programma II — Beoordelingsmodel*. Bu rubriğin asıl kaynağı.
  - Repoda değil. Telif notu yalnızca kişisel çalışma için çoğaltmaya izin veriyor.
  - Yerel kopya: `content-pipeline/sources/` (git'e girmez).
  - Ürün aşamasında değerlendirici talimatları kendi cümlelerimizle yazılır.
- Regeling beoordelingsnormen Staatsexamen Nt2, Stcrt. 2022, 408 (Bijlage 2) —
  https://zoek.officielebekendmakingen.nl/stcrt-2022-408.pdf
- Wijziging (sınav süresi 25 → 30 dk), Stcrt. 2022, 34930 —
  https://zoek.officielebekendmakingen.nl/stcrt-2022-34930.pdf
- Cito, *cesuurindicatie Spreken en Schrijven Programma 2* (2004; B2 eşiğinin 500'e konması) —
  https://cito.nl/media/bc0lrttc/staatsexamen-nt2-het-gewenste-niveau-cesuurindicatie-spreken-en-schrijven-programma-2.pdf
