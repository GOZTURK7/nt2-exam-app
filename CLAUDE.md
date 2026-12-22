# NT2 Staatsexamen – Proje Bağlamı

## Proje Nedir
NT2 Staatsexamen Programma II (B2) sınav hazırlık uygulaması. Kişisel kullanım için yapıldı (sınav 25 Haziran 2026'da geçti); herkese açık ürüne dönüştürülecek, ama önce spreken modülü tamamlanacak (bkz. FAZ 0).

## Tech Stack
- **Frontend:** React 18 + Vite + TypeScript
- **Stil:** Tailwind CSS (cyberpunk tema — `cyber-yellow`, `cyber-blue`, `cyber-green` vs.)
- **State:** Zustand (`src/store/useProgressStore.ts`)
- **i18n:** react-i18next, diller: `tr` + `en` (`src/i18n/locales/`)
- **Audio:** MediaRecorder API + IndexedDB (`src/services/audioService.ts`, `src/hooks/useAudioRecorder.ts`)
- **İkonlar:** lucide-react (`LucideIcon` tipi kullan, `ComponentType<{size?:number}>` değil)

## Klasör Yapısı
```
src/
  components/
    home/          ← Ana sayfa (HomeScreen: Konuşma kartı, Bugün listesi, beceri kutuları)
    dashboard/     ← "Çalış" sekmesi (Dashboard.tsx: Bugünün dersi kartı, Deel alıştırması, kelimeler), AllDaysScreen (bütün dersler + plan + plan uyarısı), ders listesi (tarih etiketli), sınav tarihi kartı (canlı "yetişir/yetişmez")
    study/         ← StudyScreen (günün dersi: ① FlashcardTab ② WordTasks, günün kelime görevi yoksa ExamTab; alt çubukta sonraki adım), ExamTab (timer + kayıt), ExamSimulation ("Sınavlar" sekmesi + deneme setleri)
    more/          ← "Diğer" sekmesi (MoreScreen: ayarlar, sınav tarihi, erişim kodu, sınav konuları (TopicFrequency), puan/veri açıklaması; yöneticiye EvalTestPanel: puanlama test seti)
    layout/        ← AppBar (yalnızca uygulama adı), BottomNav (4 sekme)
    ui/            ← Paylaşılan UI bileşenleri (ScreenHeader: üstte açılan ekranların sabit başlığı + geri düğmesi)
  data/
    content.ts              ← ExamContent ana nesnesi (import hub)
    extracted-b2-spreken.ts ← B2 spreken: Word[] + Phrase[] (330 kelime)
    b2-spreken-sets.ts      ← Sınav seçim ekranındaki tam sınavlar, gösterim sırasıyla (uygulama + script'lerin tek kaynağı); Training setleri ayrı (`b2SprekenTrainingSets`, ekranda değil, görevleri Deel alıştırmasında; script'ler ikisini de görür)
    b2-spreken-sim.ts       ← Oefenexamen 1, Oefenexamen 2, Training Deel 3 görevleri
    b2-spreken-exam-tasks.ts← Examen 2021–2025 görevleri
    simMedia.ts             ← Üretilmiş resim/sesleri dosya adından görevlere bağlar (withMedia)
    deelPractice.ts         ← Deel alıştırması (0d): her Deel'in görev havuzu (bütün tam sınavlardan), görevin kaynağı ("Examen 2025 · 3"), karışık sıra
    b2-spreken-interlocutor.ts ← Karşı taraf replikleri (taskId → {text, voice, status: draft|approved})
    b2-spreken-scoring.ts   ← Görev başına puanlama bilgisi (taskId → şablon kort/P/A/M/T/L/lang + dil eylemi + öğeler, status: draft|approved) + puan → yetkinlik puanı tablosu; bkz. docs/spreken-rubric.md
    b2-spreken-word-tasks.ts← Kelime görevleri (günün dersinin konuşma adımı): Deel tipi (süreler sınavdaki gibi) + durum + 3–6 hedef kelime + resim tarifi ya da tablo + örnek cevap; hangi güne düştüğü kelimelerinden (`computeDays`)
    eval-test-set.ts        ← Puanlama test seti: beklenen puanı bilinen sabit cevaplar (yönetici aracı; bkz. docs/spreken-rubric.md §10)
    {level}-{skill}.ts      ← Yeni içerik dosyaları bu formatta eklenir
  hooks/           ← useAudioRecorder, useSetEval, useEvalAccess (kod geçerli mi, yönetici mi), useBackLayers (telefonun geri hareketi)
  i18n/locales/    ← en.json, tr.json
  lib/             ← tokens.ts (renk sabitleri), skills.ts (beceri başına ikon + renk sınıfları), wav.ts (kaydı 16 kHz mono WAV'a çevirir), lessonPlan.ts (derslerin takvim günü + tempo; bütün ekranların tek hesabı)
  services/        ← audioService.ts (IndexedDB), simRecordingService.ts, evalService.ts (değerlendirme istemcisi)
  store/           ← useProgressStore.ts
  types/           ← index.ts (tüm interface'ler)
  assets/sim/      ← Üretilmiş görev resimleri: {taskId}_{n}.webp
  assets/audio/    ← Üretilmiş sesler: {taskId}_instr.mp3 (görev metni), {taskId}_prompt.mp3 (replik)
  assets/logo.svg  ← Uygulama logosu: kitap + lale (sekme ikonu; üst çubukta `components/ui/Logo.tsx` ile satır içi, koyu temada lacivert kısımlar açık mavi). iPhone ana ekran ikonu `public/apple-touch-icon.png` bundan üretilir: `npm run icon:make`
  assets/home-canal.webp ← Ana sayfadaki kanal evleri + yel değirmeni resmi (kullanıcının ChatGPT çizimi, arka planı saydam; açık ve koyu temada aynı dosya). Kaynak `content-pipeline/inbox/home/home-canal.png` (git'e girmez) → `npm run home:picture`
api/               ← Vercel sunucu fonksiyonları (anahtarlar yalnızca burada, ortam değişkeninden): transcribe.ts, score.ts, access.ts (kod geçerli mi + yönetici mi; ücretli servis çağırmaz); _lib/ (rota değil): access.ts, rubric.ts (değerlendirici talimatı), phrases.ts (Azure kelime listesi), tasks.ts (ÜRETİLİR: `npm run score:data`). Kendi tsconfig.json'u var (NodeNext, göreli import'larda `.js`)
docs/              ← Tasarım dokümanları (spreken-rubric.md: değerlendirme rubriği, kaynaklarıyla)
scripts/           ← Tekrarlanan işler için script'ler (bkz. Medya Pipeline)
content-pipeline/
  images/          ← Set başına resim prompt listesi (.md) + kod eşlemesi (.codes.json)
  inbox/           ← (git'e girmez) İçe aktarılmayı bekleyen ham resim/ses dosyaları
.claude/
  commands/
    add-content.md ← /add-content slash command (içerik girişi için)
```

## Veri Modeli (src/types/index.ts)
```typescript
Word     { id, nl, translations: {tr, en}, context, examples?: string[], category, isConcreteWord }
Phrase   { id, nl, translations: {tr, en}, examples?: string[] }
ReadingText    { id, year, title, text, level, theme, questions? }
ReadingQuestion { id, question, type, options?, answer }
SkillContent   { words: Word[], phrases: Phrase[], texts?: ReadingText[] }
ExamContent    { version, B1: Record<Skill, SkillContent>, B2: Record<Skill, SkillContent> }
ProgramDay     { dayNumber, titleTranslations, examType, vocabulary, functionalPhrases, examTask }
ExamTask       { id, type, instructionTranslations: {nl,tr,en}, durationSeconds?, prepSeconds? }
```

## İçerik Durumu
| Level | Skill | Durum |
|-------|-------|-------|
| B2 | spreken | Kelime/kalıp tamam (330 kelime, 123 kalıp). Kelime görevleri **tamam** (2026-12-22): 85 görev, **330 kelimenin hepsi** (pilot 12 + parti 2: 13 + parti 3: 10 + parti 4: 12 + parti 5: 13 + parti 6: 12 + parti 7: 13), 88/88 resim (hepsi kontrol edildi), 15 tablo, 85 ses. 7 sınav seti / 91 görev: 140 resim, 84 replik, 175 ses **tamam** (`npm run content:check`); 84 repliğin hepsi onaylı (2026-12-22). Training Deel 3 (6 görev) sınav biçiminde yeniden yazıldı, Deel 3 alıştırmasında; 6 resim + 6 ses tamam |
| B2 | schrijven | Boş |
| B2 | lezen | Boş |
| B2 | luisteren | Boş |
| B1 | tümü | Boş |

## ExamTab Görev Sistemi (schedule.ts)
- Kategori → Deel tipi eşlemesi: DEEL1_CATS / DEEL2_CATS (diğerleri Deel 3)
- Deel 1 (situatie/instructie): prepSeconds=5, speakSeconds=20
- Deel 2 (deneyim/görüş/tavsiye, resimsiz): prepSeconds=15, speakSeconds=30
- Deel 3 (mening/overtuigen): prepSeconds=120, speakSeconds=120
- Geçici (2026-12-22): stok fotoğraf yok, süreler sınavdaki gibi. 2. aşamada (dal `word-tasks`) şablonların yerine günün kelimeleriyle kurulmuş görevler gelecek
- instructionTranslations: `{ nl, tr, en }` — nl sınav dili olarak gösterilir, lang çevirisi altında
- ExamTab'da "Kullanabileceğiniz kalıplar" collapsible bölümü mevcut

Yeni içerik eklemek için: `/add-content` slash command'ı kullan.

## ID Naming Kuralları
- Word: `w_{level}_{skill}_{NNN}` → `w_b2_sp_001`, `w_b1_lz_042`
- WordTask (kelime görevi): `wt_{level}_{skill}_{NNN}` → `wt_b2_sp_001`
- Phrase: `p_{level}_{skill}_{NNN}` → `p_b2_sw_005`
- ReadingText: `txt_{level}_{skill}_{year}_{NN}` → `txt_b1_lz_2017_01`
- Skill kısaltmaları: sp=spreken, lz=lezen, sw=schrijven, ls=luisteren

## isConcreteWord Kuralı
- `true`: fiziksel nesneler (giysi parçaları, aksesuarlar, vücut parçaları, güvenlik ekipmanı) + stres altında kaybolan özel fiiller: `stofzuigen`, `dweilen`
- `false`: soyut kavramlar, genel fiiller, bağlaçlar, söylem işaretleyicileri

## Önemli Teknik Detaylar
- **LucideIcon tipi:** `import type { LucideIcon } from 'lucide-react'` — `React.ComponentType<{size?:number}>` kullanma, TypeScript hatası verir
- **ExamTab timer:** rAF (requestAnimationFrame) bazlı, drift yok. `startRef` pattern ile prep→recording geçişi yapılır
- **Audio URL lifecycle:** `idbUrlRef` ile IDB URL'leri yönetilir, unmount'ta revoke edilir
- **Simülasyon kayıtları:** `src/services/simRecordingService.ts`.
  - IndexedDB `nt2-sim` → `recordings`; anahtar `{setKey}/{taskId}/{createdAt}`. Gün planı kayıtları (`audioService.ts`, `nt2-audio`) ayrı bir veritabanında.
  - Görev başına son 3 kayıt tutulur (`KEEP_PER_TASK`). Set değerlendirmesi her görevin en son kaydını kullanır: `latestSimRecordings(setKey)`.
  - `useAudioRecorder().stop()` kayıt bitince `{ blob, durationMs }` döndürür. `reset()` süren bir kaydı durdurup atar (geri tuşu mikrofonu kapatır, yarım kayıt yazılmaz).
  - Risk: iPhone Safari, siteye 7 gün girilmezse bu verileri silebilir (ana ekrana eklenmiş uygulamada silmez). Kalıcı çözüm FAZ 2'deki Supabase eşitlemesi.
- **Değerlendirme hattı (FAZ 0c):**
  - `POST /api/transcribe` (`api/transcribe.ts`): kontrol sırası erişim kodu (`x-access-code` başlığı, sabit süreli karşılaştırma) → Azure ayarı var mı → boyut (≤ 4,2 MB) → WAV formatı (16 kHz, mono, 16 bit) → süre (1–130 sn). Hepsi geçerse Azure Speech SDK sürekli tanıma (nl-NL, kelime zaman damgaları, referans metinsiz telaffuz değerlendirmesi). Log'a yalnızca kod sahibinin adı + süre yazılır.
  - Neden SDK: Azure'un kısa ses REST API'si telaffuz değerlendirmesini en çok 30 sn için yapıyor; Deel 3 120 sn. Fonksiyon süresi `vercel.json` → `functions` → 300 sn (Hobby üst sınırı).
  - Kelime listesi (phrase list, `api/_lib/phrases.ts`): istemci `x-task-id` gönderir. Azure'a ~190 kalıp verilir: görevin kendi kelimeleri (talimat, replik, resimler, tablo; en çok 60), sık kalıplar ve çalışma listesindeki kalıplar (`LEARNER_PHRASES`, `npm run score:data` üretir). Görev bilinmiyorsa sadece ortak kalıplar verilir, hata dönmez. Liste dilbilgisini düzeltmez, aksanlı söyleyişte doğru kelimeyi duymaya yardım eder. Gerekçe: "Het ziet er heel goed uit" → "Het Dieter heel goed".
  - İstemci: `evalService.transcribeRecording(rec)`. Kayıt tarayıcıda WAV'a çevrilir (`lib/wav.ts`; 2 dk ≈ 3,8 MB, Vercel'in 4,5 MB sınırının altında). Sonuç cihazda kayıt başına saklanır (IndexedDB `nt2-eval` → `transcripts`); sonucu olan kayıt bir daha gönderilmez, süren istek tekrar başlatılmaz, otomatik tekrar deneme yok.
  - Erişim kodu cihazda `localStorage` `nt2-eval-code`. Girmenin iki yolu: paneldeki gizli alan ya da kişiye özel link `https://nt2-exam-app.vercel.app/#kod=…` (# sonrası sunucuya gitmez; uygulama kodu kaydedip adres çubuğundan siler).
  - Build: `tsc -p api --noEmit` (sunucu tipleri) + `scripts/check-dist-secrets.mjs` (`dist/` içinde `sk-ant-` ya da ortamdaki anahtar/kod değerleri varsa build durur; değerleri yazdırmaz).
  - Bilgisayarda Azure'a ya da Claude'a gerçek istek atılmaz (anahtar yok); kontroller sahte istekle denenir, gerçek test Vercel preview'da.
  - `POST /api/score` (`api/score.ts`): istek yalnızca görev kimliği + model + dil + transkript taşır; görev verisi sunucuda (`api/_lib/tasks.ts`). Sıra: erişim kodu → anahtar var mı → boyut (≤ 64 KB) → istek biçimi → model izni → 3 kelimeden az konuşma varsa Claude'a gitmeden ön koşul 0.
    - **Varsayılan model Haiku.** Opus ve Sonnet yalnızca `EVAL_PREMIUM_HOLDERS`'ta adı olan kod sahiplerine açık (Vercel ortam değişkeni, tür Config, ör. `gokhan`). Değişken yoksa kimseye açık değil; istek 403 `model-not-allowed` döner. Paylaşılan bir kodla pahalı model çalıştırılamaz.
    - Claude'a giden metin Azure'un noktalamalı metni değil: sunucu (`spokenText`, `api/score.ts`) kelimelerden kurar. Noktalama ve büyük harf yok, sayılar yazıyla, 0,6 sn'den uzun duraklama "…". Gerekçe: Azure duraklamada cümleyi bitiriyor, Haiku iki yarımı bozuk cümle saydı. Ekranda gösterilen metin noktalamalı kalır.
    - Yanlış duyulan kelimeler: Azure kelime doğruluğu < 40 olan kelimeler (en çok 30) Claude'a `<unsure_words>` olarak gider. Talimat: yerinde anlamsız duran ve yerine sesçe benzer bir kalıp oturan kelime tanıma hatasıdır; dil puanını düşürmez (bkz. `docs/spreken-rubric.md` §9).
    - `RUBRIC_VERSION` (`api/_lib/rubricVersion.ts`, içe aktarma yok; uygulama da okur) her sonuca ve log'a yazılır. Talimat, şema ya da istek puanı değiştirebilecek biçimde değişince yükseltilir; kalibrasyon farklı talimatla alınmış puanları böyle ayırır. Eski sürümle alınmış puanın yanında "yeniden puanla" düğmesi **yalnızca yöneticiye** çıkar: aynı kayıt aynı modelle **sürüm başına en çok bir kez**, yalnızca dokunuşla puanlanır. "Seti değerlendir" de eski puanlı görevleri yalnızca yöneticide yeniden gönderir. Kullanıcı için eski puan olduğu gibi kalır (soluk gösterilmez); yeni puan isteyen görevi ya da sınavı yeniden yapar (kullanıcı kararı, 2026-12-21: "kullanıcı sınavını yapar, çıkan sonuca bakar, olmazsa sınavı baştan yapar"). Uygulama paketine talimat metni girmez, yalnızca sürüm numarası.
    - Claude puanlar: ön koşul, inhoud, woord- en zinsvorming, woordkeus (Deel 1) / woordenschat, coherentie (Deel 3). Cevap JSON şemasıyla zorunlu (`output_config.format`), `effort: medium`, `max_tokens` 8000, SDK otomatik tekrar denemesi kapalı (`maxRetries: 0`), sistem talimatı önbellekte (`cache_control`).
    - Opus ve Sonnet'te reddetme yedeği açık (`fallbacks: 'default'`, beta `server-side-fallback-2026-07-01`): güvenlik sınıflandırıcısı reddederse API aynı çağrıda önerdiği modelle yeniden dener. Haiku'da yok.
    - `uitspraak` (Azure telaffuz puanı → 80+ 3, 70+ 2, 60+ 1) ve `tempo` (dakikada 60+ kelime → 1) **geçici eşikler**; kalibrasyonla değişecek (`api/score.ts` başındaki sabitler). Süre kullanımı: son kelime, konuşma süresinin son 3 saniyesindeyse "süre tamamen kullanıldı".
    - Değerlendirici talimatı (`api/_lib/rubric.ts`) `docs/spreken-rubric.md`'nin kendi cümlelerimizle İngilizcesi; biri değişirse öbürü de değişir. Geri bildirim arayüz dilinde (tr/en).
    - Set değerlendirmesi görev başına ayrı çağrıyla yapılır, 13 görev tek isteğe konmaz. Tek istekte birçok örnek puanlatmak doğruluğu düşürüyor ve örneğin sıradaki yerine göre sonucu değiştirebiliyor (BatchPrompt, arXiv 2309.00384). Ayrı çağrıda her görev rubriğin tamamını ve yalnızca kendi cevabını görür. Ortak rubrik önbellekten okunduğu için tekrar maliyeti küçük.
    - İstemci: `evalService.scoreRecording(rec, transcript, model, lang)`; sonuç kayıt + model başına saklanır (IndexedDB `nt2-eval` → `scores`, sürüm 2). Aynı cevap her modelle bir kez puanlanabilir (kalibrasyon karşılaştırması). Panel: `ScorePanel.tsx`, yazıya dökme sonucunun altında; Haiku ile açılır, öteki modeller "Diğer modeller (kalibrasyon)" düğmesinin arkasında. Sonucun altında Azure'un emin olmadığı kelimeler gösterilir (yanlış duyma mı, dil hatası mı ayırt etmek için).
    - "Bu metin söylediğim değil" işareti: kullanıcı yazıya dökmeyi hatalı işaretleyebilir (`transcripts` kaydında `flagged`, yalnızca cihazda). İşaretli kayıt puanlanmaz; eski puanlar "güvenilir değil" uyarısıyla gösterilir. İşaret geri alınabilir.
  - **Set değerlendirmesi** (`src/services/setEvalService.ts`, `useSetEval`, kart `SetEvalCard.tsx`): "Seti değerlendir" tek dokunuşla her görevin en son kaydını yazıya döker ve Haiku ile puanlar.
    - Cihazda sonucu olan görev tekrar gönderilmez. Yazıya dökme sırayla (Azure F0 aynı anda bir istek), puanlama en çok 2 paralel. Otomatik tekrar deneme yok.
    - Çalışma modülde yaşar: ekrandan çıkılınca durmaz. Ekran açık tutulur (Wake Lock).
    - Ölümcül hata (kod yok/geçersiz, kota, Claude anahtarı/kredi) bütün turu durdurur. Biten görevler kalır; tekrar basınca kalanlar gider.
    - Kaydın kendi hatası (WAV'a çevrilemedi, 1 sn'den kısa, 130 sn'den uzun, bozuk ses) "yeniden kaydet" olarak işaretlenir. O kayıt bir daha gönderilmez, sayfa yenilense de (saklı sonuçtan okunur). 1 sn alt sınırı tarayıcıda da kontrol edilir.
    - Sonuç geçmişi: IndexedDB `nt2-eval` → `setResults` (sürüm 3). Aynı kayıtlarla yapılan tamamlama (tekrar deneme, yarım kalan tur) son satırın üstüne yazılır. Puanlanmış bir görevin yeni kaydı yeni satır açar.
    - Yetkinlik puanı (`estimatedScore`): sınavdaki gibi puanı olmayan görev 0 sayılır; toplam /132 tablodan çevrilir. Ekranda "kalan N görev 0 puan sayıldı" yazar. Telaffuzu ölçülmemiş görev varsa gösterilmez. Saklı eski sonuçlar için de görev listesinden hesaplanır.
  - **Sonuç ekranı** (`SetResultScreen.tsx`): toplam + tahmini yetkinlik puanı + geçme çizgisi (74/132), Deel toplamları, ölçüt başına puan ve en çok puan kaybedilen ölçüt (uitspraak/tempo hariç), görev listesi; görev açılınca yazıya döküm ve tam değerlendirme (ağ isteği yok). Set girişindeki görev satırlarında puan rozeti; açılan görevde değerlendirme paneli (eski kayıtlar da buradan değerlendirilir).
  - **Yönetici araçları (2026-12-21, dal `admin-eval`):** yönetici = `EVAL_PREMIUM_HOLDERS`'taki kod sahibi. `GET /api/access` kodun geçerli olup olmadığını ve yönetici olup olmadığını söyler (ücretli servis yok, log yok). Arayüz "Diğer modeller (kalibrasyon)" düğmesini ve Diğer → **Yönetici** bölümünü yalnızca yöneticiye gösterir; sunucu her çağrıda ayrıca kontrol eder (gizlemek tek koruma değil). Diğer sekmesi geçersiz kodu da gösterir.
    - **Puanlama test seti** (`src/data/eval-test-set.ts`, panel `EvalTestPanel.tsx`, yalnızca yöneticiye yüklenir): beklenen puanı bilinen sabit cevaplar, kayıt ve Azure olmadan doğrudan `/api/score`'a gider (`test: true`, log'da işaretli; telaffuz yok; kelime zamanları uydurulur: süre dolmuş ya da `endsEarly` ile yarıda). Model seçilir (Haiku 1× ≈ 0,03 $/tur; Sonnet/Opus önce onay sorar). Her vaka 1× (varsayılan) ya da 3× (yalnızca bir vakanın puanı turdan tura değişiyor gibiyse; masrafı üçe katlar), en çok 2 paralel, durdurulabilir; kod/kredi hatası turu durdurur. Son tur `localStorage` `nt2-evaltest-last`. "Kopyala" sohbete yapıştırılacak bir rapor verir (uyumsuz vakalar gerekçe ve hatalarıyla).
    - **Kural:** talimat ya da model değişikliği önce test setinde (preview'da) çalıştırılır, eski ve yeni sonuç karşılaştırılır; ancak iyileşme varsa ve kabul eşiği geçiliyorsa canlıya gider. Yeni bulunan her puanlama hatası sete vaka olarak eklenir. Test seti yalnızca puanlayıcıyı ölçer; Azure'un yanlış duyması kayıtlarla ayrıca denenir.
  - **Gelişim** (`ProgressCard.tsx`): Sınavlar sekmesinde (sınav seçim ekranı) "Gelişimim" kartı (değerlendirme yoksa gizli). Çizgi grafiği: her nokta bir set değerlendirmesinin tahmini yetkinlik puanı (250–750 ölçeği); dolu nokta bütün set, boş nokta bazı görevleri 0 sayılmış değerlendirme; kesikli çizgi B2 sınırı 500. Telaffuzu ölçülmemiş değerlendirme grafikte yok, listede var. Altındaki liste grafiğin tablo karşılığı; satır, o günkü sonucu açar. Set girişinde setin kendi geçmişi. Grafik rengi `--c-chart`: Konuşma moru (açık #7c3aed, koyu #8b5cf6; ikisi de dataviz doğrulayıcısından geçti). Ana sayfadaki Konuşma kartı aynı geçmişin son tahminini gösterir (grafiğin son noktası).
- **Deel alıştırması (0d, 2026-12-21, dal `deel-practice`):** Çalış → Deel alıştırması → Deel 1 (28 görev) / Deel 2 (56) / Deel 3 (13): 7 tam sınavın o Deel'deki bütün görevleri, Deel 3'te ayrıca Training Deel 3'ün 6 görevi; karışık sırayla.
  - `ExamSimulation` `practice` modunda açılır (App'te alt sekmeler gizli): görev akışı sınavla aynı (görev metni → replik → hazırlık → kayıt → yazıya dökme + puanlama paneli). Satırlarda ve görev başlığında Deel yerine görevin kaynağı yazar.
  - Kayıtlar `deel-1`/`deel-2`/`deel-3` anahtarıyla (`nt2-sim`), sınav setlerinden ayrı: alıştırma sınav ilerlemesini ve set değerlendirmesini değiştirmez. İlerleme `simProgress['deel-1']`, sıra `useProgressStore.practiceOrder` (cihazda; görev verisi değişirse yeni sıra). "Karıştır ve baştan başla" yeni sıra kurar. Sıra değişince (karıştırma ya da görev listesi değişti) ilerleme 0'dan başlar (`setPracticeOrder`): eski konum başka bir sırayı gösterirdi.
  - Set değerlendirmesi ve 500'lük tahmin yok: o tablo yalnızca 13 görevli tam sınav için (yeni varsayım kurulmadı). Görev başına puan aynı panelde, erişim koduyla, dokunuşla.
  - Training Deel 3 (canlıda, 2026-12-21): 6 görev sınav biçiminde (bkz. karar 2026-12-21 "Training Deel 3 sınav biçimine"). Satırda kaynak "Training Deel 3 · n"; bilgi kartı kaçının sınavlardan, kaçının ek alıştırma olduğunu yazar. Sunucu verisinde de var (`api/_lib/tasks.ts`, setKey `training-deel-3`).
- **Tema (2026-12-21):** renkler `src/index.css` değişkenlerinde, sınıf adları eski `cyber-*` önekini koruyor (her bileşen aynı değişkenleri okur). Açık: sayfa #F5F7FB, beyaz kart + yumuşak gölge (`shadow-card` = `--card-shadow`), lacivert yazı #1E2A4A. Koyu: lacivert #0E1A2E / kart #16263F (2026-12-21 paleti; önce gri #111827 / #1F2937). Beceri renkleri yalnızca küçük öğelerde: Konuşma mor, Yazma mavi, Okuma yeşil, Dinleme turuncu (`src/lib/skills.ts` → `SKILL_STYLE`). Ekranın ana düğmesi tek turuncu vurgu (ana sayfa resmindeki evin turuncusu #FCA434, lacivert yazı): `bg-cyber-accent text-cyber-onaccent`. Logonun mavisi `cyber-brand` (#124B91, zemini `cyber-brandsoft` #E8F1FF; koyu temada #8DB3EC) seviye rozetinde ve seçili alt sekmede. Uyarı rengi `cyber-warn` (açık #B91C1C, koyu #F87171): hata, en zayıf ölçüt, 500'ün altındaki puan, Durdur ve "tekrar" düğmeleri. Turuncu yalnızca ana düğme ve Dinleme becerisi (`cyber-orange`); "zayıf" anlamında turuncu kullanılmaz. Açık temada yazı renkleri beyaz üstünde en az 4,5:1 (amber/yeşil/turuncu -700 tonları). Daktilo yazı tipi, büyük harfli başlıklar ve 7–9 px yazılar kaldırıldı (en küçük yazı 10 px).
  - Görev ya da puanlama verisi değişince: `npm run score:data` (sunucu kopyasını yeniler). `npm run content:check` kopya eskiyse uyarır.
- **Zustand persist:** `useProgressStore` localStorage'a yazar
- **Kelime görevleri (2026-12-22, canlıda):** bir görev, hedef kelimelerinin çoğunun bulunduğu güne düşer (eşitlikte önceki gün); günde 5/15/30 kelimede her görev tam bir güne düşer (tarayıcıda denendi). Gün içinde sıra Deel 1 → 2 → 3 (sınavdaki gibi). Görevi olmayan günde eski şablon görev (`examTask`) kalır. Her görev bir Deel'e göre kurulur, süreler sınavdaki gibi (Deel 1 5/20 sn, Deel 2 15/30 sn, Deel 3 2/2 dk); örnek cevap süreye sığar (≈ 35 / 50 / 200 kelime). Her görevde bakılacak bir şey var: Deel 1–2'de hedef kelimeleri gösteren resim (kullanıcı ChatGPT'de üretir; gelene kadar tarifi kesikli kartta), Deel 3'te uygulamanın çizdiği tablo. Resme dokununca tam ekran, geri hareketi önce onu kapatır. Akış: Başla (görev metni sesli, "Atla") → hazırlık ("Hazırım") → kayıt ("Durdur") → kendini dinle + "Hangi kelimeleri kullandın?" + örnek cevap. Kayıt `nt2-audio` → `kelime/<taskId>` (görev başına en son kayıt); işaretler `useProgressStore.wordTaskUsed` (anahtar varsa görev yapılmış). Sunucuya istek yok
- **Geri hareketi + sabit başlıklar (2026-12-22):** üstte açılan ekranlar (ders, bütün dersler, tekrar, sözlük, Deel alıştırması, açık sınav seti) `App.tsx`'te sayılır; `useBackLayers(depth, closeTop)` açık ekran başına bir tarayıcı geçmişi kaydı tutar, geri hareketi en üsttekini kapatır. Ekran içi adımları olanlar (`StudyScreen` adım 2, `ExamSimulation` görev/sonuç/giriş, tam ekran resim) `useBackHandler` ile önce kendi geri adımını yapar (true döndürür). Bu ekranlarda uygulama çubuğu ve sekme çubuğu gizli; `ScreenHeader` `sticky top-0`. **`main` kaydırma kabı olmamalı** (`overflow-x-clip`, `overflow-y-auto` değil): yoksa sabit başlıklar yapışmaz

## Medya Pipeline (resim + ses)
Kural: veri dosyaları elle düzenlenmez; medya dosya adıyla görevlere bağlanır.
- `npm run content:check` → set başına resim, replik (taslak/onaylı) ve ses durumu
- `npm run images:prompts <set>` → `content-pipeline/images/<set>.md` (ChatGPT prompt listesi, kodlarıyla)
- Kullanıcı resimleri `content-pipeline/inbox/<set>/<kod>.png` olarak kaydeder (kod örn. `05b` = 5. görev, 2. resim)
- `npm run images:import <set>` → sharp ile 1200px webp'ye çevirip `src/assets/sim/{taskId}_{n}.webp` yazar
- `npm run images:review <set>` → `content-pipeline/review/<set>-<n>.png` ızgaraları (her satır bir görev, resimler sırayla, kodlu) + etiket listesi + kontrol listesi. **Bir set canlıya gitmeden önce her resim bu ızgaralarla kontrol edilir** (sadece yazılı ⚠ resimler değil): (1) resim kendi etiketindeki anı mı gösteriyor, seride sıra doğru mu, sonuç erken görünüyor mu; (2) yazı/rakamlar birebir mi; (3) gerçek logo/marka/amblem var mı; (4) seride karakter ve ortam tutarlı mı. Küçük kusur → `sharp` ile üstüne çizerek düzeltilir; büyük kusur → yeni ChatGPT sohbetinde yeniden üretim.
- **Prompt ilkesi:** görüntü modeli prompt'ta adı geçen her şeyi çizer, "çizme" demek işe yaramaz. Prompt'a yalnızca o resimde görünmesi gereken şey yazılır. Resim serilerinde görev durumu ve görev adı prompt'a girmez (bkz. karar: Resim serilerinde prompt'ta görev durumu yok).
- `src/data/simMedia.ts` bu dosyaları `import.meta.glob` ile bulur, picsum/SVG'nin yerine koyar
- Set anahtarları (`SimSet.key`): `examen-2025` … `examen-2021`, `oefenexamen-1`, `oefenexamen-2` (alıştırma seti, sınav ekranında yok: `training-deel-3`; bütün script'ler bunu da tanır). Kelime görevleri medya script'lerinde `kelime-gorevleri` (`getSet`; `loadSets`'te yok, çünkü puanlama ve sunucu kopyası yok): `images:prompts|images:import|images:review|audio:generate kelime-gorevleri`. Kelime görevi resim prompt'una durum cümlesi girmez (resim tarifi her şeyi söyler; "işteyken arıyorsunuz" ofis çizdirirdi). `content:check` kapsamayı yazar (kaç kelimenin görevi var, resim/tablo/ses, görevi olmayan ilk kelime; resmi ya da tablosu olmayan görev uyarı)
- `npm run audio:generate <set> [--force]` → edge-tts ile `src/assets/audio/` altına mp3 üretir. Sadece metni değişenleri yeniden üretir (`content-pipeline/audio/manifest.json`). Gerekli: `py -3 -m pip install --user edge-tts`
- Sesler: görev metni `nl-NL-ColetteNeural`, replik `f`=Fenna / `m`=Maarten. Bir ses bir metinde takılırsa script yedek sese geçer (Maarten → `nl-BE-ArnaudNeural`) ve bunu raporlar. Rapor "Yedek sesle üretilenler" derse cümleyi hafifçe değiştirip yeniden üret (Maarten bazı kısa soru cümlelerinde takılıyor; virgülle birleştirmek genelde çözüyor). Sağlayıcı değişimi = `generate-audio.mjs` içinde `synthesize()` + `VOICES`
- Simülasyon akışı (`ExamSimulation.tsx`): Başlat dokunuşu → `listening` (görev metni → replik, "Atla" butonu) → `preparing` → `recording` → `done` (replik yazılı gösterilir). Ses `beginTask()` ile dokunuş anında başlar (iOS şartı)

## Kararlar & Kontrol Noktaları
Her karar noktasında bu bölüm güncellenir (tarih + karar + neden).
- **2026-12-17 — Önce spreken tamamlanacak**, ürün fazları (FAZ 1+) ondan sonra.
- **2026-12-17 — Resimler:** önce ChatGPT'de elle pilot (`oefenexamen-2`, 16 resim). Stil tutarlıysa diğer setler; ürün aşamasında API ile toplu üretim düşünülebilir. Tek sabit stil prompt'u kullanılır (`scripts/media/export-image-prompts.mjs` → `STYLE`).
- **2026-12-17 — Yazılı resimler (⚠):** tahta/afiş/rakam içeren resimlerde yapay zekâ yazıyı bozabilir. Pilotta denenecek; bozuksa yazı uygulamada resmin üstüne konacak.
- **2026-12-17 — Ses:** ilk etapta kalite değil çalışırlık önemli → ücretsiz TTS (edge-tts, Azure ile aynı nl-NL sesler, hesap gerektirmez). Ürün aşamasında resmi Azure Speech veya ElevenLabs'e geçilecek; sağlayıcı tek script'te olduğu için geçiş kolay.
- **2026-12-17 — Karşı taraf repliği ("U hoort eerst de collega…")** verilerde yok; Claude taslak yazar (`status: 'draft'`), kullanıcı onaylar (`'approved'`). Deel 3'te (sunum) replik yok, gerçek sınavdaki gibi sadece talimat.
- **2026-12-17 — Resim pilotu sonucu (`oefenexamen-2`, 16/16):** ChatGPT Felemenkçe yazıları (tarih, saat, %, €) doğru üretti; önce/sonra resimleri tutarlı. → Yazıyı uygulamada üstüne koymaya gerek yok; diğer setler de ChatGPT + aynı prompt şablonuyla. 16 PNG (30 MB) → webp 1,3 MB.
- **2026-12-17 — Resim gösterimi:** küçük kartlarda yazı okunmuyordu → simülasyonda resme dokununca tam ekran; tek resim tam genişlikte. Zamanlayıcı tam ekranda da işler.
- **2026-12-17 — Yayın sırası:** bir set (resim + ses + replik) tamamen bitince main'e alınıp canlıda telefonda test edilir; yarım set canlıya gitmez.
- **2026-12-17 — Ses pilotu:** `oefenexamen-2` (13 görev metni + 12 replik, 2,2 MB). Tüm setler için tahmini ~16 MB; kabul edilebilir.
- **2026-12-17 — Çalışma yöntemi:** tekrarlanan mekanik işler → `scripts/` + `npm run` komutları; muhakeme gerektiren iş akışları → skill (`.claude/commands` dokundukça `.claude/skills`'e taşınır); alt ajanlar yalnızca büyük bağımsız işlerde. Büyük işler ayrı dalda, Vercel preview ile telefonda test → main.
- **2026-12-17 — Set isimlendirme standardı (kullanıcı kararı):** set adı Felemenkçe ve her arayüz dilinde aynı — `Examen {yıl}`, `Oefenexamen {n}`, `Training Deel {n}`. Grup başlıkları ve küçük tür etiketi çevrilir (`simulation.groups.*`, `simulation.kind.*` i18n anahtarları). Seçim ekranı sırası: gerçek sınavlar (yeniden eskiye) → deneme sınavları → bölüm çalışması. Her setin sabit `key`'i var; ilerleme (`simProgress[key]`), medya script'leri ve ileride sonuç geçmişi bu anahtarı kullanır. Eski adlar: Deneme 1 → Oefenexamen 1, Deneme 2 → Oefenexamen 2, Deel 3 Oefening → Training Deel 3.
- **2026-12-17 — Tablolar resim değil, uygulamada çizilir (canlıda kullanıcı onayladı):** `tableData` (11 görev) için resim üretilmez; `TaskTable.tsx` resimlerle aynı açık "kâğıt" görünümünde gösterir. Rakamlar birebir doğru kalır. `src/lib/parseTable.ts` üç biçimi tanır: Markdown tablo, "X: 5% (2014) → 40% (2024)" trend satırları (yıl sütunlu tabloya dönüşür), "Optie A: …" etiketli satırlar. Yeni tablo verisi bu biçimlerden biriyle yazılmalı.
- **2026-12-17 — Grafik görevlerinde tablo yok (kullanıcı kararı):** resim bir grafikse ve rakamlar resim tarifinde (`imageLabels`) varsa `tableData: null` — aynı bilgi iki kez gösterilmez (Examen 2023/2024/2025 #13). Tablo yalnızca resmi tamamlayan ek bilgi taşıyorsa kalır (Examen 2021/2022 #13: harita + plan ayrıntıları). Değerlendirmede (0c) grafik rakamları `imageLabels`'tan okunur.
- **2026-12-17 — Tamamlanan set onay beklemeden canlıya (kullanıcı kararı):** bir setin resimleri içe aktarılıp yazılı resimler kontrol edildiyse ve build geçiyorsa Claude dalı main ile birleştirip push'lar; kullanıcı telefonda test eder. (Kod/özellik değişiklikleri için bu otomatik onay geçerli değil.)
- **2026-12-17 — Paralel çalışma düzeni (kullanıcı kararı):** prompt listeleri (md) önce hazır olur, kullanıcı hiç beklemeden setleri art arda üretir; Claude replik + sesleri hep bir set önden hazırlar. Sabit sıra: `examen-2024` → `examen-2023` → `examen-2022` → `examen-2021` → `oefenexamen-1`. Dallar bu sırayla zincirli (her set dalı bir öncekinin üstünde) → setler bu sırayla canlıya gider; sıra değişirse dallar yeniden düzenlenir. Bir set canlıya çıkınca kalan zincir tek komutla taşınır: `git rebase --update-refs <canlıya-giden-dal> <zincirin-ucu>`. CLAUDE.md ilerleme notları zincirin ucundaki dala yazılır (çakışma olmasın diye).
- **2026-12-17 — Sınav seçim ekranında sadece tam sınavlar (kullanıcı kararı):** Examen + Oefenexamen (13 görevli, Deel 1-2-3). Tek bölümlük "Training Deel 3" (6 ekstra Deel 3 görevi) ekrandan kaldırıldı; verisi `b2-spreken-sim.ts`'de duruyor, ileride "bölüm bazında alıştırma" moduna (FAZ 0d) girecek. Resim/ses işi bu set için şimdilik yok.
- **2026-12-17 — `oefenexamen-2` (eski adı Deneme 2) canlıda test edildi, her şey çalışıyor** (ses akışı, tam ekran resim, kayıt). Pilot yöntemi tüm setlere uygulanacak.
- **2026-12-17 — Spreken sırası (kullanıcı kararı):** (1) set isimlendirme standardı + isimlerin dil değişiminde çevrilmesi → (2) kalan tüm setlerin resim/replik/sesleri → (3) değerlendirme sistemi. Ürün fazları (Supabase, auth) bunlardan sonra.
- **2026-12-17 — Değerlendirme sistemi (FAZ 0c) kapsamı:** resmi Spreken II (B2) beoordelingscriteria'sı DUO/CvTE kaynaklarından alınır; adayın kayıtları bu kritere göre puanlanır; sonuç (puan + kriter bazında geri bildirim) adaya gösterilir ve gelişimini görebilmesi için geçmişiyle saklanır. Bu iş, yol haritasındaki FAZ 3'ün (AI feedback) spreken kısmını öne çeker.
  - Teknik not: konuşmayı değerlendirmek için transkript + rubrik değerlendirmesi gerekir (ücretli API). API anahtarı tarayıcıda tutulamaz → küçük bir sunucu fonksiyonu (Vercel Functions) gerekir. Sonuçlar önce cihazda saklanır (IndexedDB/localStorage), Supabase gelince oraya taşınır.
  - Yapay zekâ puanı resmi puan değil, tahmindir; model cevapları ve örnek kayıtlarla kalibre edilmeli ve arayüzde böyle belirtilmeli.
  - Ön koşul: simülasyon kayıtları set+görev bazında cihazda saklanır (2026-12-17, bkz. Önemli Teknik Detaylar → Simülasyon kayıtları).
- **2026-12-17 — Diğer beceriler:** spreken değerlendirmesinde kurulan rubrik + yapay zekâ altyapısı schrijven'de doğrudan tekrar kullanılır. Luisteren ve lezen çoktan seçmeli olduğu için otomatik doğru/yanlış puanlama yeterli (yapay zekâ gerekmez); oradan sadece puan geçmişi/gelişim ekranı tekrar kullanılır.
- **2026-12-17 — Resimlerde gerçek logo yok (kullanıcı kararı):** ChatGPT Examen 2022 #6'nın üç resmine de gerçek UNICEF logosunu (yelek 6a/6b/6c + sertifika 6c) çizmişti → hepsi sade kalp ikonuyla değiştirildi (resmi yeniden ürettirmeden, `sharp` ile: logo pikselleri yelek rengine boyanıp kalp çizildi). Gerekçe: kişisel kullanımda önemsiz; ürün aşamasında başka kurumun tescilli logosu, o kurum uygulamayı destekliyormuş izlenimi + marka sorunu yaratır. Görev metni zaten ürün öncesi yeniden yazılacağı için bu iş ertelenebilirdi; kullanıcı set tutarlı olsun diye şimdi düzeltilmesini seçti. Ortak stil prompt'una (`STYLE`) "gerçek logo/amblem yok, gerekirse genel ikon" kuralı eklendi, tüm prompt listeleri yenilendi. Aynı yöntemle Examen 2022 #8b'de olumsuz özelliğin ("Geen extra's") yanındaki yeşil tik kırmızı ✗ yapıldı. Küçük resim kusurları için önce bu yol denenir; olmazsa ChatGPT'de yeniden üretilir. Kontrol artık sadece yazılı (⚠) resimlerle sınırlı değil: setin tüm resimleri ızgara hâlinde (12'şerli) taranır, logo/marka ve sahne uyumu bakılır.
- **2026-12-17 — Resim serilerinde prompt'ta görev durumu yok:** Oefenexamen 1 #7'de (Lekkage fiets) ChatGPT "Picture" yerine görev durumunu (iki komşunun bisiklet başında konuşması) çizdi; hikâye sırası bozuldu. İlk çözüm (durumu "context only, bunu çizme" diye işaretlemek) işe yaramadı: görüntü modelleri olumsuz cümleyi dinlemez, anılan şeyi çizer. Durum cümlesi çıkarılınca hikâye düzeldi ama görev adı ("Lekkage fiets" = patlak lastik) 1. resimde lastiği yine patlak çizdirdi. Kalıcı çözüm: birden fazla resimli görevlerde prompt'a ne durum ne görev adı girer; sadece "Picture i of n in a short picture story. Show only this moment" + resmin etiketi. Tek resimlilerde durum kalır. Yeniden üretim **yeni sohbette** yapılır (eski resimler yenilerini kendine benzetir); tek bir resmin küçük düzeltmesi ise aynı sohbette "aynısını yap ama …" diye istenir. Kontrol `npm run images:review` ile her resim için yapılır. Canlı setler bu gözle tarandı: sorun yok; küçük kusurlar (isteğe bağlı): Examen 2024 09a (adam 1. resimde zaten telefonda), Examen 2025 07c (bewoner kuryeye benziyor).
- **2026-12-17 — Spreken rubriği (0c araştırması):** `docs/spreken-rubric.md`. Resmî kaynak: Regeling beoordelingsnormen Staatsexamen Nt2 (Stcrt. 2022, 408, Bijlage 2).
  - Ön koşul ("is de uiting te beoordelen?") ve ölçütler: kısa görev 0–2, orta görev en çok 9–13, uzun görev en çok 16. Özel kurallar resmî metinden aynen alındı (A kısmı).
  - ~~Puan tanımlarını ERK B2'den biz yazdık; kısa görevde düşük olan sayılır; set 128; geçti/kaldı gösterilmez~~ → aşağıdaki karar bunların yerine geçti.
- **2026-12-17 — Bütün setler 2025 resmî modeliyle puanlanır (kullanıcı kararı):** Kullanıcı CvTE'nin *Openbaar examen 2025 Spreken II — Beoordelingsmodel*'ini getirdi. Bu belge görev bazında puan tanımlarını ve puan → yetkinlik puanı tablosunu içeriyor; araştırmada "yayımlanmıyor" sanmıştık. Rubrik bu modele göre yeniden yazıldı (`docs/spreken-rubric.md`).
  - Kısa görev: `inhoud` + `woord- en zinsvorming` + `woordkeus` ayrı ayrı 0/1 → en çok 3. Önceki "düşük olanı say" kararı kalktı.
  - Orta görev 13, uzun görev 16 → set en çok **132**, 2025 ile aynı.
  - ~~Orta görevde `inhoud` üç şablondan biriyle puanlanır (P/A/M); toplam 2025 tablosuyla çevrilir (73/132)~~ → aşağıdaki "ortak model" kararı geçerli.
  - `uitspraak` ölçülmüyorsa yetkinlik puanı gösterilmez.
  - Bizim Examen 2025 görevlerimiz orijinalin yeniden yazılmış hâli ve bazılarında dil eylemi farklı (#5, #8, #13). Bu yüzden resmî görev şemaları kopyalanmaz: görev bilgisi (tip + dil eylemi + öğeler) bizim talimatımıza göre yazılır. Taslağı Claude yazar, kullanıcı bir kez onaylar.
  - PDF repoda değil (CvTE telifi; yalnızca kişisel çalışma). Yerel kopya `content-pipeline/sources/` altında, git'e girmez.
  - Talimat ne istiyorsa tam puan için o aranır (kullanıcı kararı): "twee argumenten/redenen" diyorsa iki.
    - Eksik kalınca puanın ne kadar düşeceği şablona göre (bkz. ortak model kararı).
    - Talimat sayı söylemiyorsa ve gerekçeli görüş istiyorsa M tipi: tek gerekçe yeter.
  - `tempo` zaman damgalarından hesaplanır. `uitspraak` transkriptten ölçülemez: sesi dinleyen model ya da telaffuz servisi gelene kadar "değerlendirilmedi" gösterilir.
  - Transkript birebir olmalı: konuşma tanıma hataları düzeltirse puan yanlış yükselir.
  - 7 setin süreleri sınavla birebir aynı (4×5/20 sn, 8×15/30 sn, 1×2/2 dk).
- **2026-12-17 — Ortak puanlama modeli: 2023 + 2024 + 2025 (kullanıcı isteği: "kendi modelimizi oluşturup her sınava uygulayalım"):** Kullanıcı 2024 ve 2023 modellerini de getirdi (2022'yi de getirebilir, gerekmiyor). `docs/spreken-rubric.md` bu üç modelden çıkarılan tek modele göre yeniden yazıldı.
  - Puan yapısı, ölçüt tanımları ve hata kategorileri üç yılda aynı. 2023'te bazı ölçütler atlanmış (126); biz hep hepsini kullanıyoruz (132).
  - Deel 2 `inhoud` şablonları (her biri resmî bir göreve dayanıyor):
    - P = resimler
    - A = sayılan birim + zorunlu eş (`requires`, ör. görüş + gerekçe; eşi yoksa en çok 1)
    - M = tek gerekçe yeter
    - T = iki ayrı eylem, ikisi de zorunlu; eksikse 1, süre kuralı yok (2024 #6)
    - L = sayılı şeyleri sıralamak; eksikse 1, hepsi varsa bile tam puan için süre dolmalı (2023 #11)
  - **Deel 1 katı (değişti):** istenen her parça/gerekçe yoksa `inhoud` 0. Süre kullanımı kısa görevde sayılmaz. Kanıt: resmî 2024 #1 ("uitleg **en** oplossing"); hiçbir kısa görev şemasında süre kuralı yok. Önceki "süre dolarken konuşuyorduysa 1" çıkarımı kalktı.
  - Deel 1 ek notları: seçim gerekçesiyle açık bırakılabilir (2023 #1); rica/ikna görevlerinde kaba cevap 0 (2023 #3, görev bilgisine `nb` olarak).
  - Puan → yetkinlik puanı: 2024 ve 2025 tablolarının ortalaması; geçme sınırı **74/132** (resmî: 2023 67/126, 2024 75/132, 2025 73/132). Kodda `vaardigheidsscoreTable`.
  - Kullanıcı onayladı (2026-12-17): katı Deel 1, 74/132 sınırı, Examen 2024 görev bilgisi (`approved`).
- **2026-12-17 — Değerlendirme servisleri + maliyet koruması (kullanıcı kararı):** Azure Speech (yazıya dökme + telaffuz; nl-NL telaffuz değerlendirmesi referans metinsiz çalışıyor, doğruluk + akıcılık veriyor, tonlama yalnızca en-US) + Claude (rubrik puanlaması; Claude API ses almıyor). Model (Opus/Sonnet/Haiku) kalibrasyonla seçilecek: aynı kayıtlar üç modele puanlatılır, kullanıcının değerlendirmesiyle karşılaştırılır.
  - Kullanıcı şartı: link paylaşılıp kullanan sayısı artsa da kullanıcıya ek maliyet çıkmamalı. Üç katman:
    1. **Para tavanı (kesin):** Claude ön ödemeli kredi, otomatik yükleme KAPALI → en kötü durum yüklenen tutar; kredi bitince değerlendirme durur, fatura çıkmaz. Azure kaynağı yalnızca **F0 (ücretsiz)** katmanında → ücret çıkaramaz, kota dolunca durur. Vercel Hobby zaten aşım ücreti almaz.
    2. **Erişim kodu:** değerlendirme düğmesi yalnızca geçerli erişim koduyla çalışır; sunucu kodu kontrol eder (`EVAL_ACCESS_CODES`, Vercel ortam değişkeni). Kodu olmayan simülasyonu ve kayıtları ücretsiz kullanır, değerlendirmeyi kullanamaz.
    3. Anahtarlar yalnızca Vercel ortam değişkeninde (2026-12-19: bilgisayarda `.env.local` da yok, bkz. aşağıdaki karar); sohbete yapıştırılmaz, tarayıcıya gitmez.
  - Ürün aşaması için not (5 €/ay × 1000 kullanıcı hesabı): KDV ve %15 mağaza payı sonrası kullanıcı başına ~3,50 €/ay. Deneme başı maliyet ~Opus 0,80 / Sonnet 0,50 / Haiku 0,22 € (Azure ücretli). Kâra geçmek için kullanıcı başına ayda en çok ~4 / ~7 / ~16 deneme → sınırsız Opus zarar. Gerekenler: kalibrasyonla ucuz model, aylık değerlendirme sınırı (ek paket), kısa geri bildirim, Batch API (Claude %50), fiyatı yeniden düşünmek (8–10 € ya da sınav paketi). Ticari kullanımda Vercel Pro gerekir.
- **2026-12-19 — Maliyet koruması açık kontrolü yapıldı, plan onaylandı (kullanıcı kararı):** Claude'a 5 $ kredi; Azure F0 ve Vercel Hobby ücretsiz. Para açığı yok: en kötü durum 5 $. Kontrolde bulunan ek kurallar:
  - **Anahtar bilgisayarda durmaz.** Ortam değişkeni ya da `.env.local` olarak bulunursa Claude Code onu kullanıp krediden harcayabilir. Testler Vercel preview'da yapılır.
  - **`VITE_` önekli değişken yok.** Vite bu değişkenleri tarayıcı koduna gömer. Build sonrası `dist/` içinde `sk-ant-` aranır; bulunursa build durur.
  - **Aynı kayıt iki kez değerlendirilmez:** sonuç kayıt bazında saklanır, istek sürerken düğme kilitlenir, otomatik tekrar deneme yok.
  - **Kodsuz istek hiçbir iş yapılmadan reddedilir.** Vercel Hobby aşımda ücret almaz ama projeyi ~30 gün durdurabilir. Ses yüklemesi Vercel'in 4,5 MB sınırıyla zaten sınırlı.
  - **Kişiye özel erişim kodu** (`EVAL_ACCESS_CODES` = `isim:kod,isim:kod`, kod = `[guid]::NewGuid().ToString('N')`): kodu sızan tek kişi iptal edilir.
  - Kod başına günlük sınır şimdilik yok (depolama hesabı ister, para tavanı zaten sabit); bir kod sızarsa eklenir.
  - Azure bütçe uyarısı kuruldu (2026-12-19): `bir_euro_uyari`, aylık 1, gerçek maliyet %100 → e-posta. Uyarı sadece haber verir, durdurmaz.
  - Kurulum (2026-12-19): Claude Console'da 5 $ kredi, otomatik yükleme kapalı, organizasyon + `nt2-exam-app` çalışma alanı aylık sınırı 5 $. Kredi eklenirse aylık sınır da yükseltilmeli. API anahtarı `nt2-exam-app-vercel` yalnızca bu çalışma alanında çalışıyor. **Son kullanma tarihi 2027-03-19:** öncesinde yeni anahtar oluşturulup Vercel'de değiştirilir, yoksa değerlendirme durur.
  - Azure Speech kaynağı (2026-12-19): `nt2-exam-speech`, kaynak grubu `nt2-exam-app`, **North Europe** (`northeurope`), **Free F0**. West Europe yeni müşteri almıyordu (`RequestDisallowedByAzure`).
  - **Azure ücretsiz deneme 2026-12-19'da başladı → ~2027-01-18'de abonelik kendiliğinden kapanır** (para çekilmez, ses kısmı durur). O tarihten önce kullanıcıya hatırlat. Karar: "kullandıkça öde"ye yükseltmek (F0 ücretsiz kalır; aynı gün 1 €'luk bütçe uyarısı kurulur) ya da ses kısmını bırakıp başka yol. Kullanıcıya telefon takvimine hatırlatıcı koyması önerildi (2027-01-14 Azure, 2027-03-15 Claude anahtarı).
    - Uygulama içinde kota sayacı gerekmez (kullanıcı sordu, 2026-12-19). F0 kaynağın katmanıdır, aboneliğin değil; yükseltme onu değiştirmez. Aylık kota dolunca Azure istekleri reddeder, ücret çıkmaz. Uygulama "kota dolmuş olabilir" gösterir; yalnızca yazıya dökme durur, simülasyon ve kayıt çalışır.
    - Yükseltme günü kontrol: (1) portalda `nt2-exam-speech` → Pricing tier hâlâ **Free F0**; (2) `bir_euro_uyari` bütçe uyarısı yerinde (asıl risk aynı aboneliğe yanlışlıkla açılan ücretli başka bir kaynak).
  - Kullanıcının endişesi: Claude Code başka projelerde hesaplarına girip ücretli bir şey açar mı? Kontrol (2026-12-19): bu bilgisayarda `az`, `ant`, `vercel`, `gcloud`, `aws` kurulu değil, `.azure` yok, ortamda API anahtarı yok. Claude'un bulut hesaplarına erişimi yok. Erişim ancak bu bilgisayarda bir bulut aracına giriş yapılırsa, Claude'a tarayıcı kontrolü verilirse ya da bilgisayara anahtar konursa açılır; bunların hiçbiri yapılmaz. **Ek kilit (kullanıcı onayı, 2026-12-19):** `~/.claude/settings.json` → `permissions.deny`: `az`, `ant`, `vercel` (Bash + PowerShell), `npx vercel`, `npm … vercel`, Azure CLI kurulumu. Bütün projelerde geçerli, test edildi. Vercel'e komut satırından gerek yok: değişkenler panelden girilir, yayın git push ile olur.
- **2026-12-19 — Puanlama modeli: varsayılan Haiku 5.5 (kullanıcı ölçütü):** "Haiku'nun kalitesi Opus'tan pek farklı değilse fazla para vermeye gerek yok." İlk iki testte (Examen 2025 #1 ve #13) toplamlar aynıydı (Deel 1 üçü de 0/3; Deel 3 Opus 10, Sonnet 11, Haiku 10 /16). Haiku Opus'un yaklaşık 1/25'i fiyatına (tam set ~0,03 $). Kullanıcı 13 görevin hepsini kalibrasyon için yapamıyor → karar eldeki veriyle verildi, kullanım verisi geldikçe güncellenecek. Opus/Sonnet kalibrasyon için açık kalır ama yalnızca izinli kod sahiplerine (`EVAL_PREMIUM_HOLDERS`).
- **2026-12-19 — Kayıtların ve sonuçların merkezi saklanması ertelendi (kullanıcı kararı):** "belki bir iki sene sonra, uygulama başarılı olursa" bir veritabanı kurulup veriler orada toplanır ve değerlendirme bu veriyle iyileştirilir. Şimdilik her şey cihazda; dışa aktarma düğmesi de yok.
- **2026-12-19 — Yanlış duyulan kelimeye karşı üç önlem:** "Het ziet er heel goed uit" Azure'da "Het Dieter heel goed" çıktı ve üç model de bunu dil hatası saydı. (1) Azure'a görev başına kelime listesi; (2) Claude'a Azure'un emin olmadığı kelimeler + "tanıma hatası adayın hatası değildir" kuralı; (3) kullanıcının "Bu metin söylediğim değil" işareti (işaretli kayıt puanlanmaz). Bunlar birebir yazıya dökme testinde kontrol edilecek. Kelime listesi, adayın hatalı kalıbını doğru kalıba çevirmemeli.
- **2026-12-20 — Resim tarifi kontrol listesi değil (ilk gerçek testlerden):** Examen 2025 #1 ve #2'nin iki denemesi Haiku'da 0/3 aldı. İnceleme: iki cevap da gerçekten zayıftı (#1 odayı anlatmıyor; #2'de sırt egzersizi anlatılmamış → katı Deel 1 kuralıyla `inhoud` 0 doğru). Ama iki kusur bulundu: (1) Haiku resim tarifindeki dört ayrıntıyı (#1: kahve köşesi, masa, pano, pencere) zorunlu madde yaptı; katı kuralla birleşince iyi ama pencereyi söylemeyen bir tarif de 0 alırdı. Resmî 2025 #1 yalnızca "duidelijke beschrijving" istiyor. Düzeltme: zorunlu olan yalnızca görev bilgisinde sayılanlar; tarif ana şeyleri ve yerlerini vermeli, her ayrıntıyı değil. (2) Haiku yanlış duyma kuralını uygulamadı ("Oh ho je arm" = büyük olasılıkla "omhoog je armen"; "road rasters" = "roosters"); talimata bu örnekler eklendi. `RUBRIC_VERSION` 2026-12-20.1. Asıl kontrol: model cevabını sesli okuyup puanlatmak; iyi bir cevap 3/3'e yakın almalı.
- **2026-12-20 — Kontrol testi: duraksama hata değil, Claude noktalamayı görmez:** Kullanıcı model cevabını okudu, Haiku 2/3 verdi.
  - Azure "en er is ook een groot raam"ı "en Er is ook. Een groot raam" diye böldü; Haiku iki yarımı kategori 2 hatası saydı.
  - Kendi #2 cevabında doğru ve tam talimatın önündeki bocalama kategori 2 sayıldı (1/3).
  - Düzeltme (1): Claude'a noktalamasız metin, duraklama "…".
  - Düzeltme (2): yeniden başlama ve kendini düzeltme hata değil; adayın vardığı son hâl değerlendirilir; konuşmaya özgü fiilsiz kısa ifadeler hata değil (gerekçe: CvTE B2 tanımı "kleine afwijkingen worden vaak hersteld"; resmî modellerde aksine kural yok).
  - Katı kalan: düzeltilmeden bırakılan tek kategori 2 hatası Deel 1'de yine 0.
  - **Kullanıcı onayladı (2026-12-20):** "yeniden başlayıp düzeltiyorsa ve içerik kurallara uygunsa, baştaki, ortadaki ya da sondaki bocalamadan puan kırmak mantıklı değil." Kural cevabın her yerindeki bocalamaya uygulanır.
  - Madde listesi olmayan Deel 1 görevinde istekte "yalnızca dil eylemi" yazıyor; Haiku yine de resim ayrıntılarından satır yapıyordu.
  - Açık: Azure "hoofd strekken"i "hoofd trekken" duymuş olabilir. Görevin kelime listesinde yalnızca "gestrekt" var. Model cevabının kelimelerini listeye eklemek yardım eder ama adayın gerçek kelime hatasını gizleyebilir; birebir yazıya dökme testinden sonra karar verilecek.
  - `RUBRIC_VERSION` 2026-12-20.2.
- **2026-12-20 — Kalibrasyon park edildi (kullanıcı kararı):** "Bu değerlendirme sistemi bu kalibrasyonla şimdilik iş görür"; uygulamanın geri kalanına geçilir, kalibrasyona 3–6 ay sonra dönülebilir. Son durum: Haiku 5.5, talimat 2026-12-20.3 (bu sürüm denenmedi). Test günlüğü, tekrar kullanılabilir test metinleri, Azure/Haiku bulguları ve sıralı devam planı `docs/spreken-rubric.md` §10'da.
- **2026-12-20 — Sonuç ekranı + geçmiş (kullanıcı onayı: "evet başla güzel görünüyor"):** dal `results-screen`. (1) tek dokunuşla set değerlendirmesi, (2) sonuç ekranı, (3) görev listesinde puanlar + açılan görevde değerlendirme paneli, (4) set geçmişi + "Gelişimim" grafiği, (5) "test" etiketleri kaldırıldı. Preview'da kullanıcı testi → onayla main.
  - İlk preview testi (kullanıcı): puan yüzde ve 80/119 olarak görünüyordu, gerçek sınavdaki 500'lü ölçek yoktu (1 görevin kaydı eksikti, tahmin yalnızca tam sette çıkıyordu). Düzeltme: yetkinlik puanı her zaman gösterilir, grafik bu ölçekte; sonuç ekranında yetkinlik puanı büyük, ham puan yanında.
  - **Eksik görev 0 sayılır (kullanıcı kararı, 2026-12-20):** Claude önce kendi başına "setin üçte ikisi değerlendirildiyse eksikleri aynı oranda say" kuralını koymuştu (eşik keyfi, kaynağı yok). Kullanıcı sınavdaki kuralı seçti: cevapsız görev 0 puan. Gerekçe: denemeler hep aynı yapıda (3 Deel, 13 görev), "az görevli deneme" diye bir şey yok. Bir sonraki benzer kararda (tahmin, eşik, varsayım) önce kullanıcıya sorulur.
  - Tek veri noktası: kullanıcı gerçek sınavı 529 ile geçti; uygulamadaki ilk set denemesi (12/13 görev) 80/132 → ≈ 511 (eksik görev 0). Kullanıcı modeli makul buldu.
  - Dikkat: aynı denemede 80 puanın 32'si `uitspraak` (24/24) ve `tempo`dan (8/8). Bunların eşikleri geçici ve cömert; Claude'un puanladığı ölçütlerde oran %55 (48/87). Bu oranla toplam ≈ 66/132 → ≈ 488 olurdu, yani geçti/kaldı bu eşiklere bağlı. Eşik ayarı kalibrasyon planında (`docs/spreken-rubric.md` §10.4 madde 4).
- **2026-12-21 — Yeni tasarım (kullanıcı kararı, dal `redesign`):** kullanıcı ChatGPT'ye yaptırdığı sakin tasarımı (yumuşak kartlar, beceri başına soluk renk, tek sarı vurgu) uygulamaya geçirmek istedi. Kararlar:
  - **4 sekme:** Ana sayfa / Çalış / Sınavlar / Diğer. Tasarımdaki 5 sekmeyi (ayrı "Oefenen") kullanıcı sordu; Claude önce 5'i önermiş, sonra "Çalış ile Alıştırma arasındaki sınır bulanık" diye 4'ü önerdi, kullanıcı onayladı. Ayrım: Çalış puansız (kelimeler + günlük program + Deel alıştırması), Sınavlar tam sınav ve puanlı. 0d'nin Deel alıştırması Çalış'ın içine gelir.
  - Üst çubukta yalnızca uygulama adı; dil, tema, seviye, sınav tarihi ve erişim kodu Diğer'de.
  - İçeriği olmayan beceriler (Yazma, Okuma, Dinleme) soluk kutu + "yakında"; tasarımdaki uydurma yüzdeler kullanılmadı.
  - Ana sayfadaki Konuşma kartı **son değerlendirmenin** tahmini puanını gösterir (ortalama ya da en iyi değil; yeni kural yok).
  - Sonuç ekranında ölçütler **puan** olarak kalır (yüzde değil).
  - Gelişim grafiği deneme başına kalır (tasarımdaki ay ekseni yeni bir ortalama kuralı olurdu).
  - Zil ve profil ikonu yok (karşılığı yok); kanal evleri çizimi şimdilik yok (2026-12-21'de eklendi, aşağıya bkz.).
- **2026-12-21 — Canlıda okuma testi + yönetici test seti (kullanıcı kararı, dal `admin-eval`):** kullanıcı Examen 2025'i canlıda Claude'un yazdığı eksiksiz metinleri okuyarak yaptı: 106/132 ≈ 557 (12/13; #6 yanlışlıkla atlandı). İçerik 28/28. Deel 1'de üç görev doğru metne rağmen puan kaybetti: Haiku iki doğru yapıyı hata saydı ("links is een koffiehoek": *er* isteğe bağlı; "dan de rug leun achterover": konu + emir kipi), Azure iki kelimeyi emin görünerek yanlış duydu ("houd" → "gaat", "wat ze" → "wat is de"; kullanıcı kaydı dinleyerek doğruladı). Ayrıntılar `docs/spreken-rubric.md` §10.1 test 7. Kullanıcı: model karşılaştırması kullanıcılara açık olmamalı, "admin ekranında ben yapabilmeliyim"; testler kayıt almakla çok vakit alıyor. Karar: yönetici kontrolü + gizli kalibrasyon düğmesi + sabit test seti (profesyonel "eval" yöntemi), ardından talimat düzeltmesi test setinde eski/yeni karşılaştırılarak.
- **2026-12-21 — Puanlamada kabul edilebilirlik eşiği (kullanıcı kararı):** amaç yüzde yüz değil, insan değerlendiriciye yakın sonuç. Kullanıcının gerekçesi: gerçek sınavda iki kişi dinler, geçti/kaldı kararında ayrılırlarsa üçüncüsü dinler; insanlar da her zaman aynı puanı vermez, mükemmeliyetçilik işi yerinde saydırır. Ama uygulamada sürekli 520 alıp sınavda 495'le kalmak (≈ 15 ham puan yukarı sapma) olmamalı.
  - **Puanlayıcı (test seti, Haiku 1×):** vakaların en az %90'ı uyumlu (27'de en az 25) **ve** bilerek hata konmuş vakaların hepsinde hata yakalanmış. Aşağı yönlü hata (fazla sıkı) kabul edilebilir, yukarı yönlü hata (fazla hoşgörülü) değil. Taban (2026-12-20.3) 25/27, kaçan ikisi aşağı yönde → geçiyor.
  - **Set tahmini:** geçme çizgisi yakınında insan değerlendirmesinden en çok ±10 yetkinlik puanı sapma (500 civarında 1 ham puan ≈ 2 puan, yani ≈ 5 ham puan); yukarı sapma daha ciddi. Ölçmek için aynı kaydı bir insanın da puanlaması gerekir (kullanıcının hocası, isteğe bağlı). Yüzdeyi yetkinlik puanına uygulamak yanıltır: 500'ün %10'u 50 puan.
  - Sonnet karşılaştırması yalnızca Haiku puanlayıcı eşiğinin altına düşerse yapılır (Sonnet turu ≈ Haiku'nun 20 katı).
  - Bilinen en büyük yukarı yönlü risk Claude değil, `uitspraak`/`tempo` eşikleri: okuma setinde 106 puanın 32'si bu ikisinden geldi, ikisi de tam puan. Telaffuz her görevde 3 yerine 2 olsa ≈ 8 ham puan ≈ 15 yetkinlik puanı. Test seti bunu ölçemez (metin); insanın puanladığı kayıt gerekir. 500 civarı için "sınırda" uyarısı ileride düşünülebilir (gösterilen sonucu değiştirir, kullanıcı kararı).
- **2026-12-21 — İsim, logo, ana sayfa çizimi (kullanıcı kararı, dal `logo`):** isim **NT2 Prep** kalır. Logo: ChatGPT'nin önerisindeki kitap + lale (mavi ve turuncu sayfalar, sırttan yükselen turuncu lale); ana sayfa çizimi kullanıcının gönderdiği ChatGPT çiziminden (üç kanal evi, köprülü rıhtımda yel değirmeni, soldaki ağaçlar). İkisini Claude SVG olarak yeniden çizdi, çünkü gönderilen çizim 172×86 piksel ve telefonda bulanık olurdu. İkonda yazı yok: ana ekranda isim zaten ikonun altında, küçükte yazı okunmaz. İsim beyin fırtınası (kullanıcı + ChatGPT + Claude): "STEX" (sınavın kendi kısaltması, Cito ve RUG kullanıyor), "Staatsexamen B2" (resmî izlenim, AB tüketici hukuku ve mağaza reddi riski, tescil edilemez, B2'ye kilitli) ve "NT2 ExamReady" (kalabalık, karışık dil) elendi. Mağazaya çıkmadan önce özgün bir marka düşünülebilir (adaylar TaalKompas, Taalmolen; BOIP/EUIPO, mağaza ve alan adı kontrolünden sonra); "Staatsexamen NT2" yalnızca alt başlıkta. Renk paleti: aşağıdaki "Renk paleti" kararına bkz. Ana sayfa resmi (kullanıcı kararı, aynı gün): Claude'un SVG çizimi beğenilmedi; kullanıcı ChatGPT'den büyük boyutlu çizim verdi, o kullanılıyor. Arka plan kenarlardan dolgu ile saydam yapılır (pencereler beyaz kalır), kenar pikselleri beyazdan ayrıştırılır (koyu temada açık hare kalmaz). Üst çubuk alt başlığı seviyeye göre: "Staatsexamen NT2 · Programma I" (B1) / "Programma II" (B2) (kullanıcı isteği: uygulama ikisine de hazırlıyor). İlk taslak (Claude'un kendi kitap logosu ve çizimi): ChatGPT tasarımındaki açık kitap logosu (turuncu + mavi sayfa) ve kanal evleri + yel değirmeni çizimi. Kullanıcı "ChatGPT'ye ürettireyim ya da sen yap, hangisi sağlıklıysa" dedi; Claude SVG olarak çizdi. Gerekçe: her ekranda keskin, ~5 KB, açık ve koyu temada aynı dosya, ChatGPT'ye gidip gelmeden düzeltilebilir. Beğenilmezse ChatGPT'de üretilip içe aktarılır. Logo artık sekme ikonu ve iPhone ana ekran ikonu (önceden ikon yoktu; iOS bu ikon için SVG almadığı için PNG üretiliyor). Gerçek bina, logo ya da marka yok.
- **2026-12-21 — Renk paleti (kullanıcı kararı, dal `logo`):** kullanıcının getirdiği palet: ana mavi #124B91, turuncu #FF7900, açık mavi #E8F1FF, açık turuncu #FFF3E6. Claude karşılaştırma ekran görüntüleri hazırladı (renkler tarayıcıda geçici olarak değiştirildi; ana sayfa, set girişi, hazırlık, sonuç; açık ve koyu). Kullanıcı seçti:
  - **Ana düğme iki temada da evin turuncusu #FCA434**, yazısı lacivert (açıkta 7,1:1, koyuda 8,7:1). Claude açık tema için logo turuncusunu (#FF7900) önermişti; kullanıcı ev turuncusunu seçti. Turuncu üstünde beyaz yazı okunmuyor (#FF7900'de 2,6:1), o yüzden yazı lacivert.
  - Ana düğme neden mavi değil: koyu temada #124B91 koyu kartın üstünde kayboluyor (1,7:1); turuncu iki temada da öne çıkıyor.
  - **Koyu tema lacivert zemin** (#0E1A2E / kart #16263F), gri değil. Bütün yazı renkleri kartta en az 4,5:1 kaldı; grafik moru (violet-500) dataviz doğrulayıcısından geçti. Koyu temadaki sıcak vurgu (`--c-yellow`) da ev turuncusu oldu.
  - Logonun mavisi seviye rozetinde (açık mavi zeminle) ve seçili alt sekmede.
  - Turuncu artık "dokun, ilerle" demek; "zayıf/hata" anlamındaki bütün turuncular ayrı uyarı rengine (`cyber-warn`) geçti. Dinleme becerisinin turuncusu aynı. Kart tekrarında "öğreniliyor" etiketi uyarı değil, sıcak vurgu.
  - Açık turuncu #FFF3E6 henüz kullanılmadı. Sekme başlığı "NT2 Prep", tarayıcı çubuğu rengi koyu temada #0E1A2E.
- **2026-12-21 — Training Deel 3 sınav biçimine (kullanıcı kararı: "A"):** üç seçenek sunuldu: (A) gerçek sınav Deel 3'ü gibi yeniden yazmak, (B) Deel 2 benzeri kısa görüş görevi olarak bırakmak, (C) çıkarmak. Kullanıcı A'yı seçti.
  - 6 görev (`sim_b2_d3_14`–`19`, kimlikler aynı) 2 dk hazırlık / 2 dk konuşma, birer resim (5 grafik, 1 iki plan + tablo), üç öğe. Konular korundu: thuiswerken, sociale media, vierdaagse werkweek, busvervoer, mantelzorg, vliegbelasting. Metinler ve model cevaplar bizim (sınavdan değil).
  - Grafik rakamları resim tarifinde (`imageLabels`, yıl her çubuğun yanında), `tableData: null`. Tablo yalnızca iki plan görevinde (plan ayrıntıları).
  - Puanlama bilgisi (`lang`, üç öğe) Claude yazdı, kullanıcı onayladı (2026-12-21: "onaylıyorum"). Deel 3 alıştırması 7 → 13 görev.
- **2026-12-21 — FAZ 0'dan sonraki sıra (kullanıcı onayı: "sırayı onaylıyorum"):** 0d → (insan puanı varsa) uitspraak/tempo ayarı → B2 Schrijven → Lezen + Luisteren → yayına hazırlık → hesap/ödeme. Gerekçe: Schrijven spreken altyapısını doğrudan kullanır ve sınav hazırlığına en çok değer katar; eski FAZ 1–2 (Supabase, auth) merkezi saklamanın ertelenmesiyle (2026-12-19) sıranın sonuna gitti; eski plan diğer becerilerin içeriğini ve yayın öncesi zorunlu işleri hiç içermiyordu. Ayrıntı: Ürün Yol Haritası → "FAZ 0'dan sonraki sıra".
- **2026-12-22 — Çalış sekmesi sadeleşti (kullanıcı kararı, dal `study-layout`):** kullanıcı: Çalış dağınık, içine girdikçe derinleşiyor (Çalış → gün → Kelimeler/Sınav/Sözlük sekmeleri), geri düğmesi için hep en üste çıkmak gerekiyor. Kararlar (plan onaylandı):
  - Çalış: en üstte **Bugünün dersi** kartı (tamamlanmamış ilk gün, turuncu "Derse başla/devam et", ilerleme, "Bütün günler ve plan ›"), sonra Deel alıştırması, en altta Kelimeler (tekrar + sözlük). Gün listesi, yoğunluk satırı ve plan yeni **Bütün günler** ekranında.
  - Gün ekranı sekme değil iki adım: ① Kelimeler → ② Konuşma → "Günü bitir". Gün içindeki Sözlük sekmesi kalktı (Çalış'taki sözlüğün aynısıydı). Alt çubukta sonraki adım düğmesi (baş parmak erişiminde); üstteki adım çizgisine de dokunulabilir. Konuşma adımında turuncu düğme "Kaydet", "Günü bitir" yeşil (ekranda tek turuncu düğme kuralı).
  - Geri dönme (kullanıcı kararı Claude'a bıraktı: "sen dersin"): üstteki ekranlarda başlık sabit, kaydırınca geri düğmesi yerinde; telefonun geri hareketi (Android geri tuşu, Safari kenardan kaydırma) uygulamadan çıkmaz, bir ekran geri gider. Kayıt sürerken geri: mikrofon kapanır, yarım kayıt yazılmaz. Ana ekrana eklenmiş iPhone uygulamasında bu hareket olmayabilir; orada düğmeler yeter.
  - Günün konuşma görevi, geçici düzeltme: konuyla ilgisiz stok fotoğraflar kalktı, süreler sınavdaki gibi (bkz. ExamTab Görev Sistemi). 2. aşama (dal `word-tasks`, önce ~10 görevlik pilot): günün kelimeleriyle kurulmuş birden çok kısa görev; hazırlık → kayıt → kendini dinle → kullandığı kelimeleri işaretler. **Yazıya dökme ve puan yok** (kullanıcı: "kendini dinlese yeter"); Azure/Claude çağrısı olmaz. Resim gerekirse kullanıcı ChatGPT'de üretir.
  - Konu frekansı Çalış'tan Diğer → **Sınav konuları**na taşındı (tahmin notuyla); beceri renkleri `SKILL_STYLE`'a uyduruldu.
- **2026-12-22 — Plan uyarısı (kullanıcı kararı, kelime görevlerinden sonra):** "Gün"ün büyüklüğü yalnızca günlük saatten gelir (saat × 8 kelime, 5–30), sınav tarihi yalnızca bu günleri takvime yayar; ikisi birbirini görmez. Örnek: 10 gün kala "günde 1 saat" → 42 Gün, takvim gününe 4 Gün (≈ 34 kelime + 8 konuşma görevi); bugün bunu yalnızca kırmızı yoğunluk sayısı söylüyor. Karar: açık uyarı ("bu sürede 330 kelime bitmez; günde en az X saat gerekir"). Sık çıkan konuları öne alma (önceliklendirme) seçilmedi.
- **2026-12-22 — "Gün" → "Ders", her derse tarih, tek plan hesabı (kullanıcı onayı, dal `lesson-plan`):** kullanıcı: "Gün 1 – Sabah rutini" art arda takvim günleri gibi okunuyor. Claude'un önerisi (onaylandı):
  - Program birimi **Ders** ("Ders 1 – Sabah rutini", "Dersi bitir", "5 / 42 ders", "Bütün dersler ve plan"). "Gün" yalnızca takvim için ("2 gün gecikti", "Gün serisi"). Kayıtlı ilerleme değişmedi (kimlikler hâlâ `…_dayN`).
  - Sınav tarihi varsa her dersin yanında günü: "3 gün gecikti" (uyarı rengi), "Bugün", "Yarın", "24 Ara Per". Bugünün dersi kartında da.
  - **Tek hesap** (`src/lib/lessonPlan.ts`): önce Ana sayfa (başlangıç tarihinden sabit takvim, gecikme) ile Tarihe göre plan (her açılışta kalan dersleri bugünden yeniden dağıtma) farklı gün gösterebiliyordu. Artık hepsi aynı: plan `startDate`'te başlar, dersler sınavdan önceki güne kadar eşit dağılır (ders i → gün ⌊i · gün sayısı / ders sayısı⌋; ilk ders başlangıç günü), tarihler sabit kalır, yapılmayan ders "gecikti" görünür.
  - Sınav tarihi ya da günlük süre **değişip kaydedilince plan bugünden yeniden kurulur**; o ana kadar yapılmış dersler (`planDone`) yeni planda gün almaz. Aynı değerlerle kaydetmek planı değiştirmez. Önceden `startDate` hiç değişmiyordu: yeni sınav tarihinde eski başlangıç kalıyor, her şey gecikmiş görünüyordu.
  - Sınav tarihi geçmişse tarih yok; "Sınav tarihi geçti, yeni tarih gir" (Ana sayfa + Bütün dersler).
  - **Plan uyarısı:** kalan kelime / sınava kalan gün = günde gereken kelime; programın kendi oranıyla (1 saat ≈ 8 kelime, kalıplar ve konuşma görevleriyle) gereken saat 0,1'e yukarı yuvarlanır; tavsiye ayarın adımına (0,5 saat) yukarı yuvarlanır ("≈ 3,8 saat gerekir … Ayarda en az 4 saat seç"; kullanıcının preview'da gördüğü "en az 3,8" ayarda seçilemiyordu). 12 saat de yetmiyorsa "sınav tarihini ileri al". Seçilen süreden fazlaysa: Bütün dersler'de açık uyarı ("Sınava 10 gün kaldı ve 330 kelime var: günde ≈ 33 kelime … günde en az 4,2 saat gerekir; sen 1 saat seçtin" + "Süreyi ya da tarihi değiştir"), Çalış'ta "Yetişmiyor", Ana sayfada satır. Sınav tarihi kartında süre kaydırılırken canlı "yetişir/yetişmez". Yetiyorsa Bütün dersler'de tek satır ("Sınava 30 gün · günde ≈ 11 kelime · günde 2 saat yetiyor"). Eski "Yoğunluk" satırı kalktı.
- **2026-12-22 — 72 taslak replik toplu onaylandı (kullanıcı kararı: "hepsini onaylı say, tuhaf olanı sonra söylerim"):** Examen 2021–2025 + Oefenexamen 1 replikleri `approved`. Durum uygulamada hiçbir şeyi değiştirmiyor (yalnızca kontrol listesi), replikler zaten canlıda çalıyordu. Kullanıcı sınav yaparken tuhaf ya da görevle uyuşmayan bir replik duyarsa söyler; o replik düzeltilir ve sesi `npm run audio:generate <set>` ile yeniden üretilir (değişen metin kendiliğinden algılanır).
- **Ürün öncesi uyarı:** 2021–2025 görev metinleri gerçek sınavlardan (telif CvTE). Herkese açılmadan önce yeniden yazılmalı; üretilen resim/sesler sorun değil. Görev metinlerindeki gerçek kurum adları (ör. Examen 2022 #6 "Unicef", resimdeki sertifika yazısı dahil) metinle birlikte değiştirilir. Aynı şekilde değerlendiricinin talimatları da 2025 beoordelingsmodel'in cümlelerini değil, kendi cümlelerimizi kullanmalı.

## Ürün Yol Haritası

### FAZ 0 — Spreken tamamlama (ŞU AN)

**0a — Set isimleri ve dil**
- [x] Set isimlendirme standardı + set başına sabit `key` (`b2-spreken-sets.ts`)
- [x] Grup başlıkları/tür etiketleri dil değişiminde çevriliyor
- [x] Sınav seçim ekranında sadece tam sınavlar (Training Deel 3 park edildi → 0d)
- [x] Tablolar düzgün gösteriliyor (Oefenexamen 2'deki ham Markdown tablolar + diğer 9 tablo)
- [x] Hata düzeltildi: alıştırma setleri "Staatsexamen" etiketiyle görünüyordu
- [x] Hata düzeltildi: kalınan görev artık set bazında (`simProgress`), `ExamScreen` son oturumu set adı + gerçek görev sayısıyla gösteriyor

**0b — Tüm setlerin medyası**
- [x] Medya altyapısı: `simMedia.ts`, `content:check`, `images:prompts`, `images:import`
- [x] Resim pilotu: `oefenexamen-2` (ChatGPT) → stil iyi, yazılar doğru
- [x] Kalan setlerin resimleri (6 set, 124 resim) — hepsi canlıda (2026-12-17). Prompt listeleri hazır: `content-pipeline/images/<set>.md`
  - [x] `examen-2025` (18/18 resim, 12 replik taslak, 25 ses; eski SVG'ler ve `public/sim` silindi) — canlıda
  - [x] `examen-2024` (21/21 resim, 12 replik taslak, 25 ses) — canlıda
  - [x] `examen-2023` (19/19 resim, 12 replik taslak, 25 ses) — canlıda
  - [x] `examen-2022` (24/24 resim, 12 replik taslak, 25 ses) — canlıda
  - [x] `examen-2021` (24/24 resim, 12 replik taslak, 25 ses; 08c'deki kart markası silindi) — canlıda
  - [x] `oefenexamen-1` (18/18 resim, picsum stok fotoğraflarının yerine; 12 replik taslak, 25 ses) — canlıda
- [x] Veri modeline karşı taraf repliği (`promptNl`) + ses alanları (`withMedia` doldurur)
- [x] TTS script'i (edge-tts, yedek ses, değişiklik takibi) + `content:check`'e replik/ses sütunları
- [x] Simülasyon akışı: görev metni → replik → hazırlık → kayıt (`listening` fazı, "Atla")
- [x] `oefenexamen-2` canlıda telefonda test (resim + ses) → çalışıyor
- [x] `oefenexamen-2` replikleri onaylandı (kullanıcı canlıda dinledi, sorun görmedi; pratikte tuhaf gelen olursa düzeltilir)
- [x] Kalan setlerin replikleri + sesleri (72 görev, 150 mp3) — hepsi taslak; kullanıcı canlıda dinleyerek onaylar. Maarten'in takıldığı cümleler önceden test edilip yeniden yazıldı, yedek sese düşen yok
- [x] Kalan setlerin repliklerinin onayı: 72 replik toplu onaylandı (kullanıcı kararı, 2026-12-22); tuhaf olan duyulunca tek tek düzeltilir
- [ ] (İsteğe bağlı) Kayıt başında bip sesi ("Begin na de pieptoon"); simülasyonda mikrofonu ilk dokunuşta açma (`prepare()`) — iPhone'da sorun çıkarsa

**0c — Spreken değerlendirmesi**
- [x] Resmi beoordelingscriteria (DUO/CvTE) araştırması → rubrik dokümanı: `docs/spreken-rubric.md`
- [x] Puan şablonu: 2025 resmî beoordelingsmodel, bütün setlerde aynı (kullanıcı kararı); kısa görev en çok 3, set en çok 132
- [x] Ortak model: 2023 + 2024 + 2025 modellerinden şablonlar (P/A/M/T/L), katı Deel 1, ortak puan tablosu (geçme 74/132)
- [x] Görev bilgisi (Deel 1: dil eylemi + parçalar; Deel 2: şablon + dil eylemi + öğeler; Deel 3: üç öğe) — 91 görev için taslak (Claude) → onay (kullanıcı). `src/data/b2-spreken-scoring.ts`, ilerleme `npm run content:check` → Puanlama sütunu. 91/91 yazıldı ve onaylandı (2026-12-17)
- [x] `uitspraak` nasıl ölçülür → Azure telaffuz değerlendirmesi (nl-NL, referans metinsiz; doğruluk + akıcılık → 0–3 eşlemesi kalibrasyonla)
- [x] Simülasyon kayıtlarını set+görev bazında kalıcı saklama (IndexedDB) — kullanıcı iPhone'da test etti, canlıda (2026-12-17)
- [x] Sağlayıcı + maliyet kararı: Azure Speech (F0) + Claude (ön ödemeli kredi, otomatik yükleme kapalı) + erişim kodu (2026-12-17)
- [x] Kullanıcı: Azure Speech kaynağı (F0) + Claude API anahtarı → Vercel ortam değişkenleri (4/4 eklendi, 2026-12-19; hesaplarda 2FA açık: Google, Microsoft, Vercel) (Production + Preview, tür **Secret**; Vercel'deki eski adıyla "Sensitive") — `ANTHROPIC_API_KEY` ✅, `EVAL_ACCESS_CODES` ✅ (`gokhan:`; 2026-12-19), `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` = `northeurope` (Config)
- [x] Değerlendirme hattı (dal `eval-pipeline`, 2026-12-19/20): bilgisayarda sahte isteklerle, preview'da gerçek kayıtlarla denendi
  - Adım 1: `/api/transcribe` + kayıt sonrası "Yazıya dök (test)" paneli
  - Adım 2: `/api/score` + "Puanla" paneli (model seçimi "Diğer modeller" arkasında)
  - Adım 3: Azure kelime listesi, emin olunmayan kelimeler + tanıma hatası kuralı, "Bu metin söylediğim değil" işareti, `RUBRIC_VERSION`, Haiku varsayılan + `EVAL_PREMIUM_HOLDERS`
  - Kalibrasyon turunun düzeltmeleri: resim tarifi kontrol listesi değil, Claude'a noktalamasız metin, bocalama hata değil, tek yanlış kalıp Deel 1 woordkeus 0, "yeniden puanla" (talimat sürümü başına bir kez), emin olunmayan kelimeler ekranda
- [x] Preview testleri + ilk kalibrasyon turu (2026-12-19/20, talimat 2026-12-19.2 → 2026-12-20.3): bütün testler, test metinleri, bulgular ve devam planı `docs/spreken-rubric.md` §10'da. Birebir yazıya dökme testi geçti: kelime listesi "In mijn mening"i düzeltmedi, "Het ziet er heel goed uit" doğru tanındı
- [x] Yönetici araçları + puanlama test seti (dal `admin-eval`, 2026-12-21): kullanıcı Vercel'e `EVAL_PREMIUM_HOLDERS` = `gokhan` ekler → preview'da eski talimatla test seti (taban) → talimat düzeltmesi (*er*, konu + emir kipi) → yeniden test seti → iyileşme varsa main. Sonuç (Haiku 1×): taban 2026-12-20.3 25/27 → 2026-12-21.1 25/27 (d2-fouten yukarı yönde kaçtı, eşik geçilmedi) → **2026-12-21.2 27/27**. Yeniden puanlama yalnızca yöneticide. → main (kullanıcı onayı, 2026-12-21): canlıda doğrulandı (yeni paket yayında; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401)
- ⏸ **Kalibrasyon park edildi (2026-12-20, kullanıcı kararı)** — devam planı `docs/spreken-rubric.md` §10.4: (1) ~~2026-12-20.3 hiç denenmedi~~ test setiyle denendi, canlıda 2026-12-21.2; (2) Sonnet/Opus karşılaştırması (yalnızca Haiku kabul eşiğinin altına düşerse); (3) Deel 2/3 testleri (test setinde var); (4) `uitspraak`/`tempo` eşikleri (asıl açık risk; insanın puanladığı kayıt gerekir); (5) kelime listesine model cevabı; (6) ~~sabit test seti~~ yapıldı
- [x] `eval-pipeline` → main (kullanıcı onayı, 2026-12-20): canlıda doğrulandı (yeni paket yayında; kodsuz istek `/api/score` ve `/api/transcribe` → 401). Değerlendirme yalnızca erişim koduyla çalışır
- [x] Sonuç ekranı: görev ve set bazında puan + kriter geri bildirimi; "tahmini puan" uyarısı (dal `results-screen`, sahte isteklerle uçtan uca denendi)
- [x] Sonuç geçmişi + gelişim görünümü (aynı dal)
- [x] `results-screen` → main (kullanıcı onayı, 2026-12-20): canlıda doğrulandı (yeni paket yayında; kodsuz istek `/api/score` ve `/api/transcribe` → 401)

**Tasarım (2026-12-21, 0d'den önce)**
- [x] Sakin tema + 4 sekme + Ana sayfa / Çalış / Diğer ekranları + sonuç ve simülasyon ekranlarının sadeleşmesi (dal `redesign`; yerelde açık/koyu/dar ekran görüntüleri ve uçtan uca set testi geçti)
- [x] Preview'da kullanıcı testi → onayla main (kullanıcı onayı, 2026-12-21: "baktım beğendim"; canlıda doğrulandı: yeni paket yayında, kodsuz `/api/score` → 401)
- [x] Logo (kitap + lale) + ana sayfa çizimi + uygulama ikonu + Programma I/II alt başlığı (dal `logo`, 2026-12-21) → main (kullanıcı onayı, 2026-12-21): canlıda doğrulandı (yeni paket, başlık "NT2 Prep", ikon, palet; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401)
- [x] Renk paleti bütün uygulamaya (kullanıcı seçimi, 2026-12-21; dal `logo`): ana düğme ev turuncusu #FCA434, koyu tema lacivert, logo mavisi rozet + seçili sekme, uyarı rengi kırmızımsı. Yerelde açık/koyu tam tur ekran görüntüleri; logo ile birlikte canlıda (2026-12-21)

**0d — Bölüm bazında alıştırma (0c'den sonra)**
- [x] "Sadece Deel 1/2/3" modu: 7 tam sınavın o Deel'deki görevleri, karışık sırayla; giriş Çalış sekmesinde (dal `deel-practice`, 2026-12-21; yerelde sahte istekle uçtan uca test) → main (kullanıcı onayı, 2026-12-21): canlıda doğrulandı (yeni paket; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401)
- [x] Training Deel 3 (6 görev) → kullanıcı kararı A (2026-12-21): sınav biçiminde yeniden yazıldı (dal `training-deel-3`): görev metni, model cevap, puanlama taslağı, 6 ses, Deel 3 havuzu; yerelde sahte istekle uçtan uca test. Puanlama bilgisi onaylandı (2026-12-21). 6 resim (kullanıcı, ChatGPT) içe aktarıldı ve tek tek kontrol edildi: rakamlar ve yazılar birebir, logo yok (02a/03a/05a'da el eksendeki bir-iki etiketi örtüyor, değerler çubuklarda yazılı, bırakıldı). Preview → main (kullanıcı onayı, 2026-12-21: "canlıya al"): canlıda doğrulandı (yeni paket, resim yayında; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401). **FAZ 0d tamam.**

**0e — Açık kalanlar (0d'den sonra)**
- [ ] `uitspraak`/`tempo` eşiklerinin ayarı: tahmini puandaki en büyük yukarı sapma riski. İnsanın (ör. kullanıcının hocası) puanladığı kayıt gerekir; yoksa bekler (`docs/spreken-rubric.md` §10.4 madde 4)

**Çalış sekmesi (2026-12-22, Schrijven'den önce; kullanıcı isteği)**
- [x] 1. aşama: düzen (dal `study-layout`): Bugünün dersi kartı, Bütün günler ekranı, iki adımlı gün dersi, sabit başlıklar, telefonun geri hareketi, geçici görev düzeltmesi, Sınav konuları Diğer'de. Yerelde uçtan uca test geçti (açık/koyu/dar ekran)
- [x] 1. aşama → main (kullanıcı onayı, 2026-12-22: "çık yani"): canlıda doğrulandı (yeni paket yayında; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401)
- [x] 2. aşama pilotu (dal `word-tasks`, 2026-12-22): ilk 45 kelime için 10 görev + 10 ses, konuşma adımı (`WordTasks.tsx`), atama, `content:check` kapsamı. Yerelde uçtan uca test geçti
- [x] Pilot geri bildirimi (kullanıcı, 2026-12-22): (1) görev Deel 1/2/3'e göre, süreler sınavdaki gibi; (2) görevler iyi; (4) "en önemlisi": her görevde kelimeleri kullandıracak resim ya da sınavdaki gibi tablo. → 12 görev (4× Deel 1, 6× Deel 2, 2× Deel 3), 13 resim tarifi + 2 tablo, Deel rozeti, tam ekran resim, gün içinde Deel sırası. Yerelde uçtan uca test geçti
- [x] Pilot preview'da kullanıcı testi (2026-12-22: "baktım preview'e güzel") → kalan kelimeler partiler hâlinde: parti ≈ 45 kelime (3 gün) ≈ 13 görev; Claude bir parti önden yazar (görev + ses + prompt listesi), kullanıcı resimleri üretir (sınav setlerindeki paralel düzen). Soyut kelimeler (grafik dili, görüş, araştırma…) Deel 3 tablolarıyla, resimsiz
- [x] Parti 2 (kelime 046–090, 13 görev, 18 resim tarifi, 13 ses). Kelime listesinde düzeltme: 085 *zich afmelden* tr "absensi bildirmek" (Endonezce) → "gelemeyeceğini bildirmek / kaydını sildirmek"
- [x] Pilot–parti 3'ün 37 resmi (kullanıcı, ChatGPT) içe aktarıldı ve tek tek kontrol edildi (2026-12-22): yazılar birebir, seriler tutarlı, logo yok. 16a'daki yelek işareti kırmızı üstünde beyaz haç (Kızılhaç amblemi değil), 10a'da eksik düğme boş halka olarak görünüyor; düzeltme gerekmedi
- [x] Parti 4–6'nın 32 resmi (37a–72a) içe aktarıldı ve tek tek kontrol edildi (2026-12-22): yazılar birebir ("−50%", "Sportschool – € 35,00", "Sollicitatie", "Huurverhoging: + 10%", parkın dört kuralı, "Alleen personeel", "42:15", "Afgeleverd"), 62a–c serisi tutarlı, logo yok; düzeltme gerekmedi. Kullanıcı ChatGPT'de her sohbeti resim koduyla adlandırır (⋯ → Yeniden adlandır); kod prompt'a yazılmaz, resme çizilebilir
- [x] Parti 3 (kelime 091–135, 10 görev: 6 resim tarifi + 4 Deel 3 tablosu, 10 ses). Tablo telefonda dar ekrana sığmalı: 3 sütunlu karşılaştırmada Markdown tablo yerine "Seçenek: …" satırları
- [x] Parti 4 (kelime 136–178, 12 görev: 10 resim tarifi + 2 Deel 3 tablosu, 12 ses). Görev, kelimelerinin çoğunun düştüğü güne gider; eşitlikte önceki gün. Günler dengeli kalsın diye hedef kelimeler buna göre seçildi (günde 15 kelimede gün 10–12: 3/5/4 görev)
- [x] Parti 5 (kelime 179–229, 13 görev: 10 resim tarifi + 3 Deel 3 tablosu, 13 ses; günde 15 kelimede gün 13–15'e 4'er görev, yangın güvenliği görevi gün 16'da)
- [x] Kelime görevleri → main (kullanıcı onayı, 2026-12-22: "evet canlıya al"): 60 görev, 1–9. günlerin 37 resmi tamam; resmi gelmemiş görevlerde "resim hazırlanıyor" kartı (kullanıcı kabul etti). Canlıda doğrulandı (yeni paket, 60 görev, resim yayında; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401)
- [x] Parti 6 (kelime 230–278, 12 görev: 10 resimli görev (biri 3 resimli seri; toplam 12 resim) + 2 Deel 3 tablosu, 12 ses; gün 16–19). Kelimelerin bir kısmı Examen 2025 konularından (arbo, klantenservice, studiereis, kinderen & vrije tijd, bezorgdienst); durumlar o sınav görevlerinden bilerek farklı yazıldı
- [x] Parti 7, son parti (kelime 279–330, 13 görev: 11 resimli görev (19 resim; 73 dört resimli seri, 75 ve 81 seri, 80 dört kareli tek resim) + 2 Deel 3 tablosu, 13 ses; gün 19–22). 312–330 listede önceki kelimelerin tekrarı (sık kalıplar); onlara yeni durumlarda tekrar görevleri yazıldı (081–085), böylece her kelimenin bir görevi var (`content:check`: 330/330). Günde 15 kelimede her güne 3–5 görev düşüyor. Kelime listesinde düzeltmeler (veri bizim değildi): 305 *waarbij* ve 306 *waarmee* örnekleri bozuktu ("strikkt", "rookt detecteert"), 309 örneği düzeltildi, 330 "de overtuigen" → *overtuigen* (fiil, isim değil)
- [x] Parti 7'nin 19 resmi (73a–84a) içe aktarıldı ve tek tek kontrol edildi (2026-12-22): "Formulier" ve "Vertraagd" birebir, 73/75/81 serileri tutarlı, logo yok (82a'daki tren sarı-mavi boyalı ama amblemsiz); düzeltme gerekmedi. Resim 88/88
- [x] Parti 6–7 + bütün resimler → main (tamamlanan içerik seti kuralı, 2026-12-22; kullanıcıya önceden söylendi): build, `content:check` 330/330 · 88/88, tarayıcı testi geçti. Canlıda doğrulandı (yeni paket, 85 görev, resim yayında; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401)
- [x] Plan uyarısı + "Gün" → "Ders" + ders tarihleri + tek plan hesabı (dal `lesson-plan`, 2026-12-22; bkz. karar "Gün" → "Ders"). Yerelde tarayıcı testi geçti (gecikmiş plan, yetişmeyen plan, kaydedince yeniden kurulan plan, yapılmış dersler, geçmiş sınav tarihi; açık/koyu)
- [x] `lesson-plan` preview'da kullanıcı testi → main (kullanıcı onayı, 2026-12-22: "hata yok gibi canlıya alabilirsin"): canlıda doğrulandı (yeni paket yayında; kodsuz `/api/access`, `/api/score`, `/api/transcribe` → 401). **Çalış sekmesi işi tamam**; sırada B2 Schrijven
- [x] Pilot preview'da kullanıcı testi (süre, zorluk, kendi kontrolü) → beğendi; kalan kelimeler partiler hâlinde (yukarıda)

### FAZ 0'dan sonraki sıra (kullanıcı onayı, 2026-12-21)
1. **B2 Schrijven:** görevler + rubrik (CvTE modelleri) + değerlendirme. Spreken'in rubrik + Claude altyapısı doğrudan kullanılır (eski "FAZ 3"ün schrijven kısmı).
2. **B2 Lezen ve Luisteren:** çoktan seçmeli, otomatik doğru/yanlış puanlama (yapay zekâ gerekmez); sonuç geçmişi ve gelişim ekranı tekrar kullanılır. Metin ve sesler bizim yazdığımız özgün içerik (gerçek sınav metinleri CvTE telifi). B1 ondan sonra.
3. **Yayına hazırlık (herkese açmadan önce zorunlu):** 2021–2025 görev metinleri kendi metinlerimizle yeniden yazılır (gerekirse resimler de); gerçek kurum adları çıkar; "DUO/CvTE ile bağlantılı değildir" notu; marka adı kontrolü (BOIP/EUIPO, mağaza, alan adı); ücretli kullanımda Vercel Pro + kullanıcı başına değerlendirme sınırı (bkz. 2026-12-17 maliyet notu).
4. **Hesap, ödeme, merkezi saklama** (eski FAZ 1–2: Supabase şeması, auth, içerik taşıma): ancak gerçek kullanıcı gelince; merkezi saklama 2026-12-19 kararıyla 1–2 yıl ertelendi.
5. **Kişiye uyarlanan alıştırma** (eski FAZ 4): zayıf nokta takibi, görev tipi modülleri.

Eski plandaki "FAZ 3: OpenAI Whisper + GPT-4o" geçersiz; değerlendirme Azure Speech + Claude ile (2026-12-17 kararı).

## Sınav & Yayın
- Sınav 25 Haziran 2026'da yapıldı; "büyük değişiklik yapma" kısıtı kalktı.
- Canlı site: https://nt2-exam-app.vercel.app — `main`'e her push otomatik yayına çıkar. Büyük işler ayrı dalda yapılır, Vercel preview'da (telefonda) test edilir, sonra main'e alınır. Not: preview linkleri Vercel girişi ister (Deployment Protection: Standard); telefonda Vercel hesabıyla giriş yapılmalı.
- **Preview ile canlının cihaz verisi ayrı** (2026-12-20): tarayıcı kayıtları, yazıya dökmeleri, puanları ve geçmişi adres başına tutar (IndexedDB, localStorage; erişim kodu da). Preview'da yapılan deneme canlıya geçmez; kullanıcının ilk tam set denemesi (≈ 511) böyle preview'da kaldı. Preview testinden önce kullanıcıya söylenir: gerçek çalışmayı canlıda yapsın, preview'da yalnızca deneme kaydı. Preview verisi de Safari'de 7 gün o adrese girilmezse silinebilir.
