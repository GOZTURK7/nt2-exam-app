# B2 Lezen II: ortak puanlama modeli

Bu doküman uygulamadaki okuma denemelerinin nasıl puanlanacağını yazar. Resmî cümleler kopyalanmadı,
hepsi bizim özetimiz. Resmî metinde yazmayan okumalar **bizim çıkarımımız** diye işaretli.

Durum: **onaylı (2027-01-02)**. §7'deki beş noktada önerilen seçenek seçildi (kullanıcı, 2027-01-02):
ortak tablo ve 36 soru, başka konu, telefonda sekmeler, sonuçta açıklama.

## 1. Kaynaklar

- **Openbaar examen Lezen II, 2022–2025** (CvTE):
  - her yıl tekst- en opgavenboekje + beoordelingsmodel;
  - kullanıcı 2027-01-02'de verdi;
  - yerel kopya `content-pipeline/sources/lezen-opgaven/`, git'e girmez.
  - Sayım: `docs/lezen-opgaven-analyse.md`.
- **Regeling examenprogramma Staatsexamen Nt2 2024** (Stcrt. 2023, nr. 3058): 2024'ten beri sınav
  programı. Okumanın eylemleri ve metin özellikleri buradan.
- **Önceki sınav programı** (Stcrt. 2017, nr. 71236): süre ve sözlük kuralı burada. 2024 programında bu
  ikisi yazmıyor.
- Resmî modeller yalnızca içerik tablosu, puan tablosu ve anahtar veriyor. Soru türü, açıklama ya da
  gerekçe yok.

## 2. Sınavın yapısı (resmî)

- 6 metin, 35 (2022) ya da 36 (2023–2025) soru, **100 dakika**.
- Gerçek sınav bilgisayarda: metinler basılı bir kitapçıkta, sorular ekranda. Openbaar examen bunun kâğıt
  hâli.
- Bütün sorular çoktan seçmeli, **tek doğru şık**, 3 ya da 4 şık. Her soru **1 puan**. Puanlama otomatik.
- Kitapçığın kuralları:
  - Sorular istenen sırayla çözülebilir, cevaplar sınav boyunca değiştirilebilir. Sonda bütün soruların
    cevaplandığına bakılır.
  - 1–5. metinler baştan sona okunur. Son metin bir *zoektekst*: önce soru okunur, sonra cevap metinde
    aranır.
- Sözlük:
  - 2025 kitapçığı: yalnızca *Van Dale pocketwoordenboek NT2* ve karalama kâğıdı serbest.
  - 2017 programı: en çok 3 kâğıt sözlük serbest, elektronik yardım yok.
  - Uygulamada sözlük düğmesi gerekmez. Sınavda kâğıt sözlük serbest olduğu için bir not yeter.
- Cevapsız soru puan almaz. Bu, sınavın kuralı ve uygulamanın genel kuralı (kullanıcı kararı,
  2026-12-20).

## 3. Resmî okuma eylemleri ve metin özellikleri

2024 programına göre aday şunları yapabilmeli (bizim özetimiz):

1. Metnin türünü, yazarın amacını, okurunu, düzenini ve içeriğini kavramak. Bunun için sayfa düzenini,
   resimleri, başlıkları ve ara başlıkları kullanır.
2. Metnin ana noktalarını bulmak ve anlamak.
3. Metnin ilgili bölümlerinin ne dediğini ayrıntısıyla anlamak.
4. Belli bir bilgi ihtiyacıyla metinde bilgi aramak, aktarmak ve sıralamak.
5. Metindeki bilgileri birleştirmek ve karşılaştırmak.
6. Uzun bir metinde bilgiyi, metni ayrıntılı okumadan bulmak (ör. ara başlıklarla).

Metin özellikleri:
- konu kurgu değil;
- okur uzman değil;
- metin bilgi veren, talimat veren, bir konuyu tartışan (*beschouwend*) ya da ikna eden metin; eğlendirmek
  için yazılmamış;
- metin **gerçek (otantik) ya da gerçek bir metnin özelliklerini taşıyor**.

Programma II'de konular daha soyut. Tartışan ve ikna eden metinler Programma I'dekinden daha önemli.

Soru dili olabildiğince sık kelimelerle yazılır. Kaynak: *A frequency dictionary of Dutch*
(Core + General) ve CvTE'nin ek kelime listesi.

