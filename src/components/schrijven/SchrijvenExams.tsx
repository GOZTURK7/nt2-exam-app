// The writing exams (B2 Schrijven II) in the Exams tab: set list → intro → exam → answers.
// Decisions (CLAUDE.md, 2026-12-24): the screen looks like the booklet (e-mail window or text
// box), the gap sits inside the sentence, a word counter, one timer for the whole exam, free task
// order, answers can be changed until the exam is handed in, spelling help off (WritingFields).
// After the hand-in: the one-tap evaluation (SchrijfEval.tsx → api/score-writing.ts, user decision
// 2026-12-28), the model answers, and the history of evaluated attempts.
import { Fragment, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowRight, Calendar, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Clock, Eye, EyeOff,
  Image as ImageIcon, Keyboard, Maximize2, Minus, RotateCcw, Square, X,
} from 'lucide-react';
import { b2SchrijvenSets } from '../../data/b2-schrijven-sets';
import { withSchrijfMedia } from '../../data/simMedia';
import { useSchrijvenStore, countWords, type SchrijfAttempt } from '../../store/useSchrijvenStore';
import type { SchrijfMaterial, SchrijfSet, SchrijfTask, SchrijfTaskType } from '../../types';
import ScreenHeader from '../ui/ScreenHeader';
import { useBackHandler } from '../../hooks/useBackLayers';
import { InlineGap, GrowingField } from './WritingFields';
import { useSchrijfEvalStore } from '../../store/useSchrijfEvalStore';
import { resultId, writingTasksToDo } from '../../services/schrijfEvalService';
import { CriteriaCard, ExamEvalCard, ResultHistory, TaskScoreBadge, TaskScorePanel, attemptOf, latestEstimate, resultLabel } from './SchrijfEval';
import { getAccessCode } from '../../services/evalService';
import { isAdminState, useEvalAccess } from '../../hooks/useEvalAccess';

/** Admin only, loaded on demand: ready-made answers for testing (user request, 2026-12-29). */
const AdminFill = lazy(() => import('./AdminFill'));

type Lang = 'tr' | 'en';
type Phase = 'list' | 'intro' | 'exam' | 'review' | 'history';

const SETS: SchrijfSet[] = b2SchrijvenSets.map((s) => ({ ...s, tasks: s.tasks.map(withSchrijfMedia) }));

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';
const ACCENT = 'flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99] disabled:opacity-40';
const SECONDARY = 'flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-cyber-border text-cyber-text text-sm font-semibold hover:border-cyber-muted transition-all active:scale-[0.99]';

const TYPE_HINT: Record<SchrijfTaskType, { tr: string; en: string }> = {
  aanvullen: { tr: 'Cümleyi tamamla', en: 'Finish the sentence' },
  tussenvoegen: { tr: 'Araya cümle yaz', en: 'Write the missing sentence' },
  'korte-tekst': { tr: 'Kısa metin', en: 'Short text' },
  'middellange-tekst': { tr: 'Metin', en: 'Text' },
};

const fmtClock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const answered = (a: SchrijfAttempt | undefined, id: string) => !!a?.answers[id]?.trim();
const paragraphs = (s?: string) => (s ? s.split('\n').map((p) => p.trim()).filter(Boolean) : []);

interface Props {
  lang: Lang;
  /** The Speaking / Writing switch, shown under the title of the set list. */
  switcher: ReactNode;
  onImmersiveChange: (immersive: boolean) => void;
}

