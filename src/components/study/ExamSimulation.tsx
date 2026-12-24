import { useState, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft, Mic, Square, ChevronRight, CheckCircle2,
  AlertCircle, Eye, EyeOff, Calendar, ChevronDown, ChevronUp, ClipboardCheck, Target,
  Image as ImageIcon, Play, Volume2, SkipForward, MessageSquare, Maximize2, X, Save, Loader2, Flag,
} from 'lucide-react';
import { b2SprekenSets } from '../../data/b2-spreken-sets';
import { withMedia } from '../../data/simMedia';
import { practiceSet, practiceKey, taskSource } from '../../data/deelPractice';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import TaskTable from './TaskTable';
import TranscribePanel from './TranscribePanel';
import SetEvalCard from './SetEvalCard';
import SetResultScreen from './SetResultScreen';
import ProgressCard, { HistoryList } from './ProgressCard';
import { useSetEval, type SetEval } from '../../hooks/useSetEval';
import { useProgressStore } from '../../store/useProgressStore';
import { saveSimRecording, listSimRecordings } from '../../services/simRecordingService';
import type { LucideIcon } from 'lucide-react';
import type { ExamSimTask, SetEvalResult, SetEvalTask, SimDeel, SimRecording, SimSet, SimSetKind } from '../../types';
import ScreenHeader from '../ui/ScreenHeader';
import { useBackHandler } from '../../hooks/useBackLayers';

interface Props {
  onClose: () => void;
  /** Shown as the Exams tab: the set selection has no back button. */
  embedded?: boolean;
  /** Called with true while a set is open (intro, tasks, result), so the app can hide its tab bar. */
  onImmersiveChange?: (immersive: boolean) => void;
  /** Practice per Deel (0d): opens straight into this Deel's shuffled task list; no set evaluation. */
  practice?: SimDeel;
  /** Exams tab: the Speaking / Writing switch, under the title of the set list. */
  switcher?: ReactNode;
}

type Phase = 'year-select' | 'intro' | 'listening' | 'preparing' | 'recording' | 'done' | 'finished' | 'result';
type ListenStep = 'instr' | 'prompt';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const DEEL_COLOR: Record<SimDeel, string> = {
  'Deel 1': 'border-cyber-border text-cyber-muted',
  'Deel 2': 'border-cyber-border text-cyber-muted',
  'Deel 3': 'border-cyber-border text-cyber-muted',
};

const CIRCUMFERENCE = 2 * Math.PI * 40;

const SETS: SimSet[] = b2SprekenSets.map((s) => ({ ...s, tasks: s.tasks.map(withMedia) }));
const KINDS: SimSetKind[] = ['examen', 'oefenexamen']; // training sets are not exams (see b2-spreken-sets.ts)
const KIND_ICON: Record<SimSetKind, LucideIcon> = {
  examen: Calendar,
  oefenexamen: ClipboardCheck,
  training: Target,
};

