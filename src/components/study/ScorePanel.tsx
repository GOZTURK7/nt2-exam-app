import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, ChevronDown, Gauge, Loader2, RefreshCw, X } from 'lucide-react';
import type { SimRecording } from '../../types';
import {
  DEFAULT_SCORE_MODEL,
  EvalError,
  SCORE_MODELS,
  cachedScores,
  getAccessCode,
  isCurrentRubric,
  scoreRecording,
  type ScoreCriterion,
  type ScoreModel,
  type ScoreResult,
  type TranscriptResult,
} from '../../services/evalService';
import { isAdminState, useEvalAccess } from '../../hooks/useEvalAccess';

// Evaluation, step 2: rubric score of a transcribed recording by Claude. One score per
// recording, model and rubric version (after the instructions change, an old score can be
// scored again with one tap). Haiku by default; Opus and Sonnet stay behind "other models", for
// calibration, shown only to admins (the server allows them only for admins as well).

type Lang = 'tr' | 'en';

export const MODEL_LABEL: Record<ScoreModel, string> = { opus: 'Opus 5.5', sonnet: 'Sonnet 5.5', haiku: 'Haiku 5.5' };

export const CRITERION_LABEL: Record<ScoreCriterion['key'], string> = {
  inhoud: 'inhoud',
  woordZinsvorming: 'woord- en zinsvorming',
  woordkeus: 'woordkeus',
  woordenschat: 'woordenschat',
  coherentie: 'coherentie',
  uitspraak: 'uitspraak',
  tempo: 'tempo',
};

const ERROR_TEXT: Partial<Record<EvalError['code'], Record<Lang, string>>> = {
  'no-code':        { tr: 'Önce erişim kodunu gir.', en: 'Enter your access code first.' },
  'bad-code':       { tr: 'Erişim kodu geçersiz.', en: 'The access code is not valid.' },
  'not-configured': { tr: 'Sunucu ayarı eksik (Vercel ortam değişkenleri).', en: 'Server settings are missing (Vercel environment variables).' },
  'llm-auth':       { tr: 'Claude API anahtarı reddedildi (süresi dolmuş ya da yanlış olabilir).', en: 'The Claude API key was refused (expired or wrong).' },
  'llm-error':      { tr: 'Claude hatası (kredi bitmiş olabilir).', en: 'Claude error (the credit may be used up).' },
  busy:             { tr: 'Claude şu an meşgul; biraz sonra tekrar dene.', en: 'Claude is busy; try again shortly.' },
  timeout:          { tr: 'Zaman aşımı.', en: 'Timed out.' },
  refused:          { tr: 'Claude bu cevabı değerlendirmeyi reddetti.', en: 'Claude declined to score this answer.' },
  'output-cut':     { tr: 'Cevap sınırı doldu, değerlendirme yarım kaldı.', en: 'The answer hit its length limit.' },
  'bad-output':     { tr: 'Claude beklenmeyen bir biçimde cevap verdi.', en: 'Claude answered in an unexpected format.' },
  'bad-request':    { tr: 'İstek reddedildi.', en: 'The request was refused.' },
  'model-not-allowed': { tr: 'Bu model bu erişim kodu için açık değil.', en: 'This model is not enabled for this access code.' },
  network:          { tr: 'Bağlantı hatası.', en: 'Network error.' },
};

function CriterionRow({ c, lang }: { c: ScoreCriterion; lang: Lang }) {
  return (
    <div className="flex gap-2.5">
      <div className="shrink-0 w-11 text-center tabular-nums text-xs font-bold text-cyber-text bg-cyber-dark border border-cyber-border rounded-md py-1">
        {c.score === null ? '–' : c.score}<span className="text-cyber-muted font-normal">/{c.max}</span>
      </div>
      <div className="min-w-0">
        <p className="tabular-nums text-[11px] text-cyber-muted">
          {CRITERION_LABEL[c.key]}
          {c.provisional && (
            <span className="ml-1.5 text-cyber-orange normal-case tracking-normal">
              {lang === 'tr' ? '· geçici eşik' : '· provisional'}
            </span>
          )}
        </p>
        <p className="text-xs text-cyber-text/85 leading-relaxed">{c.reason}</p>
      </div>
    </div>
  );
}