export default function SchrijvenExams({ lang, switcher, onImmersiveChange }: Props) {
  const tr = lang === 'tr';
  const [phase, setPhase] = useState<Phase>('list');
  const [set, setSet] = useState<SchrijfSet | null>(null);
  const [taskIdx, setTaskIdx] = useState(0);
  const attempts = useSchrijvenStore((s) => s.attempts);
  const start = useSchrijvenStore((s) => s.start);
  const startWith = useSchrijvenStore((s) => s.startWith);
  const results = useSchrijfEvalStore((s) => s.results);
  const [historyId, setHistoryId] = useState<string | null>(null);

  useEffect(() => { onImmersiveChange(phase !== 'list'); }, [phase, onImmersiveChange]);
  useEffect(() => () => onImmersiveChange(false), [onImmersiveChange]);

  const toList = () => { setPhase('list'); setSet(null); window.scrollTo(0, 0); };
  const toIntro = () => { setPhase('intro'); window.scrollTo(0, 0); };

  // The phone's back gesture goes one screen back, as the back buttons do (useBackLayers).
  useBackHandler(() => {
    if (phase === 'exam' || phase === 'review' || phase === 'history') { toIntro(); return true; }
    if (phase === 'intro') { toList(); return true; }
    return false;
  });

  if (phase === 'list' || !set) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">
        <div className="px-1">
          <h2 className="text-2xl font-bold text-cyber-text">{tr ? 'Sınavlar' : 'Exams'}</h2>
          <p className="text-xs text-cyber-muted mt-0.5">
            {tr ? 'B2 Schrijven · tam sınav: 10 görev, 100 dakika' : 'B2 Schrijven · full exam: 10 tasks, 100 minutes'}
          </p>
        </div>
        {switcher}
        <section className="flex flex-col gap-2.5">
          <h3 className="text-sm font-bold text-cyber-text px-1">{tr ? 'Deneme sınavları' : 'Practice exams'}</h3>
          <div className="grid grid-cols-2 gap-3">
            {SETS.map((s) => {
              const a = attempts[s.key];
              const done = s.tasks.filter((t) => answered(a, t.id)).length;
              const year = s.basedOnYear;
              const KindIcon = year ? Calendar : ClipboardCheck;
              const est = latestEstimate(results, s.key);
              return (
                <button
                  key={s.key}
                  onClick={() => { setSet(s); toIntro(); }}
                  className={`${CARD} p-3.5 min-[360px]:p-4 text-left hover:border-cyber-blue/50 transition-all active:scale-[0.98] flex flex-col gap-1.5`}
                >
                  <div className="flex items-center gap-2">
                    <KindIcon size={12} className="text-cyber-muted shrink-0" />
                    <span className="text-[11px] text-cyber-muted">
                      {year ? (tr ? `${year} sınavı tarzında` : `Modelled on ${year}`) : (tr ? 'Ek deneme' : 'Extra practice')}
                    </span>
                  </div>
                  <p className="text-sm min-[360px]:text-base font-bold text-cyber-text leading-tight whitespace-nowrap">{s.title}</p>
                  <p className="tabular-nums text-[11px] text-cyber-muted">
                    {tr ? `${s.tasks.length} görev · ${s.minutes} dk` : `${s.tasks.length} tasks · ${s.minutes} min`}
                    {a && (
                      <span className={a.finishedAt ? 'text-cyber-green' : 'text-cyber-yellow'}>
                        {' · '}{a.finishedAt ? (tr ? 'bitti' : 'done') : `${done}/${s.tasks.length}`}
                      </span>
                    )}
                    {est !== null && (
                      <span className={est >= 500 ? 'text-cyber-green' : 'text-cyber-warn'}>{' · '}≈ {est}</span>
                    )}
                  </p>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-cyber-muted leading-relaxed px-1">
            {tr
              ? 'Yıllı sınavlar, o yılın gerçek sınavının bizim yazdığımız versiyonu; ek denemeler, 2012–2017 eski örnek sınavlarının görevlerinden bugünkü biçimde kuruldu. Görev türleri, istenen yapılar ve madde sayıları aynı; durumlar ve metinler bizim.'
              : 'The exams with a year are our own version of that year\'s real exam; the extra exams are built in today\'s format from the tasks of the old 2012–2017 sample exams. The task types, required structures and number of points are the same; the situations and texts are ours.'}
          </p>
        </section>
      </div>
    );
  }

  const attempt = attempts[set.key];
  const begin = (idx = 0) => { setTaskIdx(idx); setPhase('exam'); window.scrollTo(0, 0); };

  if (phase === 'exam' && attempt && !attempt.finishedAt) {
    return (
      <ExamScreen
        key={set.key}
        set={set}
        idx={taskIdx}
        setIdx={(i) => { setTaskIdx(i); window.scrollTo(0, 0); }}
        lang={lang}
        onLeave={toIntro}
        onFinished={() => { setPhase('review'); window.scrollTo(0, 0); }}
      />
    );
  }

  if ((phase === 'review' || phase === 'exam') && attempt?.finishedAt) {
    return (
      <ReviewScreen
        set={set}
        attempt={attempt}
        lang={lang}
        onBack={toIntro}
        onRestart={() => { start(set.key); begin(0); }}
      />
    );
  }

  const old = phase === 'history' ? results.find((r) => r.id === historyId) : undefined;
  if (old) {
    const isCurrent = !!attempt?.finishedAt && old.id === resultId(set.key, attempt.startedAt);
    return (
      <ReviewScreen
        set={set}
        attempt={attemptOf(old)}
        lang={lang}
        onBack={toIntro}
        historical={!isCurrent}
        onRestart={isCurrent ? () => { start(set.key); begin(0); } : undefined}
      />
    );
  }

  return (
    <IntroScreen
      set={set}
      attempt={attempt}
      lang={lang}
      onBack={toList}
      onStart={() => { start(set.key); begin(0); }}
      onFill={(answers) => { startWith(set.key, answers); begin(0); }}
      onContinue={() => begin(Math.max(0, set.tasks.findIndex((t) => !answered(attempt, t.id))))}
      onReview={() => { setPhase('review'); window.scrollTo(0, 0); }}
      onOpenResult={(id) => { setHistoryId(id); setPhase('history'); window.scrollTo(0, 0); }}
    />
  );
}

// ── Intro: the keyboard warning, the rules, start ─────────────────────────────

function IntroScreen({ set, attempt, lang, onBack, onStart, onFill, onContinue, onReview, onOpenResult }: {
  set: SchrijfSet;
  attempt?: SchrijfAttempt;
  lang: Lang;
  onBack: () => void;
  onStart: () => void;
  onFill: (answers: Record<string, string>) => void;
  onContinue: () => void;
  onReview: () => void;
  onOpenResult: (resultId: string) => void;
}) {
  const tr = lang === 'tr';
  const [confirmRestart, setConfirmRestart] = useState(false);
  const limit = set.minutes * 60_000;
  const inProgress = !!attempt && !attempt.finishedAt;
  const code = getAccessCode();
  const admin = isAdminState(useEvalAccess(code));

  const rules = tr
    ? [
        `Bütün görevler için toplam ${set.minutes} dakikan var. Süreyi görevlere sen dağıtırsın; sayaç ekranın üstünde.`,
        'Görevleri istediğin sırayla yapabilirsin. Sınavı teslim edene kadar cevaplarını değiştirebilirsin.',
        'Görev metnindeki cümleleri aynen kopyalama: kopyalanan cümle puan getirmez. Kendi cümlelerini yaz.',
        'Yazdığın bilgilerin doğru olması gerekmez, göreve uyması yeter.',
        'Gerçek sınavda kâğıt bir sözlük kullanılabilir.',
        'Uygulamada sınav ekranından çıkınca süre durur, döndüğünde devam eder. Gerçek sınavda süre durmaz.',
      ]
    : [
        `You have ${set.minutes} minutes in total for all tasks. You divide the time yourself; the timer is at the top of the screen.`,
        'You can do the tasks in any order. You can change your answers until you hand in the exam.',
        'Do not copy sentences from the task: a copied sentence earns no points. Write your own sentences.',
        'What you write does not have to be true; it has to fit the task.',
        'In the real exam a paper dictionary is allowed.',
        'In the app the timer stops when you leave the exam screen and goes on when you come back. In the real exam it does not stop.',
      ];

  return (
    <div>
      <ScreenHeader onBack={onBack}>
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">B2 · Schrijven · {set.title}</p>
        <h2 className="text-sm font-bold text-cyber-text">{tr ? 'Yazma sınavı' : 'Writing exam'}</h2>
      </ScreenHeader>
      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">

        <section className={`${CARD} px-4 py-3 border-l-4 border-l-cyber-warn`}>
          <div className="flex items-center gap-2 mb-1.5">
            <Keyboard size={16} className="text-cyber-warn shrink-0" />
            <p className="text-sm font-bold text-cyber-text">
              {tr ? 'Başlamadan önce klavyende otomatik düzeltmeyi kapat' : 'Before you start, turn off autocorrect on your keyboard'}
            </p>
          </div>
          <p className="text-xs text-cyber-text leading-relaxed">
            {tr
              ? 'Sınavda yazım denetimi yok. Uygulama yazma alanlarında bunları kapatıyor, ama bazı telefon klavyeleri yine de kelimeleri kendiliğinden düzeltir ya da öneri gösterir. Uygulama bunu göremez. Nasıl kapatılır:'
              : 'The exam has no spell check. The app turns it off in the writing fields, but some phone keyboards still correct words on their own or show suggestions, and the app cannot see that. How to turn it off:'}
          </p>
          <ul className="mt-1.5 flex flex-col gap-1 text-xs text-cyber-text leading-relaxed">
            <li><span className="font-semibold">iPhone:</span> {tr ? 'Ayarlar → Genel → Klavye: otomatik düzeltme ve tahmin (öneri) kapalı.' : 'Settings → General → Keyboard: Auto-Correction and Predictive off.'}</li>
            <li><span className="font-semibold">Android (Gboard):</span> {tr ? 'Gboard ayarları → Yazım düzeltme: otomatik düzeltme ve öneri şeridi kapalı.' : 'Gboard settings → Text correction: auto-correction and suggestion strip off.'}</li>
            <li><span className="font-semibold">{tr ? 'Bilgisayar:' : 'Computer:'}</span> {tr ? 'yazım düzelten tarayıcı eklentilerini (ör. Grammarly) bu sayfada kapat.' : 'turn off writing extensions (such as Grammarly) on this page.'}</li>
          </ul>
          <p className="text-[11px] text-cyber-muted mt-1.5">{tr ? 'Sınavdan sonra yeniden açabilirsin.' : 'You can turn them on again after the exam.'}</p>
        </section>

        <section className={`${CARD} px-4 py-3`}>
          <p className="text-sm font-bold text-cyber-text mb-1.5">
            {tr ? `${set.tasks.length} görev · ${set.minutes} dakika` : `${set.tasks.length} tasks · ${set.minutes} minutes`}
          </p>
          <ul className="flex flex-col gap-1.5">
            {rules.map((r) => (
              <li key={r} className="flex gap-2 text-xs text-cyber-text leading-relaxed">
                <span className="text-cyber-muted shrink-0">•</span><span>{r}</span>
              </li>
            ))}
          </ul>
        </section>

        <ul className={`${CARD} divide-y divide-cyber-border/70 overflow-hidden`}>
          {set.tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="tabular-nums text-[11px] text-cyber-muted w-4 shrink-0">{t.nr}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-cyber-muted">{TYPE_HINT[t.type][lang]}</p>
                <p className="text-sm font-semibold text-cyber-text truncate">{t.title}</p>
              </div>
              {answered(attempt, t.id) && <CheckCircle2 size={14} className="text-cyber-green shrink-0" />}
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-2.5">
          {inProgress ? (
            <button onClick={onContinue} className={ACCENT}>
              {tr ? `Devam et · kalan ${fmtClock(Math.max(0, limit - attempt.usedMs))}` : `Continue · ${fmtClock(Math.max(0, limit - attempt.usedMs))} left`}
              <ArrowRight size={18} />
            </button>
          ) : attempt?.finishedAt ? (
            <button onClick={onReview} className={ACCENT}>
              {tr ? 'Cevaplarına bak' : 'See your answers'} <ArrowRight size={18} />
            </button>
          ) : (
            <button onClick={onStart} className={ACCENT}>
              {tr ? 'Sınava başla' : 'Start the exam'} <ArrowRight size={18} />
            </button>
          )}
          {attempt && (
            confirmRestart ? (
              <div className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
                <p className="text-xs text-cyber-text">
                  {tr
                    ? 'Bu sınavdaki cevapların silinir ve süre baştan başlar. Değerlendirdiğin denemeler geçmişte kalır.'
                    : 'Your answers in this exam are deleted and the timer starts again. Evaluated attempts stay in your history.'}
                </p>
                <div className="flex gap-2">
                  <button onClick={() => setConfirmRestart(false)} className={`${SECONDARY} flex-1`}>{tr ? 'Vazgeç' : 'Cancel'}</button>
                  <button onClick={onStart} className={`${SECONDARY} flex-1 !border-cyber-warn !text-cyber-warn`}>
                    <RotateCcw size={15} /> {tr ? 'Sil ve başla' : 'Delete and start'}
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setConfirmRestart(true)} className={SECONDARY}>
                <RotateCcw size={15} /> {tr ? 'Baştan başla' : 'Start again'}
              </button>
            )
          )}
        </div>

        {admin && (
          <Suspense fallback={null}>
            <AdminFill set={set} lang={lang} hasAttempt={!!attempt} onFill={onFill} />
          </Suspense>
        )}

        <ResultHistory set={set} lang={lang} onOpen={(r) => onOpenResult(r.id)} />
      </div>
    </div>
  );
}

// ── The exam: one timer, a task navigator, the task ───────────────────────────

function ExamScreen({ set, idx, setIdx, lang, onLeave, onFinished }: {
  set: SchrijfSet;
  idx: number;
  setIdx: (i: number) => void;
  lang: Lang;
  onLeave: () => void;
  onFinished: () => void;
}) {
  const tr = lang === 'tr';
  const attempt = useSchrijvenStore((s) => s.attempts[set.key]);
  const setAnswer = useSchrijvenStore((s) => s.setAnswer);
  const setUsed = useSchrijvenStore((s) => s.setUsed);
  const finish = useSchrijvenStore((s) => s.finish);
  const [confirming, setConfirming] = useState(false);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);

  // Time used = what was used before this screen opened + the time it has been open.
  const limit = set.minutes * 60_000;
  const baseRef = useRef(attempt?.usedMs ?? 0);
  const openedRef = useRef(Date.now());
  const [now, setNow] = useState(() => Date.now());
  const usedNow = useCallback(() => Math.min(limit, baseRef.current + Date.now() - openedRef.current), [limit]);
  const left = Math.max(0, limit - (baseRef.current + now - openedRef.current));

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const save = () => setUsed(set.key, usedNow());
    const autosave = setInterval(save, 5000);
    const onHide = () => { if (document.visibilityState === 'hidden') save(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', save);
    return () => {
      clearInterval(tick);
      clearInterval(autosave);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', save);
      save();  // leaving the screen pauses the timer
    };
  }, [set.key, setUsed, usedNow]);

  const handIn = useCallback((timeUp: boolean) => {
    setUsed(set.key, usedNow());
    finish(set.key, timeUp);
    onFinished();
  }, [set.key, setUsed, finish, usedNow, onFinished]);

  useEffect(() => { if (left <= 0) handIn(true); }, [left, handIn]);

  useBackHandler(() => {
    if (zoomUrl) { setZoomUrl(null); return true; }
    if (confirming) { setConfirming(false); return true; }
    return false;
  });

  const task = set.tasks[idx];
  const empty = set.tasks.filter((t) => !answered(attempt, t.id));
  const low = left < 10 * 60_000;

  return (
    <div className="pb-28">
      <ScreenHeader
        onBack={onLeave}
        right={
          <span
            role="timer"
            aria-label={tr ? 'Kalan süre' : 'Time left'}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border tabular-nums text-sm font-bold ${
              low ? 'border-cyber-warn text-cyber-warn' : 'border-cyber-border text-cyber-text'}`}
          >
            <Clock size={14} /> {fmtClock(left)}
          </span>
        }
        below={
          <div className="grid grid-cols-10 gap-1" role="tablist" aria-label={tr ? 'Görevler' : 'Tasks'}>
            {set.tasks.map((t, i) => {
              const cur = i === idx;
              const has = answered(attempt, t.id);
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={cur}
                  aria-label={`${tr ? 'Görev' : 'Task'} ${t.nr}${has ? (tr ? ', yazıldı' : ', written') : ''}`}
                  onClick={() => setIdx(i)}
                  className={`h-8 rounded-lg text-xs font-bold tabular-nums transition-all ${
                    cur ? 'bg-cyber-brand text-white'
                      : has ? 'bg-cyber-brandsoft text-cyber-brand'
                      : 'border border-cyber-border text-cyber-muted'}`}
                >
                  {t.nr}
                </button>
              );
            })}
          </div>
        }
      >
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">B2 · Schrijven · {set.title}</p>
        <h2 className="text-sm font-bold text-cyber-text">{tr ? `Görev ${task.nr} / ${set.tasks.length}` : `Task ${task.nr} of ${set.tasks.length}`}</h2>
      </ScreenHeader>

      <div className="max-w-lg mx-auto px-4 py-5">
        <TaskView
          key={task.id}
          task={task}
          value={attempt?.answers[task.id] ?? ''}
          onChange={(text) => setAnswer(set.key, task.id, text)}
          lang={lang}
          onZoom={setZoomUrl}
        />
      </div>

      {/* Bottom bar: within thumb reach */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-cyber-dark/95 backdrop-blur-md border-t border-cyber-border/60 safe-area-inset-bottom">
        <div className="max-w-lg mx-auto px-4 py-2.5 flex gap-2.5">
          <button
            onClick={() => setIdx(idx - 1)}
            disabled={idx === 0}
            aria-label={tr ? 'Önceki görev' : 'Previous task'}
            className={`${SECONDARY} px-3.5 disabled:opacity-30`}
          >
            <ChevronLeft size={18} />
          </button>
          {idx < set.tasks.length - 1 ? (
            <>
              <button onClick={() => setConfirming(true)} className={`${SECONDARY} flex-1`}>
                {tr ? 'Teslim et' : 'Hand in'}
              </button>
              <button onClick={() => setIdx(idx + 1)} className={`${ACCENT} flex-1`}>
                {tr ? 'Sonraki' : 'Next'} <ChevronRight size={18} />
              </button>
            </>
          ) : (
            <button onClick={() => setConfirming(true)} className={`${ACCENT} flex-1`}>
              {tr ? 'Sınavı teslim et' : 'Hand in the exam'} <CheckCircle2 size={18} />
            </button>
          )}
        </div>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={() => setConfirming(false)}>
          <div className={`${CARD} w-full max-w-md p-4 flex flex-col gap-3`} onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-bold text-cyber-text">{tr ? 'Sınavı teslim et?' : 'Hand in the exam?'}</p>
            <p className="text-sm text-cyber-text leading-relaxed">
              {empty.length === 0
                ? (tr ? 'Bütün görevleri yazdın. Teslim edince cevaplar değişmez.' : 'You have written every task. After handing in, the answers cannot change.')
                : (tr
                  ? `${empty.length} görev boş: ${empty.map((t) => t.nr).join(', ')}. Teslim edince cevaplar değişmez.`
                  : `${empty.length} ${empty.length === 1 ? 'task is' : 'tasks are'} empty: ${empty.map((t) => t.nr).join(', ')}. After handing in, the answers cannot change.`)}
            </p>
            <p className="text-xs text-cyber-muted">{tr ? `Kalan süre ${fmtClock(left)}.` : `${fmtClock(left)} left.`}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirming(false)} className={`${SECONDARY} flex-1`}>{tr ? 'Sınava dön' : 'Back to the exam'}</button>
              <button onClick={() => handIn(false)} className={`${ACCENT} flex-1`}>{tr ? 'Teslim et' : 'Hand in'}</button>
            </div>
          </div>
        </div>
      )}

      {zoomUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setZoomUrl(null)}>
          <button aria-label={tr ? 'Kapat' : 'Close'} className="absolute top-4 right-4 p-2 rounded-full bg-white/15 text-white">
            <X size={22} />
          </button>
          <img src={zoomUrl} alt="" className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </div>
  );
}

// ── One task as in the booklet ────────────────────────────────────────────────

function TaskView({ task, value, onChange, lang, onZoom, readOnly = false }: {
  task: SchrijfTask;
  value: string;
  onChange: (text: string) => void;
  lang: Lang;
  onZoom?: (url: string) => void;
  readOnly?: boolean;
}) {
  const tr = lang === 'tr';
  const label = tr ? `Görev ${task.nr} cevabı` : `Answer to task ${task.nr}`;
  const before = paragraphs(task.before);
  const after = paragraphs(task.after);

  return (
    <div className="flex flex-col gap-4">
      {/* In the answers list the row above already names the task. */}
      {!readOnly && (
        <div>
          <p className="text-[11px] text-cyber-muted">{TYPE_HINT[task.type][lang]}</p>
          <h3 className="text-lg font-bold text-cyber-text leading-tight">{task.nr}. {task.title}</h3>
        </div>
      )}
      <p className="text-sm text-cyber-text leading-relaxed">{rich(task.situationNl)}</p>

      {task.material && <Material task={task} lang={lang} onZoom={onZoom} />}

      {task.assignment && (
        <section className="flex flex-col gap-2">
          <p className="text-sm font-bold text-cyber-text">Opdracht</p>
          {groupBullets(task.assignment).map((g, i) =>
            Array.isArray(g) ? (
              <ul key={i} className="flex flex-col gap-1.5 pl-1">
                {g.map((b) => (
                  <li key={b} className="flex gap-2 text-sm text-cyber-text leading-relaxed">
                    <span className="text-cyber-muted shrink-0">–</span><span>{rich(b)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p key={i} className="text-sm text-cyber-text leading-relaxed">{rich(g)}</p>
            ))}
        </section>
      )}

      <Sheet task={task}>
        {task.greeting && <p>{task.greeting}</p>}
        {task.type === 'aanvullen' ? (
          <>
            {before.slice(0, -1).map((p) => <p key={p}>{p}</p>)}
            <p>
              {before[before.length - 1]}{' '}
              {readOnly
                ? <span className={`${PEN} border-b border-[#1f2937] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]`}>{value.trim() || '…'}</span>
                : <InlineGap value={value} onChange={onChange} label={label} />}
            </p>
            {after.map((p) => <p key={p}>{p}</p>)}
          </>
        ) : task.type === 'tussenvoegen' ? (
          <>
            {before.map((p) => <p key={p}>{p}</p>)}
            {readOnly
              ? <p className={`sw-lines px-0.5 ${PEN}`}>{value.trim() || '…'}</p>
              : <GrowingField value={value} onChange={onChange} label={label} rows={2} variant="lines" noNewlines />}
            {after.map((p) => <p key={p}>{p}</p>)}
          </>
        ) : readOnly ? (
          paragraphs(value).length
            ? paragraphs(value).map((p, i) => <p key={i} className={PEN}>{p}</p>)
            : <p className="text-slate-500">…</p>
        ) : (
          <GrowingField
            value={value} onChange={onChange} label={label} rows={10} variant="box"
            placeholder={tr ? 'Metnini buraya yaz.' : 'Write your text here.'}
          />
        )}
        {task.closing && <p>{task.closing}</p>}
      </Sheet>

      {task.words && <WordCounter text={value} words={task.words} lang={lang} />}
    </div>
  );
}