export default function ExamSimulation({ onClose, embedded = false, onImmersiveChange, practice, switcher }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'tr' | 'en';

  const simProgress    = useProgressStore((s) => s.simProgress);
  const setSimProgress = useProgressStore((s) => s.setSimProgress);
  const setPracticeOrder = useProgressStore((s) => s.setPracticeOrder);

  // A practice opens on its task list, in the order kept on the device (see deelPractice.ts).
  const [selectedSet, setSelectedSet] = useState<SimSet | null>(() =>
    practice ? practiceSet(practice, useProgressStore.getState().practiceOrder[practiceKey(practice)]) : null);
  const [tasks,       setTasks]       = useState<ExamSimTask[]>(() => selectedSet?.tasks ?? []);
  const [taskIdx,    setTaskIdx]    = useState(0);
  const [phase,      setPhase]      = useState<Phase>(practice ? 'intro' : 'year-select');

  // Keep the practice order, so the learner continues where they stopped.
  useEffect(() => {
    if (practice && selectedSet) setPracticeOrder(selectedSet.key, selectedSet.tasks.map((t) => t.id));
  }, [practice, selectedSet, setPracticeOrder]);
  const [timeLeft,   setTimeLeft]   = useState(0);
  const [showModel,  setShowModel]  = useState(false);

  const [listenStep, setListenStep] = useState<ListenStep>('instr');
  const [zoomUrl,    setZoomUrl]    = useState<string | null>(null);
  const [saveState,  setSaveState]  = useState<SaveState>('idle');
  const [savedRecs,  setSavedRecs]  = useState<Record<string, SimRecording[]>>({});
  const [lastRec,    setLastRec]    = useState<SimRecording | null>(null);
  const saveTokenRef = useRef(0);
  // The screen the result was opened from, to go back to; and an earlier result being viewed
  // (otherwise the result screen shows the selected set as it stands).
  const [resultFrom, setResultFrom] = useState<'intro' | 'finished' | 'year-select'>('intro');
  const [viewing, setViewing] = useState<{ set: SimSet; result: SetEvalResult } | null>(null);
  const openResult = (from: 'intro' | 'finished' | 'year-select', view: { set: SimSet; result: SetEvalResult } | null = null) => {
    setViewing(view);
    setResultFrom(from);
    setPhase('result');
  };

  useEffect(() => { onImmersiveChange?.(phase !== 'year-select'); }, [phase, onImmersiveChange]);
  useEffect(() => () => onImmersiveChange?.(false), [onImmersiveChange]);

  // The set's evaluation; read again from the device whenever its overview is shown.
  // A practice has no set evaluation: the 500-scale estimate exists only for a full exam.
  const ev = useSetEval(practice ? null : selectedSet);
  const refreshEval = ev.refresh;
  useEffect(() => {
    if (phase === 'intro' || phase === 'finished') refreshEval();
  }, [phase, refreshEval]);

  const rafRef       = useRef<number>(0);
  const startRef     = useRef<number>(0);
  const audioElRef   = useRef<HTMLAudioElement | null>(null);

  const { audioUrl, error, start, stop, reset, cleanup } = useAudioRecorder();
  const startFnRef = useRef(start);
  useEffect(() => { startFnRef.current = start; }, [start]);
  useEffect(() => () => cleanup(), [cleanup]);

  // ── Task audio: instruction read aloud, then the other person's line ─────
  const stopListening = () => {
    const el = audioElRef.current;
    if (!el) return;
    el.onended = null;
    el.pause();
  };
  useEffect(() => () => stopListening(), []);

  // Plays the task's audio, then starts the prep countdown. Must run inside a tap
  // handler: iOS only lets audio.play() start from a user gesture.
  const beginTask = (t: ExamSimTask | undefined) => {
    if (!t) return;
    const queue = [
      t.audioInstrUrl && { step: 'instr' as const, url: t.audioInstrUrl },
      t.audioPromptUrl && { step: 'prompt' as const, url: t.audioPromptUrl },
    ].filter(Boolean) as { step: ListenStep; url: string }[];
    if (queue.length === 0) {
      setPhase('preparing');
      return;
    }
    const el = audioElRef.current ?? (audioElRef.current = new Audio());
    let i = 0;
    const playNext = () => {
      const item = queue[i++];
      if (!item) {
        el.onended = null;
        setPhase('preparing');
        return;
      }
      setListenStep(item.step);
      el.src = item.url;
      el.play().catch(() => {
        el.onended = null;
        setPhase('preparing');
      });
    };
    el.onended = playNext;
    setPhase('listening');
    playNext();
  };

  const skipListening = () => {
    stopListening();
    setPhase('preparing');
  };

  const total = tasks.length;
  const task  = tasks[taskIdx] as ExamSimTask | undefined;

  const setKey = selectedSet?.key ?? '';
  const setTitle = selectedSet?.title ?? '';
  const savedTaskIdx = simProgress[setKey] ?? 0;
  const saveProgress = (idx: number) => setSimProgress(setKey, idx);

  // Stops the recorder and keeps the answer on the device for this set + task.
  const finishRecording = () => {
    const token = ++saveTokenRef.current;
    const taskId = task?.id;
    const key = setKey;
    const settle = (s: SaveState) => { if (saveTokenRef.current === token) setSaveState(s); };
    setSaveState('saving');
    stop()
      .then((res) => {
        if (!res || res.blob.size === 0 || !taskId || !key) return settle('idle');
        return saveSimRecording(key, taskId, res.blob, res.durationMs).then((rec) => {
          if (saveTokenRef.current === token) setLastRec(rec);
          settle('saved');
        });
      })
      .catch((e) => {
        console.error('[ExamSimulation] saving the recording failed', e);
        settle('error');
      });
  };

  // Forgets the last answer; a save still running for it no longer updates the screen.
  const clearSave = () => {
    saveTokenRef.current++;
    setSaveState('idle');
    setLastRec(null);
  };

  // Saved recordings of the chosen set, for the task list on the intro screen
  useEffect(() => {
    if (phase !== 'intro' || !setKey) return;
    let alive = true;
    listSimRecordings(setKey)
      .then((list) => {
        if (!alive) return;
        const byTask: Record<string, SimRecording[]> = {};
        for (const rec of list) (byTask[rec.taskId] ??= []).push(rec);
        setSavedRecs(byTask);
      })
      .catch((e) => console.error('[ExamSimulation] loading recordings failed', e));
    return () => { alive = false; };
  }, [phase, setKey]);

  // Practice: a new shuffled order (start again). Returns the tasks to start from.
  const reshuffle = (): ExamSimTask[] => {
    if (!practice) return tasks;
    const s = practiceSet(practice);
    setSelectedSet(s);
    setTasks(s.tasks);
    return s.tasks;
  };

  const handleSetSelect = (set: SimSet) => {
    setSelectedSet(set);
    setTasks(set.tasks);
    setTaskIdx(0);
    setPhase('intro');
  };

  // ── Prep countdown ───────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'preparing' || !task) return;
    setTimeLeft(task.prepSeconds);
    startRef.current = performance.now();

    const tick = () => {
      const elapsed   = performance.now() - startRef.current;
      const remaining = Math.max(0, task.prepSeconds - Math.floor(elapsed / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        startFnRef.current().then((ok) => {
          if (ok) {
            setTimeLeft(task.speakSeconds);
            setPhase('recording');
          } else {
            setPhase('intro');
          }
        });
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, taskIdx]);

  // ── Speaking countdown ───────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'recording' || !task) return;
    startRef.current = performance.now();

    const tick = () => {
      const elapsed   = performance.now() - startRef.current;
      const remaining = Math.max(0, task.speakSeconds - Math.floor(elapsed / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        finishRecording();
        setPhase('done');
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, taskIdx]);

  const startTask = async () => {
    if (!task) return;
    cancelAnimationFrame(rafRef.current);
    reset();
    setShowModel(false);
    clearSave();
    if (task.prepSeconds > 0 || task.audioInstrUrl) {
      beginTask(task);
    } else {
      const ok = await start();
      if (ok) {
        setTimeLeft(task.speakSeconds);
        setPhase('recording');
      }
    }
  };

  const stopEarly = () => {
    cancelAnimationFrame(rafRef.current);
    finishRecording();
    setPhase('done');
  };

  const nextTask = () => {
    cancelAnimationFrame(rafRef.current);
    reset();
    setShowModel(false);
    clearSave();
    const next = taskIdx + 1;
    if (next >= total) {
      saveProgress(total);
      setPhase('finished');
    } else {
      saveProgress(next);
      setTaskIdx(next);
      beginTask(tasks[next]);
    }
  };

  // Leaving a task (back button or back gesture): the microphone closes, a half recording is not saved.
  const leaveTask = () => { cancelAnimationFrame(rafRef.current); stopListening(); reset(); setPhase('intro'); };

  // The phone's back gesture goes one screen back, as the back buttons do (see useBackLayers).
  // In a practice, back on its task list closes the practice (App does that: return false).
  useBackHandler(() => {
    if (zoomUrl) { setZoomUrl(null); return true; }
    switch (phase) {
      case 'listening': case 'preparing': case 'recording': case 'done':
        leaveTask(); return true;
      case 'result':
        setViewing(null); setPhase(resultFrom); return true;
      case 'finished':
        if (practice) setPhase('intro'); else { setPhase('year-select'); setTasks([]); }
        return true;
      case 'intro':
        if (practice) return false;
        setPhase('year-select'); setTasks([]); setSavedRecs({});
        return true;
      default:
        return false;
    }
  });

  // ── SET SELECT ───────────────────────────────────────────────────────────
  if (phase === 'year-select') {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">
        {embedded ? (
          <div className="px-1">
            <h2 className="text-2xl font-bold text-cyber-text">{lang === 'tr' ? 'Sınavlar' : 'Exams'}</h2>
            <p className="text-xs text-cyber-muted mt-0.5">
              {lang === 'tr' ? 'B2 Spreken · tam sınav: 13 görev, puanlı' : 'B2 Spreken · full exam: 13 tasks, scored'}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-1.5 rounded-lg border border-cyber-border text-cyber-muted hover:text-cyber-text transition-all">
              <ArrowLeft size={16} />
            </button>
            <div>
              <p className="tabular-nums text-[11px] text-cyber-muted">B2 · Spreken</p>
              <h2 className="text-sm font-bold text-cyber-text">{t('simulation.chooseExam')}</h2>
            </div>
          </div>
        )}
        {switcher}

        <ProgressCard lang={lang} sets={SETS} onOpen={(set, r) => openResult('year-select', { set, result: r })} />

        {KINDS.map((kind) => {
          const sets = SETS.filter((s) => s.kind === kind);
          if (!sets.length) return null;
          const KindIcon = KIND_ICON[kind];
          return (
            <section key={kind} className="flex flex-col gap-2.5">
              <h3 className="text-sm font-bold text-cyber-text px-1">
                {t(`simulation.groups.${kind}`)}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {sets.map((set) => {
                  const done = simProgress[set.key] ?? 0;
                  return (
                    <button
                      key={set.key}
                      onClick={() => handleSetSelect(set)}
                      className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4
                        text-left hover:border-cyber-purple/50 transition-all active:scale-[0.98]
                        flex flex-col gap-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <KindIcon size={12} className="text-cyber-muted shrink-0" />
                        <span className="tabular-nums text-[11px] text-cyber-muted">
                          {t(`simulation.kind.${kind}`)}
                        </span>
                      </div>
                      <p className="text-base font-bold text-cyber-text leading-tight">{set.title}</p>
                      <p className="tabular-nums text-[11px] text-cyber-muted">
                        {t('simulation.tasks', { count: set.tasks.length })}
                        {done > 0 && (
                          <span className={done >= set.tasks.length ? 'text-cyber-green' : 'text-cyber-yellow'}>
                            {' · '}{Math.min(done, set.tasks.length)}/{set.tasks.length}
                          </span>
                        )}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  // ── INTRO ────────────────────────────────────────────────────────────────
  if (phase === 'intro' && tasks.length > 0) {
    const deelCounts = tasks.reduce<Record<string, number>>((acc, t) => {
      acc[t.deel] = (acc[t.deel] ?? 0) + 1;
      return acc;
    }, {});
    return (
      <IntroScreen
        lang={lang}
        yearLabel={setTitle}
        tasks={tasks}
        total={total}
        savedTaskIdx={savedTaskIdx}
        deelCounts={deelCounts}
        recordings={savedRecs}
        set={selectedSet}
        ev={ev}
        practice={!!practice}
        onOpenResult={() => openResult('intro')}
        onOpenHistory={(r) => selectedSet && openResult('intro', { set: selectedSet, result: r })}
        onBack={() => {
          if (practice) { onClose(); return; }
          setPhase('year-select'); setTasks([]); setSavedRecs({});
        }}
        onStart={(fromIdx) => { clearSave(); setTaskIdx(fromIdx); saveProgress(fromIdx); beginTask(tasks[fromIdx]); }}
        onRestart={() => {
          clearSave();
          const list = reshuffle();
          saveProgress(0); setTaskIdx(0); beginTask(list[0]);
        }}
      />
    );
  }

  // ── RESULT ───────────────────────────────────────────────────────────────
  if (phase === 'result') {
    const view = viewing ?? (selectedSet && ev.result ? { set: selectedSet, result: ev.result } : null);
    const back = () => { setViewing(null); setPhase(resultFrom); };
    if (!view) {
      return (
        <ScreenHeader onBack={back}>
          <h2 className="text-base font-bold text-cyber-text">{lang === 'tr' ? 'Sonuç' : 'Result'}</h2>
        </ScreenHeader>
      );
    }
    return <SetResultScreen set={view.set} result={view.result} lang={lang} onBack={back} historical={!!viewing} />;
  }

  // ── FINISHED ─────────────────────────────────────────────────────────────
  if (phase === 'finished') {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-24 px-8">
        <CheckCircle2
          size={52}
          className="text-cyber-green"
        />
        <p className="tabular-nums text-xl font-bold text-cyber-green" style={{ textShadow: 'var(--glow-green)' }}>
          {practice
            ? (lang === 'tr' ? 'Alıştırma tamamlandı!' : 'Practice complete!')
            : (lang === 'tr' ? 'Simülasyon tamamlandı!' : 'Simulation complete!')}
        </p>
        <p className="tabular-nums text-xs text-cyber-muted text-center max-w-xs">
          {practice
            ? (lang === 'tr'
              ? `${practice} görevlerinin hepsini (${total}) yaptın. Kayıtların bu cihazda: görev listesinde her görevi açıp dinleyebilir, değerlendirebilir, model cevapla karşılaştırabilirsin.`
              : `You did all ${total} ${practice} tasks. Your recordings are on this device: open any task in the list to listen, evaluate it and compare with the model answer.`)
            : (lang === 'tr'
              ? `${total} görevin hepsini tamamladın. Kayıtların bu cihazda saklandı: sınavın görev listesinde her görevi açıp dinleyebilir, model cevapla karşılaştırabilirsin.`
              : `All ${total} tasks completed. Your recordings are saved on this device: open any task in the exam's task list to listen and compare with the model answer.`)}
        </p>
        {selectedSet && !practice && (
          <div className="w-full max-w-sm">
            <SetEvalCard
              set={selectedSet}
              ev={ev}
              lang={lang}
              onOpenResult={() => openResult('finished')}
            />
          </div>
        )}
        <button
          onClick={practice ? () => setPhase('intro') : () => { setPhase('year-select'); setTasks([]); }}
          className="tabular-nums text-sm font-bold text-cyber-blue border border-cyber-blue px-6 py-3 rounded-xl hover:bg-cyber-blue/10 transition-all"
        >
          {practice
            ? (lang === 'tr' ? 'Görev Listesine Dön' : 'Back to the Task List')
            : (lang === 'tr' ? 'Başka Sınav Seç' : 'Choose Another Exam')}
        </button>
        <button
          onClick={onClose}
          className="tabular-nums text-xs text-cyber-muted hover:text-cyber-text transition-all"
        >
          {practice
            ? (lang === 'tr' ? "Çalış'a Dön" : 'Back to Study')
            : (lang === 'tr' ? 'Ana Sayfaya Dön' : 'Back to Home')}
        </button>
      </div>
    );
  }

  // ── ACTIVE TASK ──────────────────────────────────────────────────────────
  if (!task) return null;

  const timerMax   = phase === 'preparing' ? task.prepSeconds : task.speakSeconds;
  const progress   = timerMax > 0 ? timeLeft / timerMax : 1;
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const isPrepping  = phase === 'preparing';
  const isRecording = phase === 'recording';
  const ringColor   = isRecording ? 'rgb(var(--c-purple))' : isPrepping ? 'rgb(var(--c-blue))' : 'rgb(var(--c-border))';

  const yearLabel = setTitle;

  return (
    <>
    {/* Header: stays in place while the task scrolls */}
    <ScreenHeader onBack={leaveTask}>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="tabular-nums text-[11px] text-cyber-muted truncate">
          {yearLabel} · {lang === 'tr' ? `Görev ${taskIdx + 1} / ${total}` : `Task ${taskIdx + 1} / ${total}`}
        </span>
        <span className={`tabular-nums text-[11px] font-bold px-2 py-0.5 rounded-md border bg-transparent shrink-0 ${DEEL_COLOR[task.deel]}`}>
          {practice ? taskSource(task.id) : task.deel}
        </span>
      </div>
      <div className="h-1 bg-cyber-border rounded-full overflow-hidden">
        <div
          className="h-full bg-cyber-yellow rounded-full transition-all duration-300"
          style={{ width: `${((taskIdx) / total) * 100}%` }}
        />
      </div>
    </ScreenHeader>
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">

      {/* Topic */}
      <div>
        <p className="tabular-nums text-[11px] text-cyber-muted mb-0.5">
          {lang === 'tr' ? 'Konu' : 'Topic'}
        </p>
        <h3 className="text-base font-bold text-cyber-text">{task.topic}</h3>
      </div>

      {/* Images / placeholder cards */}
      {(task.imageUrls.length > 0 || task.imageLabels.length > 0) && (
        <div className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory">
          {(task.imageLabels.length > 0 ? task.imageLabels : task.imageUrls).map((_, i) => {
            const url = task.imageUrls[i];
            const label = task.imageLabels[i] ?? `Plaatje ${i + 1}`;
            const isPlaceholder = !url || url.includes('picsum.photos');
            return isPlaceholder ? (
              <div
                key={i}
                className="shrink-0 snap-start h-36 w-52 rounded-xl border border-dashed border-cyber-border/60 bg-cyber-card flex flex-col justify-between p-3"
              >
                <span className="tabular-nums text-[10px] text-cyber-muted">
                  Plaatje {i + 1}
                </span>
                <p className="text-xs text-cyber-text/80 leading-snug">{label}</p>
                <span className="tabular-nums text-[10px] text-cyber-muted/40 italic">
                  {lang === 'tr' ? 'resim hazırlanıyor' : 'image pending'}
                </span>
              </div>
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => setZoomUrl(url)}
                className={`relative shrink-0 snap-start ${task.imageLabels.length <= 1 ? 'w-full' : ''}`}
              >
                <img
                  src={url}
                  alt={label}
                  className={`rounded-xl border border-cyber-border object-cover ${
                    task.imageLabels.length <= 1 ? 'w-full h-auto' : 'h-44 w-auto'
                  }`}
                  loading="lazy"
                />
                <span className="absolute bottom-1 left-1 tabular-nums text-[10px] bg-cyber-dark/80 text-cyber-muted px-1.5 py-0.5 rounded">
                  P{i + 1}
                </span>
                <span className="absolute top-1.5 right-1.5 p-1 rounded-md bg-cyber-dark/70 text-cyber-text/80">
                  <Maximize2 size={12} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Table */}
      {task.tableData && <TaskTable data={task.tableData} />}

      {/* Instruction */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-4">
        <p className="tabular-nums text-[10px] text-cyber-muted mb-2">
          {lang === 'tr' ? 'Görev' : 'Task'}
        </p>
        <p className="text-sm text-cyber-text leading-relaxed">{task.instructionNl}</p>
      </div>

      {/* Listening: instruction / other person speaking */}
      {phase === 'listening' && (
        <div className="flex items-center gap-3 bg-cyber-card border border-cyber-blue/50 rounded-xl p-4">
          <Volume2 size={20} className="text-cyber-blue animate-pulse shrink-0" />
          <p className="flex-1 tabular-nums text-xs text-cyber-blue">
            {listenStep === 'instr'
              ? (lang === 'tr' ? 'Görev okunuyor…' : 'Reading the task…')
              : (lang === 'tr' ? 'Karşı taraf konuşuyor…' : 'The other person is speaking…')}
          </p>
          <button
            onClick={skipListening}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyber-border text-cyber-muted hover:text-cyber-text tabular-nums text-[10px] transition-all"
          >
            <SkipForward size={12} />
            {lang === 'tr' ? 'Atla' : 'Skip'}
          </button>
        </div>
      )}

      {/* Circular timer */}
      {(isPrepping || isRecording) && (
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex items-center justify-center">
            <svg width="108" height="108" viewBox="0 0 108 108" className="-rotate-90" aria-hidden>
              <circle cx="54" cy="54" r="40" fill="none" strokeWidth="6" style={{ stroke: 'rgb(var(--c-border))' }} />
              <circle
                cx="54" cy="54" r="40" fill="none" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={dashOffset}
                style={{ stroke: ringColor, transition: 'stroke-dashoffset 1s linear, stroke 0.4s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`tabular-nums text-3xl font-bold ${isRecording ? 'text-cyber-purple' : 'text-cyber-blue'}`}
                style={{ textShadow: isRecording ? 'var(--glow-yellow)' : 'var(--glow-blue)' }}
              >
                {timeLeft}
              </span>
              <span className={`text-[11px] mt-0.5 ${isRecording ? 'text-cyber-purple' : 'text-cyber-blue'}`}>
                {isPrepping
                  ? (lang === 'tr' ? 'hazırlık' : 'prepare')
                  : (lang === 'tr' ? 'konuş' : 'speak')}
              </span>
            </div>
          </div>

          {isPrepping && (
            <button
              onClick={async () => {
                cancelAnimationFrame(rafRef.current);
                const ok = await start();
                if (ok) { setTimeLeft(task.speakSeconds); setPhase('recording'); }
              }}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all"
            >
              <Mic size={14} />
              {lang === 'tr' ? 'Hemen Başla' : 'Start Now'}
            </button>
          )}

          {isRecording && (
            <button
              onClick={stopEarly}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-cyber-warn/50 text-cyber-warn bg-cyber-warn/10 text-sm font-bold hover:bg-cyber-warn/20 transition-all"
            >
              <Square size={14} fill="currentColor" />
              {lang === 'tr' ? 'Durdur' : 'Stop'}
            </button>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-cyber-card border border-cyber-warn/50 rounded-xl p-3">
          <AlertCircle size={14} className="text-cyber-warn shrink-0 mt-0.5" />
          <p className="text-xs text-cyber-warn">
            {error === 'NotAllowedError'
              ? (lang === 'tr' ? 'Mikrofon erişimi reddedildi.' : 'Microphone access denied.')
              : (lang === 'tr' ? `Kayıt başlatılamadı (${error}).` : `Could not start recording (${error}).`)}
          </p>
        </div>
      )}

      {/* Start task button — shown before prep/recording begins */}
      {phase !== 'done' && phase !== 'listening' && !isPrepping && !isRecording && (
        <button
          onClick={startTask}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-yellow text-cyber-yellow bg-cyber-yellow/10 tabular-nums text-sm font-bold hover:bg-cyber-yellow/20 transition-all"
        >
          <Mic size={16} />
          {lang === 'tr' ? 'Görevi Başlat' : 'Start Task'}
        </button>
      )}

      {/* Done state */}
      {phase === 'done' && (
        <div className="flex flex-col gap-3">
          {audioUrl && (
            <div className="bg-cyber-card border border-cyber-green/30 rounded-xl p-4">
              <p className="tabular-nums text-[10px] text-cyber-green mb-2">
                {lang === 'tr' ? 'Kaydın' : 'Your recording'}
              </p>
              <audio src={audioUrl} controls className="w-full" style={{ colorScheme: 'inherit' }} />
              {saveState !== 'idle' && (
                <p
                  className={`flex items-center gap-1.5 mt-2 tabular-nums text-[11px] ${
                    saveState === 'error' ? 'text-cyber-warn' : saveState === 'saved' ? 'text-cyber-green' : 'text-cyber-muted'
                  }`}
                >
                  {saveState === 'error' ? <AlertCircle size={11} /> : <Save size={11} />}
                  {saveState === 'saving'
                    ? (lang === 'tr' ? 'Kaydediliyor…' : 'Saving…')
                    : saveState === 'saved'
                      ? (lang === 'tr' ? 'Bu cihaza kaydedildi' : 'Saved on this device')
                      : (lang === 'tr' ? 'Kayıt cihaza yazılamadı' : 'Could not save the recording')}
                </p>
              )}
            </div>
          )}

          {lastRec && lastRec.taskId === task.id && <TranscribePanel recording={lastRec} lang={lang} />}

          {task.promptNl && (
            <div className="flex items-start gap-2 bg-cyber-card border border-cyber-border rounded-xl p-4">
              <MessageSquare size={14} className="text-cyber-muted shrink-0 mt-0.5" />
              <div>
                <p className="tabular-nums text-[10px] text-cyber-muted mb-1">
                  {lang === 'tr' ? 'Karşı tarafın söylediği' : 'What the other person said'}
                </p>
                <p className="text-sm text-cyber-text/90 leading-relaxed">{task.promptNl}</p>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowModel((v) => !v)}
            className="flex items-center justify-between w-full px-4 py-3 rounded-xl border border-cyber-purple text-cyber-purple bg-cyber-purple/5 tabular-nums text-xs font-bold hover:bg-cyber-purple/10 transition-all"
          >
            <span>{lang === 'tr' ? 'Model Cevabı' : 'Model Answer'}</span>
            {showModel ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
          {showModel && (
            <div className="bg-cyber-card border border-cyber-purple/40 rounded-xl p-4">
              <p className="text-sm text-cyber-text/90 leading-relaxed italic">
                "{task.modelAnswer}"
              </p>
            </div>
          )}

          <button
            onClick={nextTask}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-cyber-accent text-cyber-onaccent tabular-nums text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
          >
            {taskIdx + 1 >= total
              ? (lang === 'tr' ? 'Tamamla' : 'Finish')
              : (lang === 'tr' ? 'Sonraki Görev' : 'Next Task')}
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Full-screen picture (tap anywhere to close); timers keep running, as in the exam */}
      {zoomUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-3"
          onClick={() => setZoomUrl(null)}
        >
          <img src={zoomUrl} alt="" className="max-w-full max-h-full object-contain rounded-lg" />
          <button
            type="button"
            aria-label={lang === 'tr' ? 'Kapat' : 'Close'}
            className="absolute top-4 right-4 p-2 rounded-full bg-cyber-dark/80 text-cyber-text border border-cyber-border"
          >
            <X size={18} />
          </button>
        </div>
      )}

    </div>
    </>
  );
}

// ─── IntroScreen ─────────────────────────────────────────────────────────────

interface IntroProps {
  lang: 'tr' | 'en';
  yearLabel: string;
  tasks: ExamSimTask[];
  total: number;
  savedTaskIdx: number;
  deelCounts: Record<string, number>;
  recordings: Record<string, SimRecording[]>;
  set: SimSet | null;
  ev: SetEval;
  /** Practice per Deel: no Deel summary, no set evaluation, rows show where a task comes from. */
  practice: boolean;
  onOpenResult: () => void;
  onOpenHistory: (r: SetEvalResult) => void;
  onBack: () => void;
  onStart: (fromIdx: number) => void;
  onRestart: () => void;
}

function TaskImages({ task, lang }: { task: ExamSimTask; lang: 'tr' | 'en' }) {
  if (task.imageUrls.length === 0 && task.imageLabels.length === 0) return null;
  const count = Math.max(task.imageUrls.length, task.imageLabels.length);
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory">
      {Array.from({ length: count }).map((_, i) => {
        const url = task.imageUrls[i];
        const label = task.imageLabels[i] ?? `Plaatje ${i + 1}`;
        const isPlaceholder = !url || url.includes('picsum.photos');
        return isPlaceholder ? (
          <div
            key={i}
            className="shrink-0 snap-start h-28 w-44 rounded-xl border border-dashed border-cyber-border/60 bg-cyber-dark flex flex-col justify-between p-2.5"
          >
            <span className="tabular-nums text-[10px] text-cyber-muted">
              Plaatje {i + 1}
            </span>
            <p className="text-[10px] text-cyber-text/80 leading-snug">{label}</p>
            <span className="tabular-nums text-[10px] text-cyber-muted/40 italic">
              {lang === 'tr' ? 'resim bekleniyor' : 'image pending'}
            </span>
          </div>
        ) : (
          <div key={i} className="relative shrink-0 snap-start">
            <img
              src={url}
              alt={label}
              className="h-28 w-auto rounded-xl border border-cyber-border object-cover"
              loading="lazy"
            />
            <span className="absolute bottom-1 left-1 tabular-nums text-[10px] bg-cyber-dark/80 text-cyber-muted px-1 py-0.5 rounded">
              P{i + 1}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** The task's score in the set evaluation, in the task list row. */
function TaskScoreBadge({ task, running, lang }: { task: SetEvalTask; running: boolean; lang: 'tr' | 'en' }) {
  if (running) return <Loader2 size={11} className="animate-spin text-cyber-blue" />;
  if (task.status === 'flagged') {
    return <Flag size={11} className="text-cyber-warn" aria-label={lang === 'tr' ? 'hatalı işaretli' : 'marked wrong'} />;
  }
  if (task.status === 'error') {
    return <AlertCircle size={11} className="text-cyber-warn" aria-label={lang === 'tr' ? 'değerlendirilemedi' : 'not evaluated'} />;
  }
  if (task.status !== 'scored') return null;
  const ratio = task.max > 0 ? (task.total ?? 0) / task.max : 0;
  const color = ratio >= 0.67 ? 'text-cyber-green border-cyber-green/40' : ratio >= 0.4 ? 'text-cyber-yellow border-cyber-yellow/40' : 'text-cyber-warn border-cyber-warn/40';
  return (
    <span className={`tabular-nums text-[11px] font-bold border px-1.5 py-0.5 rounded ${color}`}>
      {task.total}/{task.max}
    </span>
  );
}

function SavedRecording({ rec, count, lang }: { rec: SimRecording; count: number; lang: 'tr' | 'en' }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(rec.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [rec]);
  const when = new Date(rec.createdAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  });
  const secs = Math.round(rec.durationMs / 1000);
  return (
    <div className="bg-cyber-dark border border-cyber-green/30 rounded-xl p-3">
      <p className="tabular-nums text-[10px] text-cyber-green mb-1.5">
        {lang === 'tr' ? `Son kaydın · ${when} · ${secs} sn` : `Your last answer · ${when} · ${secs}s`}
        {count > 1 && (
          <span className="text-cyber-muted">
            {lang === 'tr' ? ` · ${count} kayıt saklanıyor` : ` · ${count} kept`}
          </span>
        )}
      </p>
      {url && <audio src={url} controls className="w-full" style={{ colorScheme: 'inherit' }} />}
    </div>
  );
}

function IntroScreen({
  lang, yearLabel, tasks, total, savedTaskIdx,
  deelCounts, recordings, set, ev, practice, onOpenResult, onOpenHistory, onBack, onStart, onRestart,
}: IntroProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggle = (id: string) => setExpandedId((prev) => (prev === id ? null : id));

  return (
    <>
    <ScreenHeader onBack={onBack}>
      <p className="tabular-nums text-[11px] text-cyber-muted truncate">
        B2 · Spreken · {yearLabel}
      </p>
      <h2 className="text-sm font-bold text-cyber-text">
        {practice
          ? (lang === 'tr' ? 'Deel alıştırması' : 'Practice per Deel')
          : (lang === 'tr' ? 'Sınav Simülasyonu' : 'Exam Simulation')}
      </h2>
    </ScreenHeader>
    <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-5">

      {/* Practice: what this list is */}
      {practice && (
        <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card px-4 py-3 flex flex-col gap-1.5">
          <p className="text-sm text-cyber-text">
            {(() => {
              // Deel 3 also holds the Training Deel 3 tasks: say how many come from the exams.
              const extra = tasks.filter((t) => taskSource(t.id).startsWith('Training')).length;
              if (!extra) return lang === 'tr' ? `${total} görev, bütün sınavlardan, karışık sırayla.` : `${total} tasks from all exams, in shuffled order.`;
              return lang === 'tr'
                ? `${total} görev, karışık sırayla: ${total - extra} tanesi bütün sınavlardan, ${extra} tanesi ek alıştırma (Training Deel 3).`
                : `${total} tasks in shuffled order: ${total - extra} from all exams, ${extra} extra practice tasks (Training Deel 3).`;
            })()}
          </p>
          <p className="text-xs text-cyber-muted leading-relaxed">
            {lang === 'tr'
              ? 'Her görevden sonra kaydını yazıya döküp puanlayabilirsin (erişim koduyla). Tahmini yetkinlik puanı (B2 sınırı 500) yalnızca 13 görevli tam sınavda hesaplanır; burada görevin kendi puanı görünür. Alıştırma, sınavlardaki ilerlemeni etkilemez.'
              : 'After each task you can transcribe and score your answer (with an access code). The estimated skill score (B2 line 500) exists only for a full 13-task exam; here you see the task\'s own score. Practice does not change your exam progress.'}
          </p>
        </div>
      )}

      {/* Deel summary cards */}
      {!practice && (
      <div className="grid grid-cols-3 gap-3">
        {(['Deel 1', 'Deel 2', 'Deel 3'] as SimDeel[]).map((d) => (
          <div
            key={d}
            className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-3 text-center"
          >
            <p className={`tabular-nums text-xs font-bold ${DEEL_COLOR[d].split(' ')[1]}`}>{d}</p>
            <p className="tabular-nums text-2xl font-bold text-cyber-text mt-1">{deelCounts[d] ?? 0}</p>
            <p className="tabular-nums text-[10px] text-cyber-muted mt-0.5">
              {lang === 'tr' ? 'görev' : 'tasks'}
            </p>
          </div>
        ))}
      </div>
      )}

      {/* Set evaluation */}
      {set && !practice && <SetEvalCard set={set} ev={ev} lang={lang} onOpenResult={onOpenResult} />}

      {/* The set's earlier evaluations */}
      {!practice && ev.history.length > 0 && !ev.running && (
        <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card px-4 py-3">
          <p className="text-sm font-bold text-cyber-text mb-1">
            {lang === 'tr' ? 'Değerlendirme geçmişi' : 'Evaluation history'}
          </p>
          <HistoryList results={ev.history} lang={lang} onOpen={onOpenHistory} />
        </div>
      )}

      {/* Task list — expandable */}
      <ul className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card divide-y divide-cyber-border/70 overflow-hidden">
        {tasks.map((t, i) => {
          const isOpen = expandedId === t.id;
          const hasMedia = t.imageUrls.length > 0 || t.imageLabels.length > 0;
          const hasTable = !!t.tableData;
          const recs = recordings[t.id] ?? [];
          const evTask = ev.result?.tasks.find((x) => x.taskId === t.id);
          return (
            <li key={t.id} className={isOpen ? 'bg-cyber-purple/[0.03]' : ''}>
              {/* Card header — always visible, tap to toggle */}
              <button
                onClick={() => toggle(t.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
              >
                <span className="tabular-nums text-[11px] text-cyber-muted w-4 shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className={`tabular-nums text-[11px] ${DEEL_COLOR[t.deel].split(' ')[1]}`}>
                    {practice ? taskSource(t.id) : t.deel}
                  </p>
                  <p className="text-sm font-semibold text-cyber-text truncate">{t.topic}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {evTask && <TaskScoreBadge task={evTask} running={ev.running && ev.currentTaskId === t.id} lang={lang} />}
                  {recs.length > 0 && (
                    <Mic size={11} className="text-cyber-green" aria-label={lang === 'tr' ? 'kayıt var' : 'recorded'} />
                  )}
                  {hasMedia && (
                    <ImageIcon size={12} className="text-cyber-muted" />
                  )}
                  {hasTable && (
                    <span className="text-[10px] text-cyber-muted border border-cyber-border px-1 rounded">
                      tbl
                    </span>
                  )}
                  {t.prepSeconds > 0 && (
                    <span className="tabular-nums text-[11px] text-cyber-muted">{t.prepSeconds}s</span>
                  )}
                  <span className="tabular-nums text-[11px] text-cyber-muted">{t.speakSeconds}s</span>
                  {isOpen
                    ? <ChevronUp size={13} className="text-cyber-muted ml-1" />
                    : <ChevronDown size={13} className="text-cyber-muted ml-1" />}
                </div>
              </button>

              {/* Expanded detail */}
              {isOpen && (
                <div className="border-t border-cyber-border/40 px-4 pb-4 flex flex-col gap-3">
                  {/* Instruction */}
                  <div className="pt-3">
                    <p className="tabular-nums text-[10px] text-cyber-muted mb-1.5">
                      {lang === 'tr' ? 'Görev (Hollandaca)' : 'Task (Dutch)'}
                    </p>
                    <p className="text-sm text-cyber-text leading-relaxed">{t.instructionNl}</p>
                  </div>

                  {/* Images */}
                  <TaskImages task={t} lang={lang} />

                  {/* Table */}
                  {t.tableData && <TaskTable data={t.tableData} compact />}

                  {/* Timing row */}
                  <div className="flex items-center gap-3 pt-1">
                    {t.prepSeconds > 0 && (
                      <span className="tabular-nums text-[11px] text-cyber-blue border border-cyber-blue/30 bg-cyber-blue/5 px-2 py-1 rounded-lg">
                        {t.prepSeconds}s {lang === 'tr' ? 'hazırlık' : 'prep'}
                      </span>
                    )}
                    <span className="tabular-nums text-[11px] text-cyber-yellow border border-cyber-yellow/30 bg-cyber-yellow/5 px-2 py-1 rounded-lg">
                      {t.speakSeconds}s {lang === 'tr' ? 'konuşma' : 'speak'}
                    </span>
                  </div>

                  {/* Latest saved answer, and its evaluation (the one the set evaluation uses) */}
                  {recs.length > 0 && <SavedRecording rec={recs[0]} count={recs.length} lang={lang} />}
                  {recs.length > 0 && <TranscribePanel recording={recs[0]} lang={lang} onChange={ev.refresh} />}

                  {/* Direct start button */}
                  <button
                    onClick={() => onStart(i)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                      border border-cyber-purple/40 bg-cyber-purple/5 text-cyber-purple
                      text-xs font-bold
                      hover:bg-cyber-purple/10 transition-all active:scale-[0.99]"
                  >
                    <Play size={13} />
                    {lang === 'tr'
                      ? `${i + 1}. Görevden Başla`
                      : `Start from Task ${i + 1}`}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Start / continue buttons */}
      {savedTaskIdx > 0 && savedTaskIdx < total ? (
        <div className="flex flex-col gap-3">
          <button
            onClick={() => onStart(savedTaskIdx)}
            className="w-full py-3.5 rounded-xl bg-cyber-accent text-cyber-onaccent tabular-nums text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
          >
            {lang === 'tr'
              ? `Kaldığın Yerden Devam Et — Görev ${savedTaskIdx + 1}/${total}`
              : `Continue — Task ${savedTaskIdx + 1}/${total}`}
          </button>
          <button
            onClick={onRestart}
            className="w-full py-3 rounded-xl border border-cyber-border text-cyber-muted tabular-nums text-sm font-bold hover:border-cyber-muted hover:text-cyber-text transition-all active:scale-[0.99]"
          >
            {practice
              ? (lang === 'tr' ? 'Karıştır ve Baştan Başla' : 'Shuffle and Restart')
              : (lang === 'tr' ? 'Baştan Başlat' : 'Restart')}
          </button>
        </div>
      ) : savedTaskIdx >= total ? (
        <button
          onClick={onRestart}
          className="w-full py-3.5 rounded-xl bg-cyber-green/10 border border-cyber-green text-cyber-green tabular-nums text-sm font-bold hover:bg-cyber-green/20 transition-all active:scale-[0.99]"
        >
          {practice
            ? (lang === 'tr' ? 'Karıştır ve Tekrar Başla ✓ Tamamlandı' : 'Shuffle and Restart ✓ Completed')
            : (lang === 'tr' ? 'Tekrar Başlat ✓ Tamamlandı' : 'Restart ✓ Completed')}
        </button>
      ) : (
        <button
          onClick={() => onStart(0)}
          className="w-full py-3.5 rounded-xl bg-cyber-accent text-cyber-onaccent tabular-nums text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99]"
        >
          {practice
            ? (lang === 'tr' ? 'Alıştırmayı Başlat' : 'Start Practice')
            : (lang === 'tr' ? 'Simülasyonu Başlat' : 'Start Simulation')}
        </button>
      )}
    </div>
    </>
  );
}
