import { useEffect, useRef, useState } from 'react';
import { AlertCircle, FileText, Flag, KeyRound, Loader2 } from 'lucide-react';
import type { SimRecording } from '../../types';
import ScorePanel from './ScorePanel';
import {
  EvalError,
  cachedTranscript,
  getAccessCode,
  setAccessCode,
  setTranscriptFlag,
  transcribeRecording,
  transcriptFlagged,
  type EvalErrorCode,
  type TranscriptResult,
} from '../../services/evalService';

// Evaluation, step 1 (test): sends one saved recording for a verbatim transcript and
// Azure's pronunciation scores. Once a recording has a result, it is shown from the device
// and the button is gone, so the same recording is never sent twice. When the transcript is
// not what was said, the user can mark it: scoring is then off for that recording.

type Lang = 'tr' | 'en';

const ERROR_TEXT: Partial<Record<EvalErrorCode, Record<Lang, string>>> = {
  'no-code':        { tr: 'Önce erişim kodunu gir.', en: 'Enter your access code first.' },
  'bad-code':       { tr: 'Erişim kodu geçersiz.', en: 'The access code is not valid.' },
  'not-configured': { tr: 'Sunucu ayarı eksik (Vercel ortam değişkenleri).', en: 'Server settings are missing (Vercel environment variables).' },
  'too-large':      { tr: 'Kayıt çok büyük.', en: 'The recording is too large.' },
  'too-long':       { tr: 'Kayıt çok uzun (en çok 130 sn).', en: 'The recording is too long (130 s max).' },
  'too-short':      { tr: 'Kayıt çok kısa (en az 1 sn).', en: 'The recording is too short (1 s min).' },
  'bad-audio':      { tr: 'Ses formatı kabul edilmedi.', en: 'The audio format was not accepted.' },
  convert:          { tr: 'Kayıt bu cihazda çevrilemedi.', en: 'The recording could not be converted on this device.' },
  busy:             { tr: 'Ses servisi meşgul; biraz sonra tekrar dene.', en: 'The speech service is busy; try again shortly.' },
  quota:            { tr: 'Ses servisinin ücretsiz kotası dolmuş olabilir.', en: "The speech service's free quota may be used up." },
  timeout:          { tr: 'Zaman aşımı.', en: 'Timed out.' },
  network:          { tr: 'Bağlantı hatası.', en: 'Network error.' },
  server:           { tr: 'Sunucu hatası.', en: 'Server error.' },
};

const WEAK_WORD = 60; // Azure accuracy below this is shown as a weak word

function Score({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="bg-cyber-dark border border-cyber-border rounded-lg px-2 py-1.5 text-center">
      <p className="font-mono text-[7px] text-cyber-muted uppercase tracking-widest">{label}</p>
      <p className="font-mono text-sm font-bold text-cyber-text">{value === null ? '–' : Math.round(value)}</p>
    </div>
  );
}