function groupBullets(lines: string[]): (string | string[])[] {
  const out: (string | string[])[] = [];
  for (const l of lines) {
    if (l.startsWith('- ')) {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(l.slice(2));
      else out.push([l.slice(2)]);
    } else out.push(l);
  }
  return out;
}

/** The learner's own writing: pen blue, apart from the black text the task gives. */
const PEN = 'text-[#1d4ed8]';

/** "__word__" in task text = underlined, as the booklet underlines the counts and "niet". */
function rich(text: string): ReactNode {
  const parts = text.split(/__(.+?)__/);
  return parts.length === 1 ? text : parts.map((p, i) => (i % 2 ? <u key={i} className="underline-offset-2">{p}</u> : p));
}

/**
 * The e-mail window or the text box, drawn like the exam booklet: white paper in both themes.
 * The e-mail window: a blue title bar with the subject, a grey menu bar, Van and Aan in small
 * framed boxes, Onderwerp; the window controls and menu are only decoration. The text box: a
 * thin black frame with the heading in bold.
 */
function Sheet({ task, children }: { task: SchrijfTask; children: ReactNode }) {
  const body = (
    <div className="px-4 py-4 flex flex-col gap-4 text-[15px] leading-relaxed text-[#111827]">
      {!task.mail && task.heading && <p className="font-bold">{task.heading}</p>}
      {children}
    </div>
  );
  if (!task.mail) return <div className="border border-[#374151] bg-white">{body}</div>;

  const { from, to, subject } = task.mail;
  const label = 'text-[12px] font-bold text-[#374151]';
  const field = 'min-w-0 truncate border-b border-[#c4c8ce] text-[14px] leading-6 text-[#111827]';
  return (
    <div className="border border-[#9ca3af] bg-white shadow-sm">
      <div className="flex items-center h-8 bg-[#1a6fc4] text-white">
        <span className="flex-1 min-w-0 truncate px-3 text-[14px]">{subject}</span>
        <span aria-hidden="true" className="flex items-center gap-3.5 px-3"><Minus size={14} /><Square size={11} /><X size={14} /></span>
      </div>
      <div aria-hidden="true" className="flex gap-4 px-3 py-1 bg-[#d4d4d4] text-[11px] text-[#333]">
        <span>Bestand</span><span>Bericht</span><span>Invoegen</span><span>Opties</span>
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1.5 px-3 pt-2 pb-2.5 border-b border-[#9ca3af]">
        <span className={`${label} text-center border border-[#9ca3af] leading-5`}>Van</span><span className={field}>{from}</span>
        <span className={`${label} text-center border border-[#9ca3af] leading-5`}>Aan</span><span className={field}>{to}</span>
        <span className={label}>Onderwerp</span><span className={field}>{subject}</span>
      </div>
      {body}
    </div>
  );
}

/** The table as in the booklet: caption above, grey header row, centred cells. */
function BookletTable({ table }: { table: Extract<SchrijfMaterial, { kind: 'table' }> }) {
  const cell = 'border border-[#4b5563] px-2 py-1.5 text-center align-middle whitespace-pre-line';
  return (
    <figure className="flex flex-col gap-1.5">
      <figcaption className="text-sm text-cyber-text">{table.caption}</figcaption>
      <table className="w-full border-collapse bg-white text-[14px] leading-snug text-[#111827]">
        <thead>
          <tr>{table.head.map((h) => <th key={h} scope="col" className={`${cell} bg-[#e5e7eb] font-bold`}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={cell}>{c}</td>)}</tr>)}
        </tbody>
      </table>
      {table.note && <p className="text-xs text-cyber-text">{table.note.split(', ').map((part, i) => <Fragment key={i}>{i > 0 && ', '}<span className="whitespace-nowrap">{part}</span></Fragment>)}</p>}
    </figure>
  );
}

