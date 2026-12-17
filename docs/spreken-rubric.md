# Spreken II (B2) — Değerlendirme Rubriği

Bu doküman uygulamanın konuşma kayıtlarını nasıl puanlayacağını tanımlar (FAZ 0c).
İki kısımdan oluşur:

- **A. Resmî kurallar:** CvTE'nin yayımladığı metinden alınmıştır, değiştirilmez.
- **B. Uygulamanın yorumu:** Resmî metin her puanın (0/1/2/3) neye karşılık geldiğini yayımlamıyor
  (görev bazındaki *beoordelingsvoorschriften* yalnızca değerlendiricilere veriliyor). Bu boşluğu
  resmî kurallara ve ERK (CEFR) B2 tanımlarına dayanarak biz dolduruyoruz. Bu kısım kalibrasyonla değişebilir.

Uygulamanın verdiği puan **tahmindir, resmî puan değildir**; arayüzde böyle belirtilir.

---

## A. Resmî kurallar

Kaynak: *Regeling beoordelingsnormen Staatsexamen Nt2* (CvTE-21.01023), Staatscourant 2022 nr. 408,
Bijlage 2 — "Aanwijzingen voor de beoordeling Spreken". Sınav süresi değişikliği: Staatscourant 2022 nr. 34930.

### A1. Sınavın yapısı (Spreken II)

| Deel | Görev | Hazırlık | Konuşma | Görev başına en çok puan |
|------|-------|----------|---------|--------------------------|
| 1 | 4 kısa görev (*korte spreekopdracht*) | 5 sn | 20 sn | 2 |
| 2 | 8 orta görev (*middellange spreekopdracht*) | 15 sn | 30 sn | 9–13 (göreve göre değişir) |
| 3 | 1 uzun görev (*lange spreekopdracht*) | 2 dk | 2 dk | 16 |

Uygulamadaki 7 setin hepsi bu yapıya ve sürelere birebir uyuyor (kontrol edildi).
Sınav bilgisayarda yapılır, cevaplar kaydedilir; gerçek bir karşılıklı konuşma yoktur.

### A2. Ön koşul (*preconditie*): "Is de uiting te beoordelen?"

Her cevap önce bu soruyla süzülür:

- **Ja** — bağlama uygun, anlaşılır bir Felemenkçe tepki → puanlamaya geçilir.
- **Nee** — bağlamla ilgili anlaşılır bir Felemenkçe tepki değil → 0 puan.
- **Nee** — aday hiçbir şey söylemiyor → 0 puan.
- **Nee** — teknik sorun → 0 puan.

### A3. Görev türüne göre ölçütler

**Kısa görev (Deel 1)** — iki ölçüt, ikisi de 0/1:
- `inhoud` (0–1)
- `woord- en zinsvorming` **veya** `woordkeus` (0–1). Hangisinin kullanılacağını göreve özel kural belirler.

**Orta görev (Deel 2)** — her zaman `inhoud` ve `woord- en zinsvorming`; ek olarak `woordenschat`,
`uitspraak` ve `tempo` ölçütlerinden biri ya da birkaçı:
- `inhoud`, `woord- en zinsvorming`, `woordenschat`, `uitspraak`: 0–3
- `tempo`: 0–1
- Toplam en çok 9 ile 13 arasında (hangi ek ölçütlerin kullanıldığına bağlı).

**Uzun görev (Deel 3)** — altı ölçüt, toplam en çok 16:
- `inhoud`, `woord- en zinsvorming`, `coherentie`, `woordenschat`, `uitspraak`: 0–3
- `tempo`: 0–1

### A4. Özel kurallar

**Genel**
- Aday bir resmi farklı yorumlasa da görevi doğru yaptıysa (talimat vermek, betimlemek vb.)
  cevap, kendi yorumuna göre aynı ölçütlerle puanlanır.
- Gerekçe istenen görevlerde **gerekçenin geçerliliği değerlendirilmez.** Dinleyiciye saçma gelen
  bir gerekçe konuşan için geçerli olabilir. Cevap açıksa `inhoud` 3 alabilir.
- Telefon görevlerinde adayın kendini tanıtıp tanıtmadığına bakılmaz
  (göreve özel kural aksini söylemiyorsa).

**`inhoud`**
- Göreve özel kuralda yer almayan ama duruma uygun bir cevap da, açıksa, tam puan alabilir.
- Aday sadece ekrandaki metni sesli okuyorsa en çok 1 puan alır.
- İstenen dil eylemi (*taalhandeling*) yapılmadıysa en çok 1 puan alır. Örneğin talimat istenirken
  betimleme yapılırsa.
- Konuşma süresi: Asıl ölçüt süreyi doldurmak değildir. Ama aday ilk resimleri ayrıntılı anlatıp
  süreyi doldurduğu için son resme yetişemediyse ve cevap açıksa, yine tam puan alabilir.