**Bizim soru türlerimizin karşılığı** (bizim çıkarımımız; türler `docs/lezen-opgaven-analyse.md` §3'te):

| Resmî eylem | Bizim türlerimiz |
|---|---|
| 1. tür, amaç, okur, düzen | doel, bron / publiek, functie |
| 2. ana noktalar | samenvatting, standpunt, conclusie |
| 3. ayrıntı | detay, reden, betekenis |
| 4. bilgi aramak | vindplaats, toepassing |
| 5. birleştirmek, karşılaştırmak | relatie, toepassing |
| 6. uzun metinde arama | zoektekst'in bütün soruları |

Bizim önerimiz: bir set altı eylemin hepsini içerir. Bizim sınıflandırmamıza göre dört kitapçık da bunu
yapıyor.

## 4. Puan → yetkinlik puanı

Her yılın kendi tablosu var (0 puan → en düşük, en çok puan → en yüksek; 500 = geçti). Geçme sınırı:

| Yıl | En çok | Geçme | Geçme puanı |
|---|---|---|---|
| 2022 | 35 | 21 | 503 |
| 2023 | 36 | 21 | 504 |
| 2024 | 36 | 23 | 504 |
| 2025 | 36 | 25 | 504 |

- Sınır yıldan yıla 4 puan oynuyor. Nedeni, modellerin kendi açıklamasına göre soruların zorluğu.
- Yönetmeliğe göre sınırı (*cesuur*) CvTE, soruları hazırlayanların önerisiyle koyar. Sınavdan sonra aday
  verisiyle düzeltebilir. Çevirme yönteminin ayrıntısı yayımlanmıyor.
- Yazmadakiyle aynı durum (`docs/schrijven-rubric.md` §7).

**Ortak tablo önerisi:** en çok puanı aynı olan yılların (2023, 2024, 2025) ortalaması. 2022 dışarıda
kalıyor, çünkü 35 soruluk. Yöntem konuşma (74/132) ve yazma (32/58) ile aynı (skill, faz 2). Sonuç:

- **geçme 23/36** (ortalama 504,7; 22 puan 497,7);
- tablo kesin artan (script kontrol etti).

| Puan | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Yetkinlik | 222 | 285 | 322 | 349 | 367 | 381 | 393 | 403 | 411 | 419 | 426 | 433 | 440 |

| Puan | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Yetkinlik | 446 | 452 | 458 | 463 | 469 | 475 | 480 | 486 | 492 | 498 | **505** | 511 | 518 |

| Puan | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Yetkinlik | 525 | 533 | 542 | 552 | 563 | 576 | 592 | 613 | 642 | 685 | 766 |

**Tahminin payı:** aynı ham puan yıllara göre farklı yetkinlik puanı veriyor.
- 23 puan: 2023'te 518, 2024'te 504, 2025'te 492. Geçme çizgisi yakınında ±13 civarı.
- Kendi metinlerimizin zorluğu ölçülmüş değil; ortak tablo tarafsız bir orta yol.
- Ekranda puan her zaman "tahmin" diye yazar (genel kural).

## 5. Değerlendirme: yapay zekâ yok

- Doğru/yanlış cihazda hesaplanır. Sunucuya istek, Claude ya da Azure çağrısı yok. Maliyet yok, erişim
  kodu gerekmez.
- Anahtar uygulama paketinde durur. Bir öğrenci kodu açıp cevapları görebilir; bu yalnızca kendi
  denemesini bozar. Gerçek sınava etkisi yok, bu yüzden gizlemeye gerek yok (bizim çıkarımımız).
- Sonuç cihazda saklanır ve yazmadaki gibi geçmiş ile "Gelişimim" grafiği olur. Görev alıştırmasında
  500'lük tahmin olmaz (mevcut kural: tahmin yalnızca tam sınav için).

## 6. Yıllar arası farklar ve belgelerdeki küçük tutarsızlıklar

- 2022 35 soru, öbür yıllar 36.
- Şık sayısı çok değişiyor: 2022'de 35 sorunun 18'i dört şıklı, 2024'te 36 sorunun 1'i.
- 2023 kitapçığında 3. metnin başlığı "13–17. sorular", soruların önündeki satır "13–16" diyor. Model ve
  soru sayısı 5 soru (13–17); doğrusu 13–17.
- Sözlük kuralı değişti (bkz. §2).
- Senaryolu sorular artıyor: 2022'de 9, 2025'te 12.

## 7. Kararlar (önce açık sorulardı; hepsinde öneri seçildi, 2027-01-02)

**a. Puan tablosu**
- **A (öneri):** bütün setlerde §4'teki ortak tablo, 36 soru, geçme 23. Konuşma ve yazmadaki kural:
  yıldan yıla değişen sayıların ortalaması.
- **B:** her set kendi yılının tablosunu kullanır (2022 tarzındaki set 35 soru, geçme 21).
  - Artısı: resmî sayıyla birebir.
  - Eksisi: o tablo o yılın sorularının zorluğuna göre kuruldu. Bizim metinlerimiz başka metinler, zorluğu
    aynı değil.

**b. 2022 tarzındaki set (A seçilirse)**
- Öneri: 36 soru. 2022'nin bir metnine (ör. 5 sorulu 1. ya da 2. metin) bir soru eklenir. Böylece ortak
  tablo bütün setlerde geçerli olur.

**c. "Kendi versiyonumuz" okumada ne demek**
Yazmadaki tanımın (2026-12-24) okumaya uyarlanışı.
- **Aynı kalanlar:**
  - metnin alanı, türü, kaynak türü (gazete, dergi, site, kurum belgesi) ve uzunluğu;
  - düzen öğeleri: giriş satırı, ara başlıklar, satır numarası, grafik;
  - soru sayısı, soru türlerinin sırası, şık sayısı ve senaryo biçimi;
  - son metnin zoektekst olması.
- **Değişenler:** metnin bütün cümleleri, adlar, kurumlar, rakamlar, soruların ve şıkların bütün cümleleri.
- **Konu (karar):**
  - *Öneri:* aynı alan ve türde, ama **başka bir konu**. Örnek: 2022 · 1 bir konudaki yaygın inanışları
    tek tek ele alan bir gazete yazısı; bizimki başka bir konuda aynı tür yazı olur.
  - Gerekçe: metin uzun ve soruların cevabı metnin içeriğine bağlı. Aynı konuda yazılan bir metin orijinalin
    yeniden anlatımına döner, sorular da orijinalin sorularını tekrar eder. Metinler zaten CvTE'nin değil,
    başka yayınların (gazete, dergi, kurum).
  - *Alternatif:* aynı genel konu (yazmadaki gibi), ama tamamen yeni metin ve yeni sorular.
- **Olgular (bizim önerimiz):**
  - Metin bir olgu söylüyorsa bu olgu genel bilinen ve doğru bir bilgi olur.
  - Uzman, araştırma ve kurum uydurma adla verilir. Gerçek bir kişiye ya da kuruma uydurma söz ya da bulgu
    yüklenmez.
  - Uydurma rakamlar uydurma bir araştırmaya ait olur.
  - Gerekçe: yönetmelik "gerçek metnin özelliklerini taşıyan" metne izin veriyor. Okur gerçek dünyayla
    ilgili yanlış bir şey öğrenmemeli.

**d. Arayüz (telefonda metin + sorular)**
- Gerçek sınavda aday metni kitapçıkta, soruyu ekranda aynı anda görüyor. Telefonda ikisi aynı anda zor
  sığar.
- *Öneri:*
  - telefonda metnin üstünde iki sekme, "Metin" ve "Sorular". Her biri kaldığı yerde kalır.
  - geniş ekranda (tablet, bilgisayar) metin ve sorular yan yana.
  - tek 100 dakikalık sayaç, yazmadaki gibi.
- Alternatifler: ekranı yatay ikiye bölmek (üstte metin, altta soru) ya da soruları metnin altına koymak.

**e. Sonuç ekranında açıklama**
- *Öneri:* teslimden sonra her soruda doğru şık, cevabın metindeki yeri (paragraf ya da satır) ve bir iki
  cümlelik açıklama.
  - Açıklama bizim yazdığımız; resmî modelde yok.
  - Set başına 36 kısa açıklama demek.
- Alternatif: resmî model gibi yalnızca doğru şık.

**Sonraki adımlar (kararlardan sonra):**
1. Skill'e `lezen.md` ek dosyası: metin ve soru yazma şablonu, kontrol listesi.
2. İlk set, 2025 tarzında (`Proefexamen 1`, anahtar `lezen-examen-2025`).
3. Okuma ekranı.
4. Kalan yıllar.
5. Okuma alıştırması (metin başına ya da soru türüne göre).
