import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Check, ChevronDown, ChevronUp, Maximize2, Mic, RotateCcw, SkipForward, Square, Volume2, ArrowRight, X } from 'lucide-react';
import type { ProgramDay, Word, WordTask } from '../../types';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { getAudio, saveAudio } from '../../services/audioService';
import { useProgressStore } from '../../store/useProgressStore';
import { useContentStore } from '../../store/useContentStore';
import { useBackHandler } from '../../hooks/useBackLayers';
import TaskTable from './TaskTable';

// The speaking step of a day's lesson when the day has word tasks (decision 2026-12-22):
// short tasks that make the learner use the day's words. Each task is modelled on an exam part
// (Deel 1/2/3, with that part's timing) and has a picture that shows the words, or a table
// (Deel 3), as in the exam. Flow per task: the task is read
// aloud → preparation → recording → listen back and mark the words used. No transcription,
// no score, no request to a server. The newest recording per task stays on the device
// (IndexedDB nt2-audio, key kelime/<taskId>); leaving while recording throws the half
// recording away (the recorder's cleanup on unmount).

type Phase = 'idle' | 'listening' | 'preparing' | 'recording' | 'done';

const recKey = (taskId: string) => `kelime/${taskId}`;
const secs = (s: number, tr: boolean) => (s < 60 ? `${s} ${tr ? 'sn' : 's'}` : `${s / 60} ${tr ? 'dk' : 'min'}`);