**`woordkeus`**
- Doğru kelime yerine dolaylı anlatım veya yanlış kelime → 0. Örnekler:
  - "een pot met dat spul" (doğrusu *een pot verf*)
  - "één nummer kleiner" (doğrusu *één maat kleiner*)

**`woord- en zinsvorming`**
- **Kategori 1 (küçük hatalar):** artikel hataları ve bunlardan doğan hatalar, küçültme ekleri, çoğul biçimleri.
- **Kategori 2 (diğer hatalar):** fiil çekimi, sözcük sırası, zamir olarak *het*'in atlanması
  ("Ik heb een mooi boek gekocht maar ~~was~~ *het was* heel duur").
- Orta görevlerde uzun cevaplar (>2 cümle) ve kısa cevaplar (≤2 cümle) ayrı değerlendirilir.
  Böylece uzun konuşan, daha çok hata yapma ihtimali yüzünden cezalandırılmaz.
- Aday sadece okuyorsa en çok 1 puan alır.

### A5. Toplam puan ve geçme

- Her cevap parça parça, farklı değerlendiricilere rastgele sırayla dağıtılır. Görevin puanı
  değerlendiricilerin ortalamasıdır.
- Ham puan bir yetkinlik puanına (*vaardigheidsscore*) çevrilir: **500 ve üstü = geçti.**
- Geçmek için gereken ham puan her sınavda farklıdır: ölçüt sayısı ve görev zorluğu sınavdan
  sınava değişir. Çeviri tablosu yayımlanmıyor.
- Cito'nun eşik çalışmasına göre (2004) B2 eşiği 500–513 aralığında. 500 seçilmiş, çünkü
  "yanlışlıkla bırakmak", "yanlışlıkla geçirmek"ten daha kötü sayılmış.

---

## B. Uygulamanın yorumu (puan tanımları)

Kurallar A kısmıyla çelişirse A geçerlidir.

### B1. Kısa görev (0/1)

| Ölçüt | 1 | 0 |
|-------|---|---|
| `inhoud` | İstenen tepki verilmiş, duruma uygun ve anlaşılır | Tepki eksik, alakasız ya da anlaşılmıyor |
| `woord- en zinsvorming` | Kategori 2 hatası yok | En az bir kategori 2 hatası |
| `woordkeus` | Durumun gerektirdiği kesin kelime kullanılmış | Dolaylı anlatım, belirsiz kelime ("dat ding") veya yanlış kelime |

### B2. Orta ve uzun görev (0–3)

**`inhoud`**
- 3: Dil eylemi yapılmış. Talimattaki bütün öğeler var (bütün resimler / istenen gerekçe sayısı /
  karşı tarafın repliğine verilen tepki). Mesaj açık. (Süre kuralı geçerli, bkz. A4.)
- 2: Dil eylemi yapılmış ama bir öğe eksik ya da belirsiz.
- 1: Dil eylemi yapılmamış, öğelerin çoğu eksik, ya da sadece okunmuş (tavan 1).
- 0: Göreve dair içerik yok denecek kadar az.

**`woord- en zinsvorming`** — resmî sınır değerler yayımlanmadığı için bizim önerimiz:

| Puan | >2 cümle | ≤2 cümle |
|------|----------|----------|
| 3 | Kategori 2 hatası yok; birkaç kategori 1 olabilir | Hatasız ya da en çok 1 kategori 1 |
| 2 | 1 kategori 2 hatası, ya da çok sayıda kategori 1 | Birkaç kategori 1, kategori 2 yok |
| 1 | 2–3 kategori 2 hatası | 1 kategori 2 hatası |
| 0 | Daha fazla; cümleler çoğunlukla bozuk | Birden çok kategori 2 hatası |

Sadece okuma: tavan 1.

**`woordenschat`** (kelime yelpazesi ve kesinlik; ERK B2 "Range")
- 3: Çeşitli ve kesin kelimeler, duruma uygun üslup. Kelime ararken belirgin takılma yok.
- 2: Yeterli; ara sıra dolaylı anlatım ya da tekrar var ama anlam net.
- 1: Kısıtlı; sık dolaylı anlatım veya anlamı bulanıklaştıran yanlış kelimeler.
- 0: Görevi anlatmaya yetmeyecek kadar kısıtlı.

**`uitspraak`** (anlaşılırlık; ERK B2 "Phonological control")
- 3: Açıkça anlaşılır; aksan dinleyiciyi yormuyor.
- 2: Bazı ses hataları; dinleyici ara sıra çaba harcıyor.
- 1: Dinleyici sık sık çaba harcıyor; bazı kelimeler anlaşılmıyor.
- 0: Büyük kısmı anlaşılmıyor. (Tamamen anlaşılmıyorsa zaten ön koşul "Nee".)

