// The writing task practice (user decision 2026-12-31: "bir ile üç"): every task of one type
// from all writing exams plus the extra tasks, one by one in a shuffled order. It mirrors the
// speaking practice per Deel: a task list, then one task at a time. No timer (the exam has one
// timer for all ten tasks, none per task). A handed-in answer is locked; it can then be scored
// with a tap (access code, same cost rules as the exam) and compared with the model answer.
// "Write again" opens an empty field; the last three handed-in answers of a task stay.
import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Eye, EyeOff, Gauge, Keyboard, Loader2,
  RotateCcw, Shuffle, X,
} from 'lucide-react';
import type { SchrijfTask, SchrijfTaskType } from '../../types';
import { PRACTICE_GROUP, isExtraTask, schrijfPracticeTasks, schrijfTaskSource, shuffledOrder } from '../../data/schrijfPractice';
import { withSchrijfMedia } from '../../data/simMedia';
import { doneInRound, handedIn, useSchrijfOefenStore, type PracticeAttempt } from '../../store/useSchrijfOefenStore';
import { IDLE_RUN, useSchrijfEvalStore, type SchrijfScore, type SchrijfTaskResult } from '../../store/useSchrijfEvalStore';
import { countWords } from '../../store/useSchrijvenStore';
import { isCurrentSchrijf, practiceRunKey, scoreKey, scorePracticeTask } from '../../services/schrijfEvalService';
import { DEFAULT_SCORE_MODEL, getAccessCode } from '../../services/evalService';
import { isAdminState, useEvalAccess } from '../../hooks/useEvalAccess';
import { useBackHandler } from '../../hooks/useBackLayers';
import ScreenHeader from '../ui/ScreenHeader';
import AccessCodeField from '../study/AccessCodeField';
import { TaskView, paragraphs } from './TaskView';
import { ERROR_TEXT, TaskScoreBadge, TaskScorePanel } from './SchrijfEval';

type Lang = 'tr' | 'en';

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';
const ACCENT = 'flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99] disabled:opacity-40';
const SECONDARY = 'flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-cyber-border text-cyber-text text-sm font-semibold hover:border-cyber-muted transition-all active:scale-[0.99] disabled:opacity-30';

const scored = (taskId: string, score?: SchrijfScore): SchrijfTaskResult | undefined =>
  score ? { taskId, status: 'scored', score } : undefined;

const dateLabel = (at: number, lang: Lang) =>
  new Date(at).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

interface Props {
  type: SchrijfTaskType;
  lang: Lang;
  onClose: () => void;
}