export default function TranscribePanel({ recording, lang }: { recording: SimRecording; lang: Lang }) {
  const [result, setResult] = useState<TranscriptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<EvalError | null>(null);
  const [hasCode, setHasCode] = useState(() => getAccessCode() !== '');
  const [editingCode, setEditingCode] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [flagged, setFlagged] = useState(false);
  const currentId = useRef(recording.id);

  useEffect(() => {
    currentId.current = recording.id;
    setResult(null);
    setError(null);
    setBusy(false);
    setFlagged(false);
    cachedTranscript(recording.id)
      .then((r) => { if (r && currentId.current === recording.id) setResult(r); })
      .catch(() => undefined);
    transcriptFlagged(recording.id)
      .then((f) => { if (currentId.current === recording.id) setFlagged(f); })
      .catch(() => undefined);
  }, [recording.id]);

  const toggleFlag = () => {
    const next = !flagged;
    setFlagged(next);
    setTranscriptFlag(recording.id, next).catch((e) => console.error('[TranscribePanel] saving the flag failed', e));
  };

  const saveCode = () => {
    setAccessCode(codeInput);
    setCodeInput('');
    setHasCode(getAccessCode() !== '');
    setEditingCode(false);
    setError(null);
  };

  const run = () => {
    if (busy || result) return;
    const id = recording.id;
    setBusy(true);
    setError(null);
    transcribeRecording(recording)
      .then((r) => { if (currentId.current === id) setResult(r); })
      .catch((e: unknown) => {
        if (currentId.current !== id) return;
        const err = e instanceof EvalError ? e : new EvalError('server', String(e));
        setError(err);
        if (err.code === 'bad-code' || err.code === 'no-code') setEditingCode(true);
      })
      .finally(() => { if (currentId.current === id) setBusy(false); });
  };

  const weak = result?.words.filter((w) => w.acc !== null && w.acc < WEAK_WORD) ?? [];

  return (
    <div className="bg-cyber-card border border-cyber-blue/30 rounded-xl p-4 flex flex-col gap-3">
      <p className="font-mono text-[8px] text-cyber-blue uppercase tracking-widest">
        {lang === 'tr' ? 'Değerlendirme · test: yazıya dökme' : 'Evaluation · test: transcript'}
      </p>

      {/* Access code: masked, so it does not show up on screenshots */}
      {!result && (!hasCode || editingCode ? (
        <div className="flex gap-2">
          <input
            type="password"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && codeInput.trim()) saveCode(); }}
            placeholder={lang === 'tr' ? 'Erişim kodu' : 'Access code'}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="flex-1 min-w-0 bg-cyber-dark border border-cyber-border rounded-lg px-3 py-2 font-mono text-xs text-cyber-text placeholder:text-cyber-muted/60"
          />
          <button
            onClick={saveCode}
            disabled={!codeInput.trim()}
            className="flex items-center gap-1.5 px-3 rounded-lg border border-cyber-blue text-cyber-blue font-mono text-[10px] font-bold uppercase tracking-wider disabled:opacity-40"
          >
            <KeyRound size={12} />
            {lang === 'tr' ? 'Kaydet' : 'Save'}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setEditingCode(true)}
          className="self-start font-mono text-[9px] text-cyber-muted underline underline-offset-2"
        >
          {lang === 'tr' ? 'Erişim kodu kayıtlı · değiştir' : 'Access code saved · change'}
        </button>
      ))}

      {!result && (
        <button
          onClick={run}
          disabled={busy || !hasCode}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue text-cyber-blue bg-cyber-blue/10 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyber-blue/20 transition-all disabled:opacity-40"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}
          {busy
            ? (lang === 'tr' ? 'Yazıya dökülüyor…' : 'Transcribing…')
            : (lang === 'tr' ? 'Yazıya dök (test)' : 'Transcribe (test)')}
        </button>
      )}
      {busy && (
        <p className="font-mono text-[9px] text-cyber-muted">
          {lang === 'tr' ? '2 dakikalık kayıtta 1–2 dakika sürebilir. Sayfadan çıkma.' : 'A 2-minute answer can take 1–2 minutes. Stay on this page.'}
        </p>
      )}

      {error && (
        <div className="flex items-start gap-1.5 text-cyber-orange">
          <AlertCircle size={12} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-[10px]">{ERROR_TEXT[error.code]?.[lang] ?? ERROR_TEXT.server![lang]}</p>
            {error.message !== error.code && (
              <p className="font-mono text-[8px] text-cyber-muted break-all mt-0.5">{error.message}</p>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className="flex flex-col gap-2.5">
          <p className={`text-sm leading-relaxed ${flagged ? 'text-cyber-muted line-through decoration-cyber-orange/40' : 'text-cyber-text/90'}`}>
            {result.text || (lang === 'tr' ? '(konuşma bulunamadı)' : '(no speech found)')}
          </p>
          {/* The recognizer can mishear a learner; a wrong transcript would give a wrong score */}
          <button
            onClick={toggleFlag}
            className={`self-start flex items-center gap-1 font-mono text-[9px] underline underline-offset-2 ${
              flagged ? 'text-cyber-orange' : 'text-cyber-muted'
            }`}
          >
            <Flag size={10} />
            {flagged
              ? (lang === 'tr' ? 'Hatalı olarak işaretlendi · geri al' : 'Marked as wrong · undo')
              : (lang === 'tr' ? 'Bu metin söylediğim değil' : 'This is not what I said')}
          </button>
          <p className="font-mono text-[9px] text-cyber-muted">
            {lang === 'tr'
              ? `${result.wordCount} kelime · ${result.wordsPerMinute ?? '–'} kelime/dk · kayıt ${Math.round(result.audioSec)} sn`
              : `${result.wordCount} words · ${result.wordsPerMinute ?? '–'} words/min · ${Math.round(result.audioSec)} s recorded`}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Score label={lang === 'tr' ? 'Doğruluk' : 'Accuracy'} value={result.scores.accuracy} />
            <Score label={lang === 'tr' ? 'Akıcılık' : 'Fluency'} value={result.scores.fluency} />
            <Score label={lang === 'tr' ? 'Telaffuz' : 'Pronunciation'} value={result.scores.pronunciation} />
          </div>
          {weak.length > 0 && (
            <div>
              <p className="font-mono text-[8px] text-cyber-muted uppercase tracking-widest mb-1">
                {lang === 'tr' ? `Zayıf telaffuz (< ${WEAK_WORD})` : `Weak pronunciation (< ${WEAK_WORD})`}
              </p>
              <div className="flex flex-wrap gap-1">
                {weak.map((w, i) => (
                  <span key={i} className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-cyber-orange/40 text-cyber-orange">
                    {w.w} <span className="text-cyber-muted">{Math.round(w.acc!)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
          <p className="font-mono text-[8px] text-cyber-muted leading-relaxed">
            {lang === 'tr'
              ? 'Azure ham puanları (0–100), sınav puanı değil. Sınav ölçütlerine çevrilmiş hâli aşağıda.'
              : 'Raw Azure scores (0–100), not an exam score. The exam criteria are below.'}
          </p>
          <ScorePanel recording={recording} transcript={result} lang={lang} flagged={flagged} />
        </div>
      )}
    </div>
  );
}