/** One task's full score: criteria, asked elements, errors, feedback. Also used by the set result. */
export function ResultView({ r, lang, flagged }: { r: ScoreResult; lang: Lang; flagged: boolean }) {
  const tr = lang === 'tr';
  return (
    <div className="flex flex-col gap-3">
      {flagged && (
        <p className="text-xs text-cyber-orange">
          {tr
            ? 'Yazıya dökmeyi hatalı işaretledin: bu puan güvenilir değil.'
            : 'You marked the transcript as wrong: this score is not reliable.'}
        </p>
      )}
      <div className="flex items-end justify-between">
        <p className="tabular-nums text-2xl font-bold text-cyber-text">
          {r.total}<span className="text-sm text-cyber-muted font-bold"> / {r.max}</span>
        </p>
        <p className="tabular-nums text-[11px] text-cyber-muted text-right">
          {tr ? 'tahmini · ' : 'estimate · '}
          {MODEL_LABEL[r.model]}
          {r.usage && ` · ≈ $${r.usage.costUsd.toFixed(3)}`}
        </p>
      </div>

      {r.precondition === 0 && (
        <p className="text-xs text-cyber-orange">
          {tr ? 'Ön koşul sağlanmadı: cevap değerlendirilemedi.' : 'Precondition not met: the answer could not be scored.'}
        </p>
      )}

      <div className="flex flex-col gap-2">
        {r.criteria.map((c) => <CriterionRow key={c.key} c={c} lang={lang} />)}
      </div>

      {r.elements.length > 0 && (
        <div>
          <p className="tabular-nums text-[10px] text-cyber-muted mb-1">
            {tr ? 'İstenenler' : 'What the task asks'}
          </p>
          <ul className="flex flex-col gap-1">
            {r.elements.map((e, i) => (
              <li key={i} className="flex gap-1.5 text-xs leading-snug">
                {e.present
                  ? <Check size={12} className="shrink-0 mt-0.5 text-cyber-green" />
                  : <X size={12} className="shrink-0 mt-0.5 text-cyber-orange" />}
                <span className="text-cyber-text/85">
                  {e.element}
                  {e.note && <span className="text-cyber-muted"> — {e.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.errors.length > 0 && (
        <div>
          <p className="tabular-nums text-[10px] text-cyber-muted mb-1">
            {tr ? 'Hatalar' : 'Errors'}
          </p>
          <ul className="flex flex-col gap-1">
            {r.errors.map((e, i) => (
              <li key={i} className="text-xs leading-snug">
                <span className="text-cyber-orange line-through decoration-cyber-orange/50">{e.fragment}</span>
                <span className="text-cyber-muted"> → </span>
                <span className="text-cyber-green">{e.correction}</span>
                <span className="tabular-nums text-[10px] text-cyber-muted ml-1.5">
                  {e.category === 'woordkeus' ? 'woordkeus' : tr ? `kat. ${e.category}` : `cat. ${e.category}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.feedback && <p className="text-sm text-cyber-text/90 leading-relaxed">{r.feedback}</p>}

      {r.unsureWords && r.unsureWords.length > 0 && (
        <p className="tabular-nums text-[10px] text-cyber-muted leading-relaxed">
          {tr ? 'Azure’un emin olmadığı kelimeler: ' : 'Words Azure was least sure of: '}
          <span className="text-cyber-text/70">{r.unsureWords.join(', ')}</span>
        </p>
      )}

      <p className="tabular-nums text-[10px] text-cyber-muted leading-relaxed">
        {tr
          ? 'Tahmini puan, resmî puan değil. uitspraak ve tempo eşikleri henüz kalibre edilmedi.'
          : 'An estimate, not an official score. The uitspraak and tempo thresholds are not calibrated yet.'}
        {!r.scoringApproved && (tr ? ' Bu görevin puanlama bilgisi henüz taslak.' : ' This task’s scoring info is still a draft.')}
        {r.rubricVersion && ` · rubric ${r.rubricVersion}`}
      </p>
    </div>
  );
}

export default function ScorePanel({
  recording, transcript, lang, flagged, onScored,
}: { recording: SimRecording; transcript: TranscriptResult; lang: Lang; flagged: boolean; onScored?: () => void }) {
  const [scores, setScores] = useState<Partial<Record<ScoreModel, ScoreResult>>>({});
  const [model, setModel] = useState<ScoreModel>(DEFAULT_SCORE_MODEL);
  const [showAll, setShowAll] = useState(false);
  const [busy, setBusy] = useState<ScoreModel | null>(null);
  const [error, setError] = useState<EvalError | null>(null);
  const currentId = useRef(recording.id);
  const admin = isAdminState(useEvalAccess(getAccessCode()));

  useEffect(() => {
    currentId.current = recording.id;
    setScores({});
    setError(null);
    setBusy(null);
    cachedScores(recording.id)
      .then((s) => {
        if (currentId.current !== recording.id) return;
        setScores(s);
        // Show the other models when this recording already has a score from one of them.
        if (SCORE_MODELS.some((m) => m !== DEFAULT_SCORE_MODEL && s[m])) setShowAll(true);
      })
      .catch(() => undefined);
  }, [recording.id]);

  const run = () => {
    const have = scores[model];
    if (busy || flagged || (have && isCurrentRubric(have))) return;
    const id = recording.id;
    const m = model;
    setBusy(m);
    setError(null);
    scoreRecording(recording, transcript, m, lang)
      .then((r) => { if (currentId.current === id) setScores((s) => ({ ...s, [m]: r })); onScored?.(); })
      .catch((e: unknown) => {
        if (currentId.current === id) setError(e instanceof EvalError ? e : new EvalError('server', String(e)));
      })
      .finally(() => { if (currentId.current === id) setBusy(null); });
  };

  const shown = scores[model];
  const outdated = shown !== undefined && !isCurrentRubric(shown);
  const tr = lang === 'tr';

  return (
    <div className="flex flex-col gap-3 pt-3 border-t border-cyber-border">
      <p className="tabular-nums text-[10px] text-cyber-blue">
        {tr ? 'Değerlendirme · puan' : 'Evaluation · score'}
      </p>

      {/* Model choice (calibration): the same answer can be scored once by each model */}
      {showAll && admin && (
        <div className="grid grid-cols-3 gap-1.5">
          {SCORE_MODELS.map((m) => (
            <button
              key={m}
              onClick={() => { setModel(m); setError(null); }}
              disabled={busy !== null}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border tabular-nums text-[10px] font-bold transition-all disabled:opacity-50 ${
                model === m ? 'border-cyber-blue text-cyber-blue bg-cyber-blue/10' : 'border-cyber-border text-cyber-muted'
              }`}
            >
              {scores[m] && <Check size={10} className="text-cyber-green" />}
              {MODEL_LABEL[m]}
            </button>
          ))}
        </div>
      )}

      {!shown && flagged && (
        <p className="text-xs text-cyber-orange leading-relaxed">
          {tr
            ? 'Puanlama kapalı: metin söylediğini yansıtmıyorsa puan da yanlış olur. Görevi yeniden kaydedip tekrar dene.'
            : 'Scoring is off: a wrong transcript gives a wrong score. Record the task again and retry.'}
        </p>
      )}
      {!shown && !flagged && (
        <button
          onClick={run}
          disabled={busy !== null}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue text-cyber-blue bg-cyber-blue/10 tabular-nums text-xs font-bold hover:bg-cyber-blue/20 transition-all disabled:opacity-40"
        >
          {busy === model ? <Loader2 size={14} className="animate-spin" /> : <Gauge size={14} />}
          {busy === model
            ? (tr ? 'Puanlanıyor…' : 'Scoring…')
            : (tr ? `Puanla · ${MODEL_LABEL[model]}` : `Score · ${MODEL_LABEL[model]}`)}
        </button>
      )}
      {busy && (
        <p className="tabular-nums text-[11px] text-cyber-muted">
          {tr ? 'Genelde 10–60 saniye sürer. Sayfadan çıkma.' : 'Usually takes 10–60 seconds. Stay on this page.'}
        </p>
      )}
      {!showAll && !busy && admin && (
        <button
          onClick={() => setShowAll(true)}
          className="self-start flex items-center gap-1 tabular-nums text-[11px] text-cyber-muted underline underline-offset-2"
        >
          <ChevronDown size={10} />
          {tr ? 'Diğer modeller (kalibrasyon)' : 'Other models (calibration)'}
        </button>
      )}

      {error && (
        <div className="flex items-start gap-1.5 text-cyber-orange">
          <AlertCircle size={12} className="shrink-0 mt-0.5" />
          <div>
            <p className="tabular-nums text-[10px]">{ERROR_TEXT[error.code]?.[lang] ?? (tr ? 'Sunucu hatası.' : 'Server error.')}</p>
            {error.message !== error.code && (
              <p className="tabular-nums text-[10px] text-cyber-muted break-all mt-0.5">{error.message}</p>
            )}
          </div>
        </div>
      )}

      {/* Only the admin scores an answer again (user decision 2026-12-21); a user takes the task again instead. */}
      {outdated && !flagged && admin && (
        <button
          onClick={run}
          disabled={busy !== null}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-cyber-yellow/60 text-cyber-yellow bg-cyber-yellow/10 tabular-nums text-[10px] font-bold hover:bg-cyber-yellow/20 transition-all disabled:opacity-40"
        >
          {busy === model ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
          {busy === model
            ? (tr ? 'Puanlanıyor…' : 'Scoring…')
            : (tr
              ? `Puanlama kuralları güncellendi · yeniden puanla (${MODEL_LABEL[model]})`
              : `Scoring rules updated · score again (${MODEL_LABEL[model]})`)}
        </button>
      )}

      {shown && <ResultView r={shown} lang={lang} flagged={flagged} />}
    </div>
  );
}
