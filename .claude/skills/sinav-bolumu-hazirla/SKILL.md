---
name: sinav-bolumu-hazirla
description: NT2 Prep'te bir sınav bölümünü (seviye + beceri, ör. B1 Spreken, B2 Schrijven) baştan sona hazırlama yöntemi. Kapsadığı adımlar - resmî kaynaklar, ortak rubrik, kendi görevlerimiz, resim ve ses, yapay zekâ değerlendirmesi ve maliyet koruması, test seti, yayın. Yeni bir seviyeye ya da beceriye başlarken; yeni bir sınav seti, görev, kelime listesi ya da kelime görevi eklerken; rubrik, puanlama kuralı ya da değerlendirici talimatı değiştirirken kullan. Beceriye özel ayrıntılar ek dosyalarda (spreken.md, schrijven.md, lezen.md).
---

# Sınav bölümü hazırlama (NT2 Prep)

Bu skill, B2 Spreken II hazırlanırken (2026-12) izlenen yolun yazılı hâlidir. Amacı, yeni bir bölüme
başlarken aynı kararları yeniden tartışmamak ve aynı hataları tekrarlamamak.

**Önce oku:**
- `CLAUDE.md`, özellikle "Kararlar & Kontrol Noktaları". **Kurallar orada yazar.** Bu skill CLAUDE.md
  ile çelişirse CLAUDE.md geçerlidir ve bu skill düzeltilir.
- Hafıza (`MEMORY.md` ve ilgili notlar).
- Beceriye özel ek dosya:
  - Spreken → [spreken.md](spreken.md)
  - Schrijven → [schrijven.md](schrijven.md) (taslak; bölüm bitince son hâli verilir). Ayrıca `docs/schrijven-rubric.md` ve `docs/schrijven-opgaven-analyse.md`.
  - Lezen → [lezen.md](lezen.md) (taslak). Ayrıca `docs/lezen-rubric.md` ve `docs/lezen-opgaven-analyse.md`.
- Seviyeye ya da beceriye bağlı kod yerleri → [seviyeye-bagli-yerler.md](seviyeye-bagli-yerler.md)

**Bu dosyada seviyeye özel sayı yok.** Süreler, puanlar, görev sayıları ve geçme sınırı her
seviyenin kendi resmî belgesinden çıkarılır. Ek dosyalardaki B2 sayıları örnektir; B1'e kopyalanmaz.

---

## Kullanıcıyla çalışma

- **Dil ve biçim:** Türkçe, kısa, adım adım, her adımın gerekçesiyle. Gerekli açıklamalar atlanmaz.
  Bulut panellerinde (Azure, Vercel, Claude Console) tek seferde tek adım.
- **Kullanıcının kararları:** puan, eşik, geçme sınırı, varsayım ve gösterilen sonucu değiştiren her
  kural kullanıcıya sorulur. Öneri, seçenekler ve gerekçe birlikte verilir. Sınavın kendi kuralı
  varsa o önerilir. Kendi başına kural konmaz.
- **"Bizim çıkarımımız":** resmî metinde yazmayan her okuma açıkça böyle işaretlenir. Öneri resmî
  kural gibi sunulmaz. (Ders, 2026-12-24: cümle görevlerindeki noktalama için katı bir öneri resmî
  metinden çıkmıyordu; kullanıcı kaynağını sorunca geri çekildi.)
- **Kayıt:** alınan her karar aynı turda CLAUDE.md "Kararlar" bölümüne yazılır: tarih, karar, neden,
  kullanıcının kendi sözü. Çalışma düzenini değiştiren kararlar hafızaya da yazılır.
- Auto modda onay sorusu mesajın son paragrafında tek başına durur; neyin onaylanacağı açıkça
  yazılır.

---

## Fazlar

### 0. Kapsam ve dal
- Bölüm = seviye + beceri. Her büyük iş `main`'den açılan ayrı bir dalda yapılır.
- CLAUDE.md'de "İçerik Durumu" tablosu ve yol haritası güncellenir.

### 1. Resmî kaynaklar
- Kullanıcıdan istenecekler:
  - son üç yılın resmî *beoordelingsmodel*'i (CvTE);
  - görev kitapçıkları (*opgavenboekje*);
  - varsa model cevaplar.
