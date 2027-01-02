# Seviyeye ve beceriye bağlı kod yerleri

Durum: 2026-12-24. Uygulamada yalnızca **B2 Spreken** içeriği var. Aşağıdaki yerler B2'ye ya da
spreken'e doğrudan bağlı. Yeni bir seviyeye (B1) ya da beceriye geçerken bunlar **bir kez**
genelleştirilir. Bu iş bir kod değişikliğidir: plan önce kullanıcıya sunulur, ayrı dalda yapılır.

Listeyi güncel tutmak için şu arama çalıştırılır:
`grep -rln -E "b2-spreken|b2Spreken|'B2'|B2\b" src api scripts`

## Veri (`src/data/`)
| Dosya | Ne tutuyor |
|---|---|
| `b2-spreken-sets.ts` | Setlerin sırası ve tek kaynağı (`b2SprekenSets`, `b2SprekenTrainingSets`) |
| `b2-spreken-exam-tasks.ts`, `b2-spreken-sim.ts` | Görevler |
| `b2-spreken-interlocutor.ts` | Replikler |
| `b2-spreken-scoring.ts` | Görev başına puanlama bilgisi + `vaardigheidsscoreTable` (132 puanlık tablo) |
| `b2-spreken-word-tasks.ts` | Kelime görevleri |
| `extracted-b2-spreken.ts` | Kelime ve kalıp listesi |
| `content.ts` | Seviye ve beceriye göre içerik merkezi (`ExamContent`); boş olanlar `EMPTY` |
| `deelPractice.ts` | Deel alıştırması havuzu (bütün spreken setlerinden) |
| `simMedia.ts` | Medyayı dosya adından görevlere bağlar; replikleri okur |
| `topicFrequency.ts` | Sınav konuları (B2; 2021–2023 açık sınavlarına dayanıyor) |
| `eval-test-set.ts` | Puanlama test seti (spreken vakaları) |

## Sunucu (`api/`)
| Dosya | Ne tutuyor |
|---|---|
| `_lib/rubric.ts` | Değerlendirici talimatı: B2 spreken, İngilizce |
| `_lib/rubricVersion.ts` | Talimat sürümü (`RUBRIC_VERSION`) |
| `_lib/tasks.ts` | Sunucunun görev verisi (ÜRETİLİR: `npm run score:data`) |
| `_lib/phrases.ts` | Azure kelime listesi (ortak B2 kalıpları + `LEARNER_PHRASES`) |
| `score.ts` | Model listesi, sınırlar, uitspraak/tempo eşikleri, Deel'e göre ölçütler |
| `transcribe.ts` | Yalnızca konuşma (Azure); süre ve biçim sınırları |

Yazma becerisinde Azure yok. Yeni bir puanlama uç noktası ya da `score.ts`'te beceri ayrımı
gerekir. Maliyet koruması kontrol listesi: SKILL.md §5.

## Script'ler (`scripts/`)
| Dosya | Bağlılık |
|---|---|
| `media/sets.mjs` | `loadSets()` yalnızca `b2-spreken-sets.ts`'i okur; `getSet()` buna ek olarak `kelime-gorevleri`'ni tanır |
| `content-check.mjs` | Spreken setlerinin resim, replik, ses ve puanlama durumu; kelime kapsaması |
| `export-score-data.mjs` | Spreken görevlerini, puanlama bilgisini ve kalıpları sunucuya kopyalar |
| `media/generate-audio.mjs` | Replik dosyasını okur; görev metni + replik sesleri |
| `media/export-image-prompts.mjs`, `import-images.mjs`, `review-images.mjs` | Set anahtarıyla çalışır; set listesi `sets.mjs`'ten gelir |

## Arayüz (`src/components/`, `src/services/`, `src/store/`)
| Dosya | Bağlılık |
|---|---|
| `study/ExamSimulation.tsx` | Sınav seçimi, simülasyon akışı; `b2SprekenSets`; "B2 Spreken · tam sınav: 13 görev" |
| `study/SetEvalCard.tsx`, `services/setEvalService.ts` | `vaardigheidsscoreTable`, 74/132 geçme çizgisi, Deel'e göre en çok puan (3/13/16) |
| `study/SetResultScreen.tsx` | Sonuç ekranı; "B2 Spreken" başlığı |
| `study/ProgressCard.tsx` | Gelişim grafiği; 250–750 ölçeği, 500 çizgisi |
| `schrijven/SchrijfProgressCard.tsx` | Yazma gelişim kartı: ortak `ProgressChart` + liste; tahmin `summarizeSchrijf`'ten (B2 tablosu), renk `SERIES_COLOR` |
| `home/HomeScreen.tsx` | Konuşma kartı (son tahmin); öteki beceriler "yakında" |
| `dashboard/Dashboard.tsx` | Çalış sekmesi; `currentLevel === 'B2'` dalı, Deel alıştırması |
| `study/VocabDictionary.tsx` | Sözlük doğrudan `b2SprekenWords` okuyor |
| `more/MoreScreen.tsx` | Seviye seçimi; puan açıklaması (132, 500) |
| `more/EvalTestPanel.tsx` | Test setinin görevleri `b2SprekenSets`'ten |
| `more/TopicFrequency.tsx` | "B2" etiketi |
| `layout/AppBar.tsx` | Programma I = B1, II = B2 (doğru, genel) |
| `store/useProgressStore.ts` | Varsayılan seviye B2; `simProgress[key]`, `practiceOrder`, `wordTaskUsed` |
| `store/useContentStore.ts` | Seviyeleri `content.ts`'ten yükler (genel) |
| `types/index.ts` | `SimDeel` ('Deel 1–3'), `SetEvalTask.max` yorumu (3/13/16) |

## Cihaz verisi (IndexedDB, localStorage)
- `nt2-sim` → `recordings` (anahtar `{setKey}/{taskId}/{createdAt}`).
- `nt2-audio` (ders kayıtları, `kelime/<taskId>`).
- `nt2-eval` → `transcripts`, `scores`, `setResults`.
- `nt2-eval-code`, `nt2-evaltest-last`.

Set anahtarları seviye içermiyor (`examen-2025`). B1 setleri eklenince çakışmayı önlemek için ya
anahtarlara seviye öneki eklenir ya da kayıtlar seviyeye göre ayrılır. Bu bir veri taşıma kararıdır
ve kullanıcıya sorulur, çünkü cihazdaki eski kayıtlar etkilenebilir.