export default function SchrijfPractice({ type, lang, onClose }: Props) {
  const tr = lang === 'tr';
  const stored = useSchrijfOefenStore((s) => s.order[type]);
  const roundStart = useSchrijfOefenStore((s) => s.round[type] ?? 0);
  const states = useSchrijfOefenStore((s) => s.tasks);
  const setOrder = useSchrijfOefenStore((s) => s.setOrder);
  const newRound = useSchrijfOefenStore((s) => s.newRound);
  const scores = useSchrijfEvalStore((s) => s.scores);
  const tasks = useMemo(() => schrijfPracticeTasks(type, stored).map(withSchrijfMedia), [type, stored]);
  const [idx, setIdx] = useState<number | null>(null);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const [confirmShuffle, setConfirmShuffle] = useState(false);

  // Keep the order, so the learner continues where they stopped.
  useEffect(() => {
    const ids = tasks.map((t) => t.id);
    if (!stored || stored.join('|') !== ids.join('|')) setOrder(type, ids);
  }, [tasks, stored, type, setOrder]);

  // The phone's back gesture: the picture first, then from a task back to the list; the list
  // itself is closed by App.
  useBackHandler(() => {
    if (zoomUrl) { setZoomUrl(null); return true; }
    if (idx !== null) { setIdx(null); window.scrollTo(0, 0); return true; }
    return false;
  });

  const group = PRACTICE_GROUP[type];
  const total = tasks.length;
  const done = tasks.filter((t) => doneInRound(states[t.id], roundStart)).length;
  const next = tasks.findIndex((t) => !doneInRound(states[t.id], roundStart));
  const extra = tasks.filter((t) => isExtraTask(t.id)).length;
  const go = (i: number | null) => { setIdx(i); window.scrollTo(0, 0); };
  const shuffleAgain = () => { newRound(type, shuffledOrder(type)); setConfirmShuffle(false); window.scrollTo(0, 0); };
  const subtitle = `B2 · Schrijven · ${tr ? `${group.nrs}. görevler` : `tasks ${group.nrs}`}`;

  if (idx !== null && tasks[idx]) {
    return (
      <>
        <PracticeTask
          key={tasks[idx].id}
          task={tasks[idx]}
          i={idx}
          total={total}
          subtitle={subtitle}
          roundStart={roundStart}
          lang={lang}
          onBack={() => go(null)}
          onPrev={() => go(idx - 1)}
          onNext={() => go(idx + 1 < total ? idx + 1 : null)}
          onZoom={setZoomUrl}
        />
        {zoomUrl && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setZoomUrl(null)}>
            <button aria-label={tr ? 'Kapat' : 'Close'} className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white">
              <X size={22} />
            </button>
            <img src={zoomUrl} alt="" className="max-w-full max-h-full object-contain" />
          </div>
        )}
      </>
    );
  }

  return (
    <div className="pb-6">
      <ScreenHeader onBack={onClose}>
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">{subtitle}</p>
        <h2 className="text-sm font-bold text-cyber-text">{group[lang]}</h2>
      </ScreenHeader>
      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        <section className={`${CARD} px-4 py-3 flex flex-col gap-1.5`}>
          <p className="text-sm text-cyber-text">
            {extra
              ? (tr
                ? `${total} görev, karışık sırayla: ${total - extra} tanesi deneme sınavlarından, ${extra} tanesi ek görev.`
                : `${total} tasks in shuffled order: ${total - extra} from the practice exams, ${extra} extra tasks.`)
              : (tr ? `${total} görev, bütün deneme sınavlarından, karışık sırayla.` : `${total} tasks from all practice exams, in shuffled order.`)}
          </p>
          <p className="text-xs text-cyber-muted leading-relaxed">
            {tr
              ? 'Süre yok. Cevabını teslim edince kilitlenir; sonra tek dokunuşla puanlatabilir (erişim koduyla) ve model cevapla karşılaştırabilirsin. Tahmini yetkinlik puanı (B2 sınırı 500) yalnızca tam sınavda hesaplanır; burada görevin kendi puanı görünür. Alıştırma, sınavlardaki cevaplarını etkilemez.'
              : 'No timer. A handed-in answer is locked; you can then score it with one tap (with an access code) and compare it with the model answer. The estimated skill score (B2 line 500) exists only for a full exam; here you see the task\'s own score. Practice does not change your exam answers.'}
          </p>
          <p className="flex items-start gap-1.5 text-xs text-cyber-muted leading-relaxed">
            <Keyboard size={13} className="shrink-0 mt-0.5" />
            {tr
              ? 'Sınavda yazım denetimi yok: klavyende otomatik düzeltme ve öneriler açıksa kapat.'
              : 'The exam has no spell check: turn off autocorrect and suggestions on your keyboard.'}
          </p>
        </section>

        <ul className={`${CARD} divide-y divide-cyber-border/70 overflow-hidden`}>
          {tasks.map((t, i) => {
            const st = states[t.id];
            const last = st?.attempts[0];
            const res = last ? scored(t.id, scores[scoreKey(t.id, DEFAULT_SCORE_MODEL, last.text)]) : undefined;
            const isDone = doneInRound(st, roundStart);
            const writing = !isDone && !!st?.draft?.trim();
            return (
              <li key={t.id}>
                <button onClick={() => go(i)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-cyber-dark/50 transition-colors">
                  <span className="tabular-nums text-[11px] text-cyber-muted w-5 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="tabular-nums text-[11px] text-cyber-blue">{schrijfTaskSource(t.id, lang)}</p>
                    <p className="text-sm font-semibold text-cyber-text truncate">{t.title}</p>
                  </div>
                  {res ? <TaskScoreBadge res={res} />
                    : isDone ? <CheckCircle2 size={14} className="text-cyber-green shrink-0" aria-label={tr ? 'teslim edildi' : 'handed in'} />
                    : writing ? <span className="text-[11px] text-cyber-yellow shrink-0">{tr ? 'yazılıyor' : 'writing'}</span>
                    : null}
                  <ChevronRight size={16} className="text-cyber-muted shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-2.5">
          {next >= 0 ? (
            <button onClick={() => go(next)} className={ACCENT}>
              {done === 0
                ? (tr ? 'Alıştırmaya başla' : 'Start the practice')
                : (tr ? `Devam et · görev ${next + 1}/${total}` : `Continue · task ${next + 1}/${total}`)}
              <ArrowRight size={18} />
            </button>
          ) : (
            <p className={`${CARD} px-4 py-3 text-sm text-cyber-text leading-relaxed`}>
              {tr
                ? `Bu türün ${total} görevinin hepsini teslim ettin. Her görevi listeden açıp puanına ve model cevaba bakabilirsin.`
                : `You handed in all ${total} tasks of this type. Open any task in the list to see its score and the model answer.`}
            </p>
          )}
          {done > 0 && (confirmShuffle ? (
            <div className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
              <p className="text-xs text-cyber-text leading-relaxed">
                {tr
                  ? 'Görevler yeni bir sırayla gelir ve hepsi yeniden boş açılır. Teslim ettiğin cevaplar ve puanları her görevin altında kalır.'
                  : 'The tasks come in a new order and all open empty again. Your handed-in answers and their scores stay under each task.'}
              </p>
              <div className="flex gap-2">
                <button onClick={() => setConfirmShuffle(false)} className={`${SECONDARY} flex-1`}>{tr ? 'Vazgeç' : 'Cancel'}</button>
                <button onClick={shuffleAgain} className={`${next >= 0 ? SECONDARY : ACCENT} flex-1`}>
                  <Shuffle size={15} /> {tr ? 'Karıştır' : 'Shuffle'}
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setConfirmShuffle(true)} className={next >= 0 ? SECONDARY : ACCENT}>
              <Shuffle size={15} /> {tr ? 'Karıştır ve baştan başla' : 'Shuffle and start again'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── One task: write, hand in, score, compare ──────────────────────────────────

function PracticeTask({ task, i, total, subtitle, roundStart, lang, onBack, onPrev, onNext, onZoom }: {
  task: SchrijfTask;
  i: number;
  total: number;
  subtitle: string;
  roundStart: number;
  lang: Lang;
  onBack: () => void;
  onPrev: () => void;
  onNext: () => void;
  onZoom: (url: string) => void;
}) {
  const tr = lang === 'tr';
  const st = useSchrijfOefenStore((s) => s.tasks[task.id]);
  const setDraft = useSchrijfOefenStore((s) => s.setDraft);
  const handIn = useSchrijfOefenStore((s) => s.handIn);
  const rewrite = useSchrijfOefenStore((s) => s.rewrite);
  const scores = useSchrijfEvalStore((s) => s.scores);
  const run = useSchrijfEvalStore((s) => s.runs[practiceRunKey(task.id)]) ?? IDLE_RUN;
  const [hasCode, setHasCode] = useState(() => getAccessCode() !== '');
  // Only the admin scores an answer again after the instructions changed (user decision 2026-12-21).
  const admin = isAdminState(useEvalAccess(hasCode ? getAccessCode() : ''));
  const [showModel, setShowModel] = useState(false);
  const [openEarlier, setOpenEarlier] = useState<number | null>(null);

  const shown = handedIn(st, roundStart);
  const value = shown ? shown.text : (st?.draft ?? '');
  const score = shown ? scores[scoreKey(task.id, DEFAULT_SCORE_MODEL, shown.text)] : undefined;
  const earlier = (st?.attempts ?? []).filter((a) => a !== shown);
  const last = i === total - 1;
  const source = schrijfTaskSource(task.id, lang);

  return (
    <div className="pb-28">
      <ScreenHeader onBack={onBack}>
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">{subtitle}</p>
        <h2 className="text-sm font-bold text-cyber-text">{tr ? `Görev ${i + 1} / ${total}` : `Task ${i + 1} of ${total}`}</h2>
      </ScreenHeader>

      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        <TaskView
          task={task}
          value={value}
          onChange={(text) => setDraft(task.id, text)}
          lang={lang}
          onZoom={onZoom}
          source={source}
          readOnly={!!shown}
        />

        {shown && (
          <>
            {!score && (
              <section className={`${CARD} px-4 py-3 flex flex-col gap-2.5`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-cyber-text">{tr ? 'Teslim edildi' : 'Handed in'}</p>
                  <span className="tabular-nums text-[10px] text-cyber-muted border border-cyber-border px-1.5 py-0.5 rounded shrink-0">
                    {tr ? 'tahmini' : 'estimate'}
                  </span>
                </div>
                {run.running ? (
                  <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue/50 text-cyber-blue bg-cyber-blue/10 text-xs font-bold">
                    <Loader2 size={14} className="animate-spin" /> {tr ? 'Değerlendiriliyor…' : 'Evaluating…'}
                  </div>
                ) : !hasCode ? (
                  <div className="flex flex-col gap-1.5">
                    <p className="text-[11px] text-cyber-muted">{tr ? 'Değerlendirme için erişim kodu gerekir.' : 'Evaluation needs an access code.'}</p>
                    <AccessCodeField lang={lang} onSaved={() => setHasCode(getAccessCode() !== '')} />
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-cyber-text leading-relaxed">
                      {tr
                        ? 'Cevabın resmî modelin ölçütleriyle puanlanır. Puan bir tahmindir, resmî puan değildir.'
                        : 'Your answer is scored with the criteria of the official model. The score is an estimate, not an official score.'}
                    </p>
                    <button onClick={() => scorePracticeTask(task.id, shown.text, lang)} className={ACCENT}>
                      <Gauge size={16} /> {tr ? 'Bu görevi değerlendir' : 'Evaluate this task'}
                    </button>
                  </>
                )}
                {run.error && !run.running && (
                  <p className="flex items-start gap-1.5 text-[11px] text-cyber-warn">
                    <AlertCircle size={12} className="shrink-0 mt-0.5" />
                    {ERROR_TEXT[run.error]?.[lang] ?? (tr ? 'Değerlendirme yapılamadı.' : 'The evaluation failed.')}
                    {' '}{tr ? 'Tekrar basınca yeniden denenir.' : 'Tap again to retry.'}
                  </p>
                )}
              </section>
            )}

            {score && <TaskScorePanel task={task} res={scored(task.id, score)} lang={lang} />}
            {score && admin && !isCurrentSchrijf(score) && !run.running && (
              <button onClick={() => scorePracticeTask(task.id, shown.text, lang, true)} className={SECONDARY}>
                <RotateCcw size={14} /> {tr ? 'Yeni talimatla yeniden puanla (yönetici)' : 'Score again with the new instructions (admin)'}
              </button>
            )}

            <button
              onClick={() => setShowModel((v) => !v)}
              className="self-start flex items-center gap-1.5 text-xs font-semibold text-cyber-brand"
            >
              {showModel ? <EyeOff size={14} /> : <Eye size={14} />}
              {showModel ? (tr ? 'Model cevabı gizle' : 'Hide the model answer') : (tr ? 'Model cevabı göster' : 'Show the model answer')}
            </button>
            {showModel && (
              <div className="rounded-xl border border-cyber-green/40 bg-cyber-green/5 px-4 py-3 flex flex-col gap-2">
                {paragraphs(task.modelAnswer).map((p, k) => (
                  <p key={k} className="text-sm text-cyber-text leading-relaxed">{p}</p>
                ))}
                {task.words && (
                  <p className="text-[11px] text-cyber-muted tabular-nums">
                    {tr ? `${countWords(task.modelAnswer)} kelime` : `${countWords(task.modelAnswer)} words`}
                  </p>
                )}
              </div>
            )}

            <button onClick={() => { rewrite(task.id); setShowModel(false); window.scrollTo(0, 0); }} className={SECONDARY}>
              <RotateCcw size={15} /> {tr ? 'Yeniden yaz' : 'Write again'}
            </button>
          </>
        )}

        {earlier.length > 0 && (
          <section className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
            <p className="text-sm font-bold text-cyber-text">{tr ? 'Önceki cevapların' : 'Your earlier answers'}</p>
            <ul className="flex flex-col divide-y divide-cyber-border/60">
              {earlier.map((a: PracticeAttempt) => {
                const res = scored(task.id, scores[scoreKey(task.id, DEFAULT_SCORE_MODEL, a.text)]);
                const isOpen = openEarlier === a.at;
                return (
                  <li key={a.at} className="py-1.5">
                    <button onClick={() => setOpenEarlier(isOpen ? null : a.at)} className="w-full flex items-center gap-2 text-left">
                      <span className="tabular-nums text-xs text-cyber-text flex-1">{dateLabel(a.at, lang)}</span>
                      {res ? <TaskScoreBadge res={res} /> : <span className="text-[11px] text-cyber-muted">{tr ? 'puanlanmadı' : 'not scored'}</span>}
                      <ChevronRight size={14} className={`text-cyber-muted transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="mt-2 flex flex-col gap-2">
                        <div className="rounded-lg bg-white border border-[#d1d5db] px-3 py-2 flex flex-col gap-1.5">
                          {paragraphs(a.text).map((p, j) => <p key={j} className="text-sm text-[#1d4ed8] leading-relaxed">{p}</p>)}
                        </div>
                        {res && <TaskScorePanel task={task} res={res} lang={lang} />}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      {/* Bottom bar: within thumb reach */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-cyber-dark/95 backdrop-blur-md border-t border-cyber-border/60 safe-area-inset-bottom">
        <div className="max-w-lg mx-auto px-4 py-2.5 flex gap-2.5">
          <button onClick={onPrev} disabled={i === 0} aria-label={tr ? 'Önceki görev' : 'Previous task'} className={`${SECONDARY} px-3.5`}>
            <ChevronLeft size={18} />
          </button>
          {shown ? (
            // One orange button per screen: while "Evaluate" is open it is the orange one.
            <button onClick={onNext} className={`${score || !hasCode ? ACCENT : SECONDARY} flex-1`}>
              {last ? (tr ? 'Listeye dön' : 'Back to the list') : (tr ? 'Sonraki görev' : 'Next task')} <ChevronRight size={18} />
            </button>
          ) : (
            <>
              <button onClick={() => { handIn(task.id); window.scrollTo(0, 0); }} disabled={!value.trim()} className={`${ACCENT} flex-1`}>
                <CheckCircle2 size={17} /> {tr ? 'Teslim et' : 'Hand in'}
              </button>
              <button onClick={onNext} aria-label={last ? (tr ? 'Listeye dön' : 'Back to the list') : (tr ? 'Sonraki görev' : 'Next task')} className={`${SECONDARY} px-3.5`}>
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