- Herkese açık temel kaynak: *Regeling beoordelingsnormen Staatsexamen Nt2* (Staatscourant; şu an
  2022, nr. 408). Bijlage 1 Schrijven, Bijlage 2 Spreken. Sınav süresi ve koşulları da burada.
- Kullanıcının PDF'leri `content-pipeline/sources/` klasörüne konur. Bu klasör git'e girmez (CvTE
  telifi). Kopyalamadan önce `.gitignore`'da olduğu kontrol edilir. PDF hiçbir zaman repoya girmez.
- Metin `pdftotext -layout` ile çıkarılır (Git Bash'te var). Web'den inen dosyalar ayrı, boş bir
  klasöre konur.
- İnternet araştırmasında resmî kaynak (CvTE, DUO, staatsexamensnt2.nl, officielebekendmakingen.nl,
  Cito) ile ticari site ayrı tutulur. Cevabın sonunda kaynak listesi verilir.

### 2. Ortak rubrik (`docs/<beceri>-rubric.md`)
- Üç yılın modelinden **tek bir ortak model** çıkarılır: yapı, ölçütler, puan aralıkları, özel
  kurallar. Bütün setler bu modelle puanlanır.
- Yıllar arasındaki farklar ve belgelerdeki tutarsızlıklar ayrı yazılır. Hangi okumanın neden
  seçildiği de yazılır. Sonra resmî yönetmelikle karşılaştırılır.
- **Puan → yetkinlik puanı tablosu:** en çok puanı aynı olan resmî tabloların ortalaması alınır.
  Spreken'de 2024 ve 2025 ortalaması 74/132 verdi. Schrijven'de üç yılın ortalaması 32/58 verdi.
  - Her tablonun kesin artan olduğu ve geçme sınırının yeri bir script ile kontrol edilir.
  - Hangi tablonun kullanılacağına kullanıcı karar verir.
- Doküman Türkçe ve kendi cümlelerimizle yazılır; resmî cümleler kopyalanmaz. Sonunda bir
  "kullanıcı kararı bekleyen noktalar" bölümü olur. **Onay gelmeden kod yazılmaz.**
- Cevapsız görev 0 puan sayılır (sınavın kuralı; kullanıcı kararı, 2026-12-20).
- Puan arayüzde her zaman "tahmin" diye gösterilir, resmî puan değildir.

### 3. Görevler
- **Kendi versiyonumuz** (kullanıcı kararı, 2026-12-24): her görev o yılın soru tarzına ve konusuna
  sadık kalır, ama telif sorunu çıkmayacak kadar bizimdir.
  - Aynı kalanlar: biçim, görev türü, iletişim işlevi, istenen yapı, metin türü ve okur, parça ve
    "en az" sayıları, tablo ya da resim türü, genel konu.
  - Değişenler: somut durum, adlar, kurumlar, yerler, rakamlar, tablo verisi ve bütün cümleler.
  - B2 Spreken'deki Examen 2021–2025 setleri gerçek sınav metinleriyle yazıldı. Bunlar yayından önce
    yeniden yazılacak. Yeni bölümlerde baştan kendi versiyonumuz yazılır.
- **Set adları** (kullanıcı kararı, 2026-12-31): Felemenkçedir ve her arayüz dilinde aynı kalır.
  Tam sınav `Proefexamen {n}`, bölüm alıştırması `Training Deel {n}`. Dayandığı sınav yılı adın
  içinde değil, altında çevrilen bir satırdır ("2025 sınavı tarzında"; veride `basedOnYear`).
  Numara kalıcıdır: yeni set sıradaki numarayı alır, aynı yıl her beceride aynı numarayı taşır.
  Resmî set adları (openbaar examen, voorbeeldexamen, oefenexamen) kullanılmaz. Her setin sabit bir
  `key`'i vardır; ad değişse de anahtar değişmez. Sınav seçim ekranında yalnızca tam sınavlar görünür.
- **Model cevap:** süreye ya da istenen uzunluğa sığar ve seviyeye uygundur.
- **Puanlama bilgisi:** her görev için taslağı Claude yazar (`status: 'draft'`), kullanıcı bir kez
  onaylar (`'approved'`). Tam puan için talimatın istediği aranır; talimat "iki gerekçe" diyorsa
  iki gerekçe.
- Görevde, resimde ve seste gerçek kurum adı, logo ya da marka olmaz.
- **Sıklık analizi** (kitapçıklardan): yapılar, işlevler, metin türleri, konular ve görev
  kelimeleri sayılır. "Bizim önerimiz" listeleri (ör. işlev başına bağlaçlar) sayımdan ayrı tutulur
  ve öyle işaretlenir. Örneklem küçük olduğu için yüzde değil, sayı gösterilir.

### 4. Medya (resim ve ses)
- Komutlar, set anahtarıyla:
  - `npm run images:prompts <set>`: `content-pipeline/images/<set>.md` dosyasına ChatGPT prompt
    listesi yazar (resim kodlarıyla).
  - Kullanıcı resimleri ChatGPT'de üretir ve `content-pipeline/inbox/<set>/<kod>.png` olarak kaydeder
    (`05b` = 5. görevin 2. resmi). Her ChatGPT sohbetini resim koduyla adlandırır. Kod prompt'a
    yazılmaz, çünkü resmin içine çizilebilir.
  - `npm run images:import <set>` → `npm run images:review <set>` → `npm run audio:generate <set>`
    → `npm run content:check`.
- **Prompt ilkesi:** prompt'a yalnızca resimde görünmesi gereken şey yazılır. Görüntü modeli adı
  geçen her şeyi çizer; "çizme" demek işe yaramaz.
  - Resim serilerinde prompt'ta ne görev durumu ne görev adı olur.
  - Bir seri baştan üretilecekse yeni sohbette yapılır, çünkü eski resimler yenilerini kendine
    benzetir. Tek bir resmin küçük düzeltmesi aynı sohbette istenir.
- **Paralel düzen:** prompt listeleri kullanıcı başlamadan önce hazırdır. Kullanıcı resim
  üretirken Claude bir parti önden gider (görevler, sesler, sonraki prompt listesi).
- **Her resim ızgarayla kontrol edilir** (`images:review`), yalnızca yazılı resimler değil:
  1. Resim kendi etiketindeki anı mı gösteriyor? Seride sıra doğru mu? Sonuç erken görünüyor mu?
  2. Yazılar ve rakamlar birebir doğru mu?
  3. Gerçek bir logo, marka ya da amblem var mı?
  4. Seride karakterler ve ortam tutarlı mı?

  Küçük kusur `sharp` ile üstüne çizilerek düzeltilir. Büyük kusurda resim ChatGPT'de yeni bir
  sohbette yeniden üretilir.
- **Tablolar:** resim olarak üretilmez, uygulamada çizilir (biçimler `src/lib/parseTable.ts`'te).
  Resim bir grafikse rakamlar `imageLabels`'a yazılır ve tablo konmaz (`tableData: null`).
- **Ses:** edge-tts (ücretsiz) kullanılır. Script yedek sese düştüğünü raporlarsa cümle hafifçe
  değiştirilip yeniden üretilir.

### 5. Değerlendirme (yapay zekâ gerekiyorsa)
Lezen ve luisteren çoktan seçmelidir: otomatik doğru/yanlış yeter, yapay zekâ gerekmez.

**Maliyet koruması.** Kullanıcının şartı: link yayılıp kullanan sayısı artsa da kendisine ek
maliyet çıkmamalı. Yeni bir ücretli uç nokta açılırken bu maddelerin hepsi sağlanır:
1. Anahtar yalnızca Vercel ortam değişkenindedir.
   - Bilgisayarda yoktur: ne ortam değişkeni ne `.env.local`.
   - `VITE_` öneki kullanılmaz, çünkü Vite bunları tarayıcı koduna gömer.
   - Build, `dist/` içinde anahtar ya da kod değeri arar (`scripts/check-dist-secrets.mjs`).
   - Anahtar, erişim kodu ve kurtarma kodu sohbete yapıştırılmaz.
2. Sunucunun kontrol sırası: erişim kodu (sabit süreli karşılaştırma) → anahtar var mı → boyut
   → istek biçimi → model izni → ucuz ön kontroller (ör. çok kısa cevap, Claude'a gitmeden 0) →
   ücretli çağrı.
3. Varsayılan model Haiku'dur. Opus ve Sonnet yalnızca `EVAL_PREMIUM_HOLDERS` listesindeki kişilere
   açıktır.
4. Tekrarlar sınırlıdır:
   - `maxRetries: 0`, otomatik tekrar yok, `max_tokens` için tavan var.
   - Aynı cevap aynı talimat sürümüyle bir kez puanlanır.
   - Sonuç cihazda saklanır ve süren istek kilitlenir.
5. Her görev ayrı bir çağrıyla puanlanır. Tek istekte çok cevap puanlatmak doğruluğu düşürür.
6. Görev verisi sunucudadır (`npm run score:data`). İstek yalnızca görev kimliğini ve cevabı taşır.
7. Bilgisayardan gerçek istek atılmaz (anahtar yok). Yerel testler sahte istekle yapılır; gerçek
   test Vercel preview'dadır. Tek istisna: Claude'un test script'i (`npm run eval:preview`), yalnızca
   preview'a, yalnızca Haiku ile, yalnızca Preview ortamındaki ayrı test koduyla (CLAUDE.md
   2026-12-30). Kod ve Vercel giriş anahtarı proje dışındaki bir dosyadadır; Claude o dosyayı açmaz.
8. Bulut komut satırı araçları (`az`, `ant`, `vercel` vb.) kurulmaz ve bunlarla giriş yapılmaz.
   `~/.claude/settings.json` içindeki yasak kuralları dolanılmaz.

**Talimat ve sürüm**
- Değerlendirici talimatı (ör. `api/_lib/rubric.ts`), rubrik dokümanının kendi cümlelerimizle
  yazılmış İngilizcesidir. Biri değişince öbürü de değişir.
- Puanı değiştirebilecek her değişiklikte `RUBRIC_VERSION` yükseltilir.
- Eski sürümle alınmış bir puanı yalnızca yönetici yeniden puanlatabilir.

**Test seti** (ör. `src/data/eval-test-set.ts`)
- Beklenen puanı bilinen sabit cevaplardan oluşur. İçinde bilerek hata konmuş vakalar da vardır.
- Talimat ya da model değişikliği önce preview'da test setinde çalıştırılır ve eski sonuçla
  karşılaştırılır.
- Kabul eşiği (kullanıcı kararı, 2026-12-21):
  - vakaların en az %90'ı uyumlu;
  - bilerek konan hataların hepsi yakalanmış;
  - fazla sıkı puanlama kabul edilebilir, fazla hoşgörülü puanlama kabul edilmez.
- Yeni bulunan her puanlama hatası sete bir vaka olarak eklenir.
- Talimata örnek eklerken test setindeki cümle kullanılmaz, aynı kuralı gösteren başka bir cümle
  yazılır. Yoksa test o cümlenin ezberini ölçer (ders, 2026-12-28).
- Test turunda telefon ekranı açık tutulur (Wake Lock); kilitlenen ekran süren istekleri düşürür.
- Turu varsayılan olarak 1× çalıştır. 3× yalnızca bir vaka kararsız görünüyorsa, çünkü masrafı üçe
  katlar. Daha pahalı modelle karşılaştırma yalnızca Haiku eşiğin altına düşerse yapılır.
- Preview'daki turu Claude çalıştırır (kullanıcı kararı, 2026-12-30): `npm run eval:preview` önce
  `--yes` olmadan (ücretsiz kontroller + plan), sonra `--yes` ile. Yeni set ya da talimat değişikliği
  preview'a çıkınca test seti + yeni setin hazır denemesi kendiliğinden çalıştırılır; 3× ya da tekrar
  tur önce sorulur. Sonuç kısaca yazılır, düzeltme gerekiyorsa önce sorulur. Yeni bir beceri için
  script'e o becerinin test seti eklenir.

### 6. Uygulama
- Beceri Çalış ve Sınavlar akışına bağlanır (bkz. [seviyeye-bagli-yerler.md](seviyeye-bagli-yerler.md)).
- **Tasarım kuralları:**
  - Ekranda tek turuncu ana düğme olur: `bg-cyber-accent text-cyber-onaccent`.
  - Uyarı rengi `cyber-warn`. Turuncu "zayıf" anlamında kullanılmaz.
  - Beceri renkleri `src/lib/skills.ts` → `SKILL_STYLE`.
  - En küçük yazı 10 px. Açık temada yazının kontrastı en az 4,5:1.
- **Dil:** arayüz tr + en (`src/i18n/locales/`). Set adları çevrilmez.
- **Geri hareketi:**
  - Üstte açılan ekranlar `App.tsx`'teki katmanlara eklenir.
  - Ekran içi adımlar `useBackHandler` ile önce kendi geri adımını yapar.
  - `main` kaydırma kabı olmamalı.
- **Kontroller:**
  - `npx tsc --noEmit`, `npm run build` (sunucu tipleri ve gizli anahtar kontrolü dahil),
    `npm run content:check`.
  - Tarayıcıda uçtan uca deneme: açık ve koyu tema, dar ekran; `/api` sahte.

### 7. Yayın
- Sıra: dal → push → Vercel preview → kullanıcı telefonda dener → onay → main.
- Preview ile canlı sitenin cihaz verisi ayrıdır. Bu, preview testinden önce kullanıcıya söylenir:
  gerçek çalışma canlıda yapılır.
- **Kod, özellik ve tasarım** değişiklikleri açık onay olmadan main'e gitmez.
- **Tamamlanmış içerik seti** onay beklemeden main'e alınabilir (kullanıcı kararı, 2026-12-17).
  Koşullar: resimler içe aktarıldı ve hepsi kontrol edildi, sesler hazır, build geçiyor. Kullanıcıya
  haber verilir. Yarım set canlıya gitmez.
- **Yazma seti** de onay beklemeden main'e alınır (kullanıcı kararı, 2026-12-30), şu şartlarla: kod
  değişikliği yok, preview'da `npm run eval:preview -- all --set <set> --yes` kabul eşiğini geçti ve
  Hatalı denemenin görevleri beklenen aralıkta. Geçmezse canlıya gitmez; kullanıcıya kısaca sorulur.
- **Canlıda doğrulama:**
  - GitHub API: `/repos/GOZTURK7/nt2-exam-app/deployments?sha=<sha>&environment=Production` →
    durumu `success` olmalı.
  - Kodsuz istekler 401 dönmeli: `/api/access` (GET), `/api/score` ve `/api/transcribe` (POST).
- Sonra CLAUDE.md'de içerik tablosu, yol haritası kutuları ve kararlar güncellenir; hafızadaki
  durum satırı da.

---

## Teknik ortam (Windows)
- Git Bash'te Node için önce: `export PATH="/c/Program Files/nodejs:$PATH"`.
- `gh` yok; GitHub'ın herkese açık API'si `curl` ile kullanılır.
- Dosyalar CRLF satır sonlu. Toplu düzenleme python script'iyle yapılır: satır sonu korunur ve her
  hedefin tam bir kez geçtiği kontrol edilir.
- `api/_lib/tasks.ts` bazen yalnızca satır sonu yüzünden değişmiş görünür. Kontrol:
  `git diff --ignore-cr-at-eol --stat api/_lib/tasks.ts`. Çıktı boşsa commit edilmez.
  `npm run score:data` gerçek bir değişiklik ürettiyse commit edilir.
- Yalnızca kendi başlattığın süreçleri durdur.

## Bölüm bitince
- Bölümde öğrenilen genel dersler bu dosyaya eklenir.
- Beceriye özel bilgiler `<beceri>.md` adlı yeni bir ek dosyaya yazılır. Ek dosyada şunlar olur:
  - sınav yapısı (seviye örneği olarak) ve görev türleri;
  - görev yazma şablonları;
  - veri modeli ve dosyalar;
  - puanlama bilgisinin biçimi;
  - değerlendirme hattının o beceriye özel kısmı;
  - yaşanan tuzaklar;
  - bir set için "bitti" kontrol listesi.
- [seviyeye-bagli-yerler.md](seviyeye-bagli-yerler.md) güncellenir.