**`tempo`** (0/1; ERK B2 "Fluency")
- 1: Akıcı; duraksama ve "eh"ler var ama dinlemeyi bozmuyor.
- 0: Duraksamalar o kadar uzun ve sık ki mesaj kopuyor.

**`coherentie`** (sadece uzun görev; ERK B2 "Coherence")
- 3: Açık bir yapı var (giriş → grafik/durum → sonuçlar → çözümler → kapanış). Bağlaçlar yerinde
  (*daarom, bovendien, aan de andere kant, kortom*).
- 2: Büyük ölçüde tutarlı; birkaç kopuk geçiş var.
- 1: Kopuk cümleler; bağlantı az.
- 0: Bütünlük yok.

### B3. Uygulamada hangi ölçütler kullanılıyor

Resmî sınavda bir görevde hangi ek ölçütlerin kullanılacağını göreve özel kural seçer; bu kurallar
yayımlanmıyor. Uygulamanın kararı:

- **Kısa görev:** `inhoud` + `woord- en zinsvorming` + `woordkeus` puanlanır ve gösterilir.
  Toplama ikisinden düşük olanı girer (temkinli tahmin; kullanıcı kararı, 2026-12-17). En çok 2.
- **Orta görev:** beş ölçütün hepsi puanlanır. En çok 13.
- **Uzun görev:** altı ölçütün hepsi puanlanır. En çok 16.
- **Set toplamı:** 4×2 + 8×13 + 16 = **128**. Sonuç ekranında puan ve yüzde gösterilir.
  Resmî çeviri tablosu olmadığından "geçti/kaldı" tahmini kalibrasyondan önce gösterilmez.

---

## C. Teknik notlar (değerlendirme hattı için)

**Değerlendiriciye görev başına giden bilgi**
- Deel, süreler, talimat (`instructionNl`)
- Karşı tarafın repliği (`promptNl`)
- Resim tarifleri (`imageLabels`), varsa tablo (`tableData`)
- Kaydın transkripti

**Transkript birebir olmalı.** Konuşma tanıma modelleri hataları sessizce düzeltebilir: artikeli
düzeltebilir, "eh"leri ve tekrarları silebilir. Bu `woord- en zinsvorming` ve `tempo` puanını
yanlış yükseltir. Sağlayıcı seçilirken bu test edilmeli.

**Hangi ölçüt nereden ölçülür**
- `tempo`: transkriptin kelime zaman damgalarından (dakikadaki kelime, uzun duraksama sayısı)
  hesaplanabilir; dil modeline bırakılmaz.
- `uitspraak`: transkriptten ölçülemez. Ya sesi doğrudan dinleyen bir model, ya da telaffuz
  değerlendirme servisi gerekir. Bu sağlanana kadar `uitspraak` "değerlendirilmedi" gösterilir ve
  toplama girmez.

**Görev başına beklenen öğeler**
Resmî değerlendiricilerin elinde görev başına "beklenen cevap öğeleri" var. Bizde yok.
- İki yol var: değerlendirici bunları her seferinde talimattan çıkarır, ya da görev başına bir kez
  taslak yazılıp onaylanır (repliklerdeki taslak/onay akışı gibi).
- İkincisi daha tutarlı; ayrıca adaya "örnek cevap" olarak da gösterilebilir.

**Kalibrasyon**
- Aynı kayıt iki kez puanlanır; puanlar tutmalı.
- Bilinçli hata konulmuş örnek cevaplarla test edilir: kategori 2 hatası, okuma, eksik resim.
- Kullanıcının kendi kayıtlarındaki puanlar, kullanıcının kendi değerlendirmesiyle karşılaştırılır.

---

## Kaynaklar

- Regeling beoordelingsnormen Staatsexamen Nt2, Stcrt. 2022, 408 (Bijlage 2) —
  https://zoek.officielebekendmakingen.nl/stcrt-2022-408.pdf
- Wijziging (sınav süresi 25 → 30 dk), Stcrt. 2022, 34930 —
  https://zoek.officielebekendmakingen.nl/stcrt-2022-34930.pdf
- Cito, *Staatsexamen NT2: het gewenste niveau — cesuurindicatie Spreken en Schrijven Programma 2* (2004) —
  https://cito.nl/media/bc0lrttc/staatsexamen-nt2-het-gewenste-niveau-cesuurindicatie-spreken-en-schrijven-programma-2.pdf
- Heijne & Schoordijk, *Spreken op B2* (Boom, 2015), inkijkexemplaar. Ölçütler: passend antwoord,
  inhoud, woord- en zinsvorming, woordkeus, uitspraak en tempo. Kitaptaki sınav yapısı (6/9/2 görev)
  eski. — https://www.nt2.nl/documenten/inkijkexemplaren_pdf/inkijkexemplaar_spreken_op_b2.pdf
- ERK/CEFR B2 nitel tanımlar (Range, Accuracy, Fluency, Coherence, Phonological control) —
  B kısmındaki puan tanımlarının dayanağı.