function Material({ task, lang, onZoom }: { task: SchrijfTask; lang: Lang; onZoom?: (url: string) => void }) {
  const tr = lang === 'tr';
  const m = task.material!;
  if (m.kind === 'table') return <BookletTable table={m} />;
  if (m.kind === 'post') {
    return (
      <div className="border border-[#374151] bg-white px-4 py-4 flex flex-col gap-2 text-[14px] leading-relaxed text-[#111827]">
        <p className="font-bold">{m.title}</p>
        <p className="whitespace-pre-line">{m.text}</p>
      </div>
    );
  }
  if (m.imageUrl) {
    return (
      <button onClick={() => onZoom?.(m.imageUrl!)} className="relative border border-[#9ca3af] bg-white">
        <img src={m.imageUrl} alt={m.label} className="w-full h-auto" />
        <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/50 text-white"><Maximize2 size={14} /></span>
      </button>
    );
  }
  return (
    <div className="rounded-xl border-2 border-dashed border-cyber-border px-4 py-3 flex flex-col gap-1.5">
      <div className="flex items-center gap-2 text-cyber-muted">
        <ImageIcon size={15} />
        <span className="text-xs font-semibold">{tr ? 'Resim hazırlanıyor. Gelene kadar resmin tarifi:' : 'Picture in preparation. Until then, what it shows:'}</span>
      </div>
      <p className="text-sm text-cyber-text leading-relaxed">{m.label}</p>
    </div>
  );
}

