# Lezen (okuma) — B2 örneği (taslak)

Bu dosya skill'in okumaya özel ekidir. Bölüm bitince son hâli verilir. Kurallar CLAUDE.md'de ("Kararlar",
2027-01-02 "B2 Lezen başladı"); çelişirse CLAUDE.md geçerli.

Önce oku: `docs/lezen-rubric.md` (ortak model ve kararlar), `docs/lezen-opgaven-analyse.md` (sayım).

## 1. Sınavın yapısı (B2 Lezen II örneği; B1'e kopyalanmaz)

- 6 metin, 36 soru, 100 dakika. Çoktan seçmeli, tek doğru şık, 3 ya da 4 şık, her soru 1 puan.
- Son metin bir *zoektekst*: uzun, ara başlıklı bir kurum belgesi. Aday önce soruyu okur, sonra arar.
- Puan → 500'lük puan: ortak tablo (2023–2025 ortalaması), geçme 23/36. Tablo `docs/lezen-rubric.md` §4.
- B1 (Programma I) için resmî belgeler ayrıca okunur: süre 110 dk (2017 programı), sorularda yalnızca sık
  kelimeler. Sayılar yeniden çıkarılır.

## 2. Kendi versiyonumuz (kullanıcı kararı, 2027-01-02: başka konu)

Her metin ve sorusu kitapçıktaki karşılığını örnek alır:

| Aynı kalır | Bizim |
|---|---|
| alan (werk / educatie / overig), metin türü, kaynak türü | konu |
| uzunluk (± %15), paragraf sayısı, ara başlık, numaralı bölüm, grafik | bütün cümleler, adlar, kurumlar, rakamlar |
| giriş satırı (kaynak + gerekirse zor kelime), zoektekst satırı | giriş satırının cümlesi |
| soru sayısı, soru türlerinin sırası, şık sayısı, senaryo biçimi | soruların ve şıkların bütün cümleleri |

- **Konu başka:** aynı alan ve türde başka bir konu. Örnek: "bir konudaki yaygın inanışlar tek tek" yazısı başka
  bir konuda yazılır. Aynı konunun yeniden anlatımı yasak, çünkü sorular da orijinalinkini tekrar ederdi.
- **Olgular:**
  - Genel bilinen ve doğru bilgiler kullanılır.
  - Uzman, araştırma, kurum, şirket ve dergi adları uydurmadır. Gerçek bir kişiye ya da kuruma söz yüklenmez.
  - Uydurma rakam, uydurma bir araştırmaya aittir.
- **Ad araması:** yazma setlerindeki gibi. Her uydurma ad web'de aranır, gerçek çıkan değişir.
- **Karşılaştırma:** bittikten sonra her metin ve soru kitapçıktakiyle yan yana okunur.
  - Cümle iskeleti benziyor mu?
  - Paragraf sırası içerikçe aynı mı?
  - Şıkların sözleri benziyor mu?

  Benzeyen yeniden yazılır. Kitapçıkla altı kelimelik ortak parçalar `lezen:check` dışında ayrıca
  aranır. Standart soru kalıpları ("Wat is het doel van deze tekst?", "Welke zin vat alinea N het
  beste samen?", kaynak satırı "Deze tekst komt van …", zoektekst talimatı) biçimdir, kalır; metin
  gövdesinde ve soruya özgü cümlelerde ortak parça kalmaz.

## 3. Metin yazma

- Seviye B2, Programma II: soyut konular, görüş ve gerekçe, koşullar, istisnalar, resmî dil. Tartışan ve ikna eden
  metinlerde bir iddia, karşı görüş ve sonuç olur.
- Kaynak türünün dili: gazete yazısında alıntılar ("… zegt onderzoeker X"), kurum belgesinde madde ve
  ara başlıklar, ders metninde tanımlar.
- Her soru için metinde bir **kanıt yeri** olur (paragraf ya da ara başlık). Metin yazılırken soruların kanıtı
  plana göre yerleştirilir.
- Zoektekst:
  - sorular senaryolu (bir kişi, bir durum);
  - cevap bir ara başlığın altında;
  - bir iki soru "hangi bölümde" diye sorar;
  - metnin bazı bölümleri hiçbir soruya cevap değil (arama gerçek olsun diye).
- Satır numaraları: telefonda satırlar ekran genişliğine göre kırılır, basılı satır numarası tutmaz. Kitapçıkta
  satır numarası olan metinlerde ne yapılacağı (paragraf numarası mı?) o set yazılırken kullanıcıya sorulur.
  2025 kitapçığında satır numarası yok.

## 4. Soru ve şık yazma

- Soru türleri ve tanımları `docs/lezen-opgaven-analyse.md` §3'te. Sıra ve sayı kitapçıktaki gibi.
- Soru cümlesi sık kelimelerle yazılır (yönetmelik). Metnin kelimeleri zor olabilir, sorununki değil.
- Doğru şık metnin cümlesini kelimesi kelimesine tekrar etmez; aynı şeyi başka sözle söyler.
- Yanlış şıklar:
  - makul bir yanlış okumadır: metinde geçen ama soruya cevap olmayan bir bilgi, fazla genelleme, ters
    yön, başka bir kişinin görüşü;
  - metinle açıkça çelişir ya da metinde dayanağı yoktur;
  - doğru şıktan uzunlukça belirgin ayrılmaz. Doğru şık sette şansın çok üstünde en uzun şık olursa
    aday okumadan tahmin eder (Proefexamen 1'in ilk taslağında 36'da 19). Sınır: 36'da en çok ≈ 12
    (`npm run lezen:check`, bizim önerimiz).
- Doğru şıkkın harfi set içinde dengeli dağılır (bizim önerimiz).
- **Açıklama** (kullanıcı kararı, 2027-01-02): her sorunun yanında kanıt yeri ve bir iki cümle, tr + en.
  Neden doğru olduğunu ve en çekici yanlış şıkkın neden yanlış olduğunu söyler.

## 5. Bir set için "bitti" listesi

1. 6 metin, 36 soru; metin başına soru sayısı kitapçıktaki gibi (2022 tarzında bir soru eklenir).
2. Her metin: alan, tür, kaynak türü, uzunluk, düzen kitapçıktakiyle uyuşuyor; konu başka.
3. Her soru: tür, sıra, şık sayısı, senaryo biçimi kitapçıktakiyle uyuşuyor.
4. Her sorunun tek bir savunulabilir doğru şıkkı var. Script ile değil, şıklar tek tek okunarak kontrol edilir.
5. `npm run lezen:check -- <yıl>` sorunsuz: soru sırası, şık sayısı, cevap aralığı, anahtar dağılımı,
   kanıttaki alinea ve kopje'ler metinde, alıntı şıklar metinde birebir, doğru şık çok sık en uzun değil,
   kelime sayısı kitapçığın ± %15'i.
6. Açıklama tr + en, kanıt yeriyle.
7. Ad araması yapıldı; gerçek ad yok.
8. Kitapçıkla yan yana karşılaştırma yapıldı.
9. Metinler 320 px'te okunuyor (tablo ya da grafik varsa taşmıyor).