export default function WordTasks({ day }: { day: ProgramDay }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';
  const tr = lang === 'tr';
  const tasks = day.wordTasks;

  const [idx, setIdx] = useState(0);
  const task: WordTask = tasks[Math.min(idx, tasks.length - 1)];
  const [phase, setPhase] = useState<Phase>('idle');
  const [timeLeft, setTimeLeft] = useState(0);
  const [recUrl, setRecUrl] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [modelOpen, setModelOpen] = useState(false);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const controlsRef = useRef<HTMLDivElement>(null);

  // Back gesture: a full-screen picture closes first (then the lesson's own step back).
  useBackHandler(() => {
    if (!zoomUrl) return false;
    setZoomUrl(null);
    return true;
  });

  const usedAll = useProgressStore((s) => s.wordTaskUsed);
  const setUsed = useProgressStore((s) => s.setWordTaskUsed);
  const getWordById = useContentStore((s) => s.getWordById);
  const used = usedAll[task.id] ?? [];

  const words: Word[] = task.targetWords
    .map((id) => day.vocabulary.find((w) => w.id === id) ?? getWordById(id))
    .filter((w): w is Word => !!w);

  const { error, prepare, start, stop, reset, cleanup } = useAudioRecorder();
  const rafRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);

  const stopAudio = () => {
    const a = audioRef.current;
    if (a) { a.onended = null; a.pause(); }
    audioRef.current = null;
  };
  const showUrl = (url: string | null) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = url;
    setRecUrl(url);
  };

  // Leaving the lesson step: microphone off, a running recording is thrown away.
  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    stopAudio();
    cleanup();
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, [cleanup]);

  // Another task: start clean, then show its newest recording if there is one.
  useEffect(() => {
    let alive = true;
    cancelAnimationFrame(rafRef.current);
    stopAudio();
    reset();
    showUrl(null);
    setPhase('idle');
    setSaveFailed(false);
    setShown(new Set());
    setModelOpen(false);
    setZoomUrl(null);
    getAudio(recKey(task.id)).then((blob) => {
      if (!alive || !blob) return;
      showUrl(URL.createObjectURL(blob));
      setPhase('done');
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task.id]);

  const beginRecording = async () => {
    cancelAnimationFrame(rafRef.current);
    const ok = await start();
    setPhase(ok ? 'recording' : 'idle');
  };

  const finish = async () => {
    cancelAnimationFrame(rafRef.current);
    const id = task.id;
    const r = await stop();
    if (!r) { setPhase('idle'); return; }
    showUrl(URL.createObjectURL(r.blob));
    setPhase('done');
    setUsed(id, []); // a new recording: the words are marked again
    saveAudio(recKey(id), r.blob).then(() => setSaveFailed(false), () => setSaveFailed(true));
  };

  // The countdowns call the newest versions of these (no stale task in the closure).
  const beginRef = useRef(beginRecording);
  const finishRef = useRef(finish);
  beginRef.current = beginRecording;
  finishRef.current = finish;

  // Preparation and speaking countdowns (rAF, no drift)
  useEffect(() => {
    if (phase !== 'preparing' && phase !== 'recording') return;
    const total = phase === 'preparing' ? task.prepSeconds : task.speakSeconds;
    const t0 = performance.now();
    setTimeLeft(total);
    const tick = () => {
      const left = Math.max(0, total - Math.floor((performance.now() - t0) / 1000));
      setTimeLeft(left);
      if (left === 0) {
        if (phase === 'preparing') void beginRef.current();
        else void finishRef.current();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, task.prepSeconds, task.speakSeconds]);

  // "Start": the task is read aloud, then preparation. Audio and microphone both start inside
  // the tap (iOS allows neither later from a timer).
  const begin = async () => {
    cancelAnimationFrame(rafRef.current);
    stopAudio();
    reset();
    setModelOpen(false);
    if (task.audioInstrUrl) {
      const a = new Audio(task.audioInstrUrl);
      audioRef.current = a;
      a.onended = () => setPhase((p) => (p === 'listening' ? 'preparing' : p));
      a.play().catch(() => setPhase((p) => (p === 'listening' ? 'preparing' : p)));
      setPhase('listening');
    }
    const ok = await prepare();
    if (!ok) { stopAudio(); setPhase('idle'); return; }
    if (!task.audioInstrUrl) setPhase('preparing');
  };

  const skipListening = () => {
    stopAudio();
    setPhase('preparing');
  };

  const toggleUsed = (id: string) =>
    setUsed(task.id, used.includes(id) ? used.filter((u) => u !== id) : [...used, id]);

  const toggleShown = (id: string) =>
    setShown((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const busy = phase === 'preparing' || phase === 'recording';

  // The countdown card is taller than the start button it replaces: keep it on screen.
  useEffect(() => {
    if (phase === 'listening' || busy) controlsRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [phase, busy]);
  const isLast = idx >= tasks.length - 1;
  const translation = (w: Word) => w.translations[lang] ?? w.translations.tr ?? w.translations.en ?? '';

  return (
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">

      {/* Which task, and the others of the day */}
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0 flex items-center gap-2">
          <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-cyber-brandsoft text-cyber-brand text-[11px] font-bold">
            Deel {task.deel}
          </span>
          <p className="text-[11px] text-cyber-muted tabular-nums">
            {tr ? `Görev ${idx + 1} / ${tasks.length}` : `Task ${idx + 1} / ${tasks.length}`}
            {' · '}
            {`${secs(task.prepSeconds, tr)} ${tr ? 'hazırlık' : 'prep'} · ${secs(task.speakSeconds, tr)} ${tr ? 'konuşma' : 'speaking'}`}
          </p>
        </div>
        {tasks.length > 1 && (
          <div className="flex gap-1.5" role="tablist" aria-label={tr ? 'Dersin görevleri' : "The lesson's tasks"}>
            {tasks.map((tk, i) => {
              const done = usedAll[tk.id] !== undefined;
              const active = i === idx;
              return (
                <button
                  key={tk.id}
                  role="tab"
                  aria-selected={active}
                  aria-label={`${tr ? 'Görev' : 'Task'} ${i + 1}${done ? (tr ? ', yapıldı' : ', done') : ''}`}
                  disabled={busy && !active}
                  onClick={() => setIdx(i)}
                  className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center transition-all disabled:opacity-40 ${
                    active
                      ? 'bg-cyber-brand text-cyber-surface'
                      : done
                        ? 'bg-cyber-green/15 text-cyber-green'
                        : 'bg-cyber-border/70 text-cyber-muted'}`}
                >
                  {done && !active ? <Check size={13} /> : i + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* The situation */}
      <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-2.5">
        <p className="text-[11px] text-cyber-muted">{task.topicNl}</p>
        <p className="text-sm font-semibold text-cyber-text leading-relaxed">{task.situationNl}</p>
        <div className="border-t border-cyber-border/60 pt-2.5">
          <p className="text-xs text-cyber-muted leading-relaxed">{tr ? task.translations.tr : task.translations.en}</p>
        </div>
      </div>

      {/* What to look at: pictures that show the words, or a table (Deel 3) */}
      <TaskPictures task={task} tr={tr} onZoom={setZoomUrl} />
      {task.tableData && <TaskTable data={task.tableData} />}

      {/* The words to use */}
      <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-2.5">
        <p className="text-xs font-semibold text-cyber-text">
          {tr ? 'Bu kelimeleri kullan' : 'Use these words'}
          <span className="ml-1.5 font-normal text-cyber-muted">{tr ? '· anlamı için dokun' : '· tap for the meaning'}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {words.map((w) => (
            <button
              key={w.id}
              onClick={() => toggleShown(w.id)}
              aria-expanded={shown.has(w.id)}
              className="px-3 py-1.5 rounded-xl border border-cyber-border bg-cyber-surface text-left"
            >
              <span className="text-sm font-semibold text-cyber-text">{w.nl}</span>
              {shown.has(w.id) && <span className="block text-[11px] text-cyber-muted">{translation(w)}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Microphone error */}
      {error && (
        <div className="flex items-start gap-2 bg-cyber-card border border-cyber-warn/50 rounded-xl p-3">
          <AlertCircle size={15} className="text-cyber-warn shrink-0 mt-0.5" />
          <p className="text-xs text-cyber-warn leading-relaxed">
            {error === 'NotAllowedError' || error === 'mic' ? t('errors.audioPermission') : `${t('errors.audioGeneric')} (${error})`}
          </p>
        </div>
      )}

      <div ref={controlsRef} className="flex flex-col gap-4 scroll-mb-28">
      {/* ── Start ── */}
      {phase === 'idle' && (
        <button
          onClick={begin}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
        >
          <Mic size={17} />
          {tr ? 'Başla' : 'Start'}
        </button>
      )}

      {/* ── The task read aloud ── */}
      {phase === 'listening' && (
        <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex items-center gap-3">
          <Volume2 size={18} className="text-cyber-brand shrink-0" />
          <p className="flex-1 text-sm text-cyber-text">{tr ? 'Görev okunuyor…' : 'The task is being read…'}</p>
          <button
            onClick={skipListening}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-cyber-border text-cyber-text text-xs font-semibold"
          >
            <SkipForward size={14} />
            {tr ? 'Atla' : 'Skip'}
          </button>
        </div>
      )}

      {/* ── Countdown: preparation, then speaking ── */}
      {busy && (
        <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className={`text-sm font-bold ${phase === 'recording' ? 'text-cyber-purple' : 'text-cyber-blue'}`}>
              {phase === 'recording'
                ? (tr ? 'Konuş — kaydediliyor' : 'Speak — recording')
                : (tr ? 'Hazırlan' : 'Prepare')}
            </span>
            <span className="tabular-nums text-3xl font-bold text-cyber-text">{timeLeft}</span>
          </div>
          <div className="h-1.5 bg-cyber-border rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${phase === 'recording' ? 'bg-cyber-purple' : 'bg-cyber-blue'}`}
              style={{ width: `${(timeLeft / (phase === 'recording' ? task.speakSeconds : task.prepSeconds)) * 100}%` }}
            />
          </div>
          {phase === 'preparing' ? (
            <button
              onClick={() => void beginRecording()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue text-cyber-blue bg-cyber-blue/10 text-sm font-bold active:scale-[0.99]"
            >
              <Mic size={16} />
              {tr ? 'Hazırım, konuşmaya başla' : "I'm ready, start speaking"}
            </button>
          ) : (
            <button
              onClick={() => void finish()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-warn text-cyber-warn bg-cyber-warn/10 text-sm font-bold active:scale-[0.99]"
            >
              <Square size={15} fill="currentColor" />
              {tr ? 'Durdur' : 'Stop'}
            </button>
          )}
        </div>
      )}

      {/* ── Listen back and mark the words used ── */}
      {phase === 'done' && (
        <>
          <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-3">
            <p className="text-sm font-bold text-cyber-text">{tr ? 'Kendini dinle' : 'Listen to yourself'}</p>
            {recUrl && <audio src={recUrl} controls className="w-full" style={{ colorScheme: 'inherit' }} />}
            {saveFailed && (
              <p className="text-xs text-cyber-warn">
                {tr ? 'Kayıt bu cihaza kaydedilemedi; şimdi dinleyebilirsin ama sayfa yenilenince kaybolur.' : 'The recording could not be saved on this device; you can listen now, but it is gone after a reload.'}
              </p>
            )}
            <div className="border-t border-cyber-border/60 pt-3 flex flex-col gap-2">
              <p className="text-xs font-semibold text-cyber-text">
                {tr ? 'Hangi kelimeleri kullandın?' : 'Which words did you use?'}
                <span className="ml-1.5 font-normal text-cyber-muted tabular-nums">{used.length} / {words.length}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {words.map((w) => {
                  const on = used.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      onClick={() => toggleUsed(w.id)}
                      aria-pressed={on}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-semibold transition-all ${
                        on ? 'border-cyber-green/60 bg-cyber-green/10 text-cyber-green' : 'border-cyber-border text-cyber-muted'}`}
                    >
                      {on && <Check size={14} />}
                      {w.nl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Model answer */}
          <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card overflow-hidden">
            <button
              onClick={() => setModelOpen((v) => !v)}
              aria-expanded={modelOpen}
              className="w-full flex items-center justify-between px-4 py-3 text-left"
            >
              <span className="text-xs font-semibold text-cyber-text">{tr ? 'Örnek cevap' : 'Model answer'}</span>
              {modelOpen ? <ChevronUp size={15} className="text-cyber-muted" /> : <ChevronDown size={15} className="text-cyber-muted" />}
            </button>
            {modelOpen && (
              <p className="px-4 pb-4 text-sm text-cyber-text leading-relaxed">{task.modelAnswer}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={begin}
              className={`flex items-center justify-center gap-1.5 py-3 rounded-xl border border-cyber-border text-cyber-text text-sm font-semibold active:scale-[0.99] ${isLast ? 'flex-1' : 'px-4'}`}
            >
              <RotateCcw size={15} />
              {tr ? 'Tekrar kaydet' : 'Record again'}
            </button>
            {!isLast && (
              <button
                onClick={() => { setIdx(idx + 1); window.scrollTo(0, 0); }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 active:scale-[0.99]"
              >
                {tr ? 'Sonraki görev' : 'Next task'}
                <ArrowRight size={16} />
              </button>
            )}
          </div>
          {isLast && tasks.length > 1 && (
            <p className="text-xs text-cyber-muted text-center">
              {tr ? 'Dersin görevleri bu kadar. Dersi alttan bitirebilirsin.' : "That's all of the lesson's tasks. Finish the lesson below."}
            </p>
          )}
        </>
      )}
      </div>

      {/* Full-screen picture (tap anywhere to close); the timers keep running, as in the exam */}
      {zoomUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3" onClick={() => setZoomUrl(null)}>
          <img src={zoomUrl} alt="" className="max-w-full max-h-full object-contain rounded-lg" />
          <button
            type="button"
            aria-label={tr ? 'Kapat' : 'Close'}
            className="absolute top-4 right-4 p-2 rounded-full bg-cyber-dark/80 text-cyber-text border border-cyber-border"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

/** The task's pictures: one full width, a picture story in two columns. A picture that is not
 *  made yet shows what it will show (npm run images:prompts kelime-gorevleri). */
function TaskPictures({ task, tr, onZoom }: { task: WordTask; tr: boolean; onZoom: (url: string) => void }) {
  const labels = task.imageLabels ?? [];
  if (labels.length === 0) return null;
  const many = labels.length > 1;
  return (
    <div className={many ? 'grid grid-cols-2 gap-2' : ''}>
      {labels.map((label, i) => {
        const url = task.imageUrls?.[i];
        const text = label.replace(/^Plaatje\s*\d+\s*:\s*/i, '');
        return url ? (
          <button
            key={i}
            type="button"
            onClick={() => onZoom(url)}
            aria-label={`${many ? `Plaatje ${i + 1}: ` : ''}${text} · ${tr ? 'büyütmek için dokun' : 'tap to enlarge'}`}
            className="relative block w-full"
          >
            <img src={url} alt="" className="w-full h-auto rounded-xl border border-cyber-border" loading="lazy" />
            {many && (
              <span className="absolute top-1.5 left-1.5 min-w-5 h-5 px-1 rounded-md bg-cyber-dark/80 text-cyber-text text-[11px] font-bold flex items-center justify-center tabular-nums">
                {i + 1}
              </span>
            )}
            <span className="absolute top-1.5 right-1.5 p-1 rounded-md bg-cyber-dark/70 text-cyber-text/80">
              <Maximize2 size={12} />
            </span>
          </button>
        ) : (
          <div key={i} className="rounded-xl border border-dashed border-cyber-border bg-cyber-card p-3 flex flex-col gap-1.5">
            <span className="text-[10px] text-cyber-muted tabular-nums">
              {many ? `Plaatje ${i + 1}` : 'Plaatje'} · {tr ? 'resim hazırlanıyor' : 'picture coming'}
            </span>
            <p className={`${many ? 'text-[11px]' : 'text-xs'} text-cyber-text/80 leading-snug`}>{text}</p>
          </div>
        );
      })}
    </div>
  );
}