function WordCounter({ text, words, lang }: { text: string; words: { min: number; max: number }; lang: Lang }) {
  const tr = lang === 'tr';
  const n = countWords(text);
  const enough = n >= words.min;
  return (
    <p className={`text-xs tabular-nums flex items-center gap-1.5 ${enough ? 'text-cyber-green' : 'text-cyber-muted'}`} aria-live="polite">
      {enough && <CheckCircle2 size={13} />}
      {tr
        ? `${n} kelime · istenen ${words.min}–${words.max} (fazlası olabilir)`
        : `${n} ${n === 1 ? 'word' : 'words'} · asked ${words.min}–${words.max} (more is allowed)`}
    </p>
  );
}

// ── After the exam: the answers next to the model answers ─────────────────────

function ReviewScreen({ set, attempt, lang, onBack, onRestart, historical = false }: {
  set: SchrijfSet;
  attempt: SchrijfAttempt;
  lang: Lang;
  onBack: () => void;
  /** Missing for an older attempt from the history: only the current attempt can be taken again. */
  onRestart?: () => void;
  historical?: boolean;
}) {
  const tr = lang === 'tr';
  const [open, setOpen] = useState<string | null>(null);
  const [model, setModel] = useState<Record<string, boolean>>({});
  const [confirmRestart, setConfirmRestart] = useState(false);
  const result = useSchrijfEvalStore((s) => s.results.find((r) => r.id === resultId(set.key, attempt.startedAt)));
  const running = useSchrijfEvalStore((s) => s.runs[set.key]?.running ?? false);
  // One orange button per screen: evaluating comes first; once everything is scored, taking the exam again.
  const restartIsMain = writingTasksToDo(set, attempt.answers) === 0 && !running;

  return (
    <div className="pb-6">
      <ScreenHeader onBack={onBack}>
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">
          B2 · Schrijven · {set.title}{historical && result ? ` · ${resultLabel(result, lang)}` : ''}
        </p>
        <h2 className="text-sm font-bold text-cyber-text">
          {historical ? (tr ? 'Önceki değerlendirme' : 'Earlier evaluation') : (tr ? 'Cevapların' : 'Your answers')}
        </h2>
      </ScreenHeader>
      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        <ExamEvalCard set={set} attempt={attempt} lang={lang} historical={historical} />
        {result && <CriteriaCard set={set} result={result} lang={lang} />}

        <ul className={`${CARD} divide-y divide-cyber-border/70 overflow-hidden`}>
          {set.tasks.map((t) => {
            const isOpen = open === t.id;
            const has = !!attempt.answers[t.id]?.trim();
            const res = result?.tasks.find((x) => x.taskId === t.id);
            return (
              <li key={t.id}>
                <button onClick={() => setOpen(isOpen ? null : t.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                  <span className="tabular-nums text-[11px] text-cyber-muted w-4 shrink-0">{t.nr}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-cyber-muted">{TYPE_HINT[t.type][lang]}</p>
                    <p className="text-sm font-semibold text-cyber-text truncate">{t.title}</p>
                  </div>
                  {res?.score ? (
                    <TaskScoreBadge res={res} />
                  ) : (
                    <span className={`text-[11px] shrink-0 ${has ? 'text-cyber-green' : 'text-cyber-warn'}`}>
                      {has
                        ? (t.words ? (tr ? `${countWords(attempt.answers[t.id])} kelime` : `${countWords(attempt.answers[t.id])} words`) : (tr ? 'yazıldı' : 'written'))
                        : (tr ? 'boş' : 'empty')}
                    </span>
                  )}
                  <ChevronRight size={16} className={`text-cyber-muted shrink-0 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 flex flex-col gap-3">
                    <TaskView task={t} value={attempt.answers[t.id] ?? ''} onChange={() => {}} lang={lang} readOnly />
                    <TaskScorePanel task={t} res={res} lang={lang} />
                    <button
                      onClick={() => setModel((m) => ({ ...m, [t.id]: !m[t.id] }))}
                      className="self-start flex items-center gap-1.5 text-xs font-semibold text-cyber-brand"
                    >
                      {model[t.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                      {model[t.id] ? (tr ? 'Model cevabı gizle' : 'Hide the model answer') : (tr ? 'Model cevabı göster' : 'Show the model answer')}
                    </button>
                    {model[t.id] && (
                      <div className="rounded-xl border border-cyber-green/40 bg-cyber-green/5 px-4 py-3 flex flex-col gap-2">
                        {paragraphs(t.modelAnswer).map((p, i) => (
                          <p key={i} className="text-sm text-cyber-text leading-relaxed">{p}</p>
                        ))}
                        {t.words && (
                          <p className="text-[11px] text-cyber-muted tabular-nums">
                            {tr ? `${countWords(t.modelAnswer)} kelime` : `${countWords(t.modelAnswer)} words`}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {onRestart && (confirmRestart ? (
          <div className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
            <p className="text-xs text-cyber-text">
              {tr
                ? 'Bu sınavdaki cevapların silinir ve süre baştan başlar. Değerlendirdiğin denemeler geçmişte kalır.'
                : 'Your answers in this exam are deleted and the timer starts again. Evaluated attempts stay in your history.'}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmRestart(false)} className={`${SECONDARY} flex-1`}>{tr ? 'Vazgeç' : 'Cancel'}</button>
              <button onClick={onRestart} className={`${restartIsMain ? ACCENT : SECONDARY} flex-1`}><RotateCcw size={15} /> {tr ? 'Sil ve başla' : 'Delete and start'}</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setConfirmRestart(true)} className={restartIsMain ? ACCENT : SECONDARY}>
            <RotateCcw size={16} /> {tr ? 'Sınavı baştan yap' : 'Take the exam again'}
          </button>
        ))}
      </div>
    </div>
  );
}
