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
    dashboard/     ← Ana ekran, skill kartları, gün listesi
    study/         ← FlashcardTab, ExamTab (timer + kayıt), ExamSimulation (deneme setleri), StudyScreen
    layout/        ← AppBar, BottomNav
    ui/            ← Paylaşılan UI bileşenleri
  data/
    content.ts              ← ExamContent ana nesnesi (import hub)
    extracted-b2-spreken.ts ← B2 spreken: Word[] + Phrase[] (330 kelime)
    b2-spreken-sim.ts       ← Deneme setleri (Deneme 1, Deel 3 Oefening, Deneme 2)
    b2-spreken-exam-tasks.ts← Examen 2021–2025 görevleri
    simMedia.ts             ← Üretilmiş resimleri dosya adından görevlere bağlar (withMedia)
    {level}-{skill}.ts      ← Yeni içerik dosyaları bu formatta eklenir
  hooks/           ← useAudioRecorder
  i18n/locales/    ← en.json, tr.json
  lib/             ← tokens.ts (renk sabitleri)
  services/        ← audioService.ts (IndexedDB)
  store/           ← useProgressStore.ts
  types/           ← index.ts (tüm interface'ler)
  assets/sim/      ← Üretilmiş görev resimleri: {taskId}_{n}.webp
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
| B2 | spreken | Kelime/kalıp tamam (330 kelime, 123 kalıp). 8 sim seti / 97 görev / 141 resim — **resim ve ses eksik** (`npm run content:check`) |
| B2 | schrijven | Boş |
| B2 | lezen | Boş |
| B2 | luisteren | Boş |
| B1 | tümü | Boş |

## ExamTab Görev Sistemi (schedule.ts)
- Kategori → Deel tipi eşlemesi: DEEL1_CATS / DEEL2_CATS (diğerleri Deel 3)
- Deel 1 (situatie/instructie): prepSeconds=5, speakSeconds=20
- Deel 2 (plaatjes): prepSeconds=5, speakSeconds=40
- Deel 3 (discussie/mening): prepSeconds=10, speakSeconds=60
- instructionTranslations: `{ nl, tr, en }` — nl sınav dili olarak gösterilir, lang çevirisi altında
- ExamTab'da "Kullanabileceğiniz kalıplar" collapsible bölümü mevcut

Yeni içerik eklemek için: `/add-content` slash command'ı kullan.

## ID Naming Kuralları
- Word: `w_{level}_{skill}_{NNN}` → `w_b2_sp_001`, `w_b1_lz_042`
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
- **Zustand persist:** `useProgressStore` localStorage'a yazar

## Medya Pipeline (resim + ses)
Kural: veri dosyaları elle düzenlenmez; medya dosya adıyla görevlere bağlanır.
- `npm run content:check` → set başına resim durumu (sonra ses de eklenecek)
- `npm run images:prompts <set>` → `content-pipeline/images/<set>.md` (ChatGPT prompt listesi, kodlarıyla)
- Kullanıcı resimleri `content-pipeline/inbox/<set>/<kod>.png` olarak kaydeder (kod örn. `05b` = 5. görev, 2. resim)
- `npm run images:import <set>` → sharp ile 1200px webp'ye çevirip `src/assets/sim/{taskId}_{n}.webp` yazar
- `src/data/simMedia.ts` bu dosyaları `import.meta.glob` ile bulur, picsum/SVG'nin yerine koyar
- Set anahtarları: `deneme-1`, `deel-3-oefening`, `deneme-2`, `examen-2021` … `examen-2025`
- Ses (planlı): `public`/assets altında `{taskId}_instr.mp3` + `{taskId}_prompt.mp3`; TTS sağlayıcısı script'te tek yerde değişir

## Kararlar & Kontrol Noktaları
Her karar noktasında bu bölüm güncellenir (tarih + karar + neden).
- **2026-12-17 — Önce spreken tamamlanacak**, ürün fazları (FAZ 1+) ondan sonra.
- **2026-12-17 — Resimler:** önce ChatGPT'de elle pilot (`deneme-2`, 16 resim). Stil tutarlıysa diğer setler; ürün aşamasında API ile toplu üretim düşünülebilir. Tek sabit stil prompt'u kullanılır (`scripts/media/export-image-prompts.mjs` → `STYLE`).
- **2026-12-17 — Yazılı resimler (⚠):** tahta/afiş/rakam içeren resimlerde yapay zekâ yazıyı bozabilir. Pilotta denenecek; bozuksa yazı uygulamada resmin üstüne konacak.
- **2026-12-17 — Ses:** ilk etapta kalite değil çalışırlık önemli → ücretsiz TTS (edge-tts, Azure ile aynı nl-NL sesler, hesap gerektirmez). Ürün aşamasında resmi Azure Speech veya ElevenLabs'e geçilecek; sağlayıcı tek script'te olduğu için geçiş kolay.
- **2026-12-17 — Karşı taraf repliği ("U hoort eerst de collega…")** verilerde yok; ses üretiminden önce Claude taslak yazar, kullanıcı onaylar.
- **2026-12-17 — Çalışma yöntemi:** tekrarlanan mekanik işler → `scripts/` + `npm run` komutları; muhakeme gerektiren iş akışları → skill (`.claude/commands` dokundukça `.claude/skills`'e taşınır); alt ajanlar yalnızca büyük bağımsız işlerde. Büyük işler ayrı dalda, Vercel preview ile telefonda test → main.
- **Ürün öncesi uyarı:** 2021–2025 görev metinleri gerçek sınavlardan (telif CvTE). Herkese açılmadan önce yeniden yazılmalı; üretilen resim/sesler sorun değil.

## Ürün Yol Haritası

### FAZ 0 — Spreken tamamlama (ŞU AN)
- [x] Medya altyapısı: `simMedia.ts`, `content:check`, `images:prompts`, `images:import`
- [ ] Resim pilotu: `deneme-2` (ChatGPT) → stil/yazı kararı
- [ ] Kalan setlerin resimleri (toplam 141; 2025'teki geçici SVG'ler de değişecek)
- [ ] Veri modeline karşı taraf repliği (`promptNl`) + ses alanları; replik taslakları (Claude) → onay
- [ ] TTS script'i (edge-tts) + ses dosyaları; `content:check`'e ses sütunu
- [ ] Simülasyon akışı: görev metni okunur → replik çalınır → hazırlık → kayıt (iOS: ses çalma + mikrofon ilk dokunuşta açılsın, `prepare()`)

### FAZ 1 — Task Type Sistemi + Supabase Şeması
T1-T10 task taxonomy, `ExamStructureTemplate` tipi, Supabase tabloları:
`speaking_tasks`, `prompts`, `images`, `vocabulary`, `user_progress`

### FAZ 2 — Auth + İçerik Migrasyonu
Supabase Auth (email + Google), statik TS dosyaları → Supabase tablolarına

### FAZ 3 — AI Feedback Engine
OpenAI Whisper (transkript) + GPT-4o (yapısal geri bildirim, B2 değerlendirmesi)

### FAZ 4 — Pattern Training + Adaptive
Task-type modülleri, mock exam mode, score history, weak point tracking

**Tahmini:** ~15 oturum, ~240k token, 6-7 hafta

## Sınav & Yayın
- Sınav 25 Haziran 2026'da yapıldı; "büyük değişiklik yapma" kısıtı kalktı.
- Canlı site: https://nt2-exam-app.vercel.app — `main`'e her push otomatik yayına çıkar. Büyük işler ayrı dalda yapılır, Vercel preview'da (telefonda) test edilir, sonra main'e alınır. Not: preview linkleri Vercel girişi ister (Deployment Protection: Standard); telefonda Vercel hesabıyla giriş yapılmalı.
