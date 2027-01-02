// The reading exams (B2 Lezen II) in the Exams tab: set list → intro → exam → result → review.
// Decisions (CLAUDE.md, 2027-01-02): six texts, 36 questions, one 100-minute timer; on a phone the
// text and its questions are two tabs ("Metin / Sorular"), each keeping its place, side by side on
// a wide screen; the result shows per question the right option, where the answer is in the text
// and a short explanation. Scored on the device (one point per right option): no server, no cost.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowRight, BookOpen, Calendar, CheckCircle2, ChevronLeft, ChevronRight, Clock, ListChecks, MapPin,
  RotateCcw, Search, XCircle,
} from 'lucide-react';
import { b2LezenSets } from '../../data/b2-lezen-sets';
import { LEZEN_MAX, LEZEN_PASS_TOTAL } from '../../data/b2-lezen-scoring';
import { lezenEstimate, lezenResultId, useLezenStore, type LezenResult } from '../../store/useLezenStore';
import type { LezenQuestion, LezenSet, LezenText } from '../../types';
import ScreenHeader from '../ui/ScreenHeader';
import { useBackHandler } from '../../hooks/useBackLayers';
import LezenTextView, { blockId, evidenceRange, type EvidenceRange } from './LezenTextView';
import LezenProgressCard from './LezenProgressCard';
import { dateText } from '../study/ProgressCard';

type Lang = 'tr' | 'en';
type Phase = 'list' | 'intro' | 'exam' | 'result' | 'review';
type Pane = 'text' | 'questions';

const SETS: LezenSet[] = b2LezenSets;
const LETTERS = 'ABCD';

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';
const ACCENT = 'flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99] disabled:opacity-40';
const SECONDARY = 'flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-cyber-border text-cyber-text text-sm font-semibold hover:border-cyber-muted transition-all active:scale-[0.99]';

const fmtClock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const questionsOf = (set: LezenSet) => set.texts.flatMap((t) => t.questions);
const answeredIn = (t: LezenText, answers: Record<string, number>) => t.questions.filter((q) => answers[q.id] !== undefined).length;
const rightIn = (t: LezenText, answers: Record<string, number>) => t.questions.filter((q) => answers[q.id] === q.answer).length;

interface Props {
  lang: Lang;
  /** The skill switch, shown under the title of the set list. */
  switcher: ReactNode;
  onImmersiveChange: (immersive: boolean) => void;
}

export default function LezenExams({ lang, switcher, onImmersiveChange }: Props) {
  const tr = lang === 'tr';
  const [phase, setPhase] = useState<Phase>('list');
  const [set, setSet] = useState<LezenSet | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  /** A result opened from the progress card goes back to the list, not to its set's intro. */
  const [fromList, setFromList] = useState(false);
  const [reviewAt, setReviewAt] = useState(0);
  const attempts = useLezenStore((s) => s.attempts);
  const results = useLezenStore((s) => s.results);
  const start = useLezenStore((s) => s.start);

  useEffect(() => { onImmersiveChange(phase !== 'list'); }, [phase, onImmersiveChange]);
  useEffect(() => () => onImmersiveChange(false), [onImmersiveChange]);

  const go = (p: Phase) => { setPhase(p); window.scrollTo(0, 0); };
  const toList = () => { setSet(null); go('list'); };
  const openResult = (s: LezenSet, id: string, list: boolean) => { setSet(s); setResultId(id); setFromList(list); go('result'); };

  useBackHandler(() => {
    if (phase === 'review') { go('result'); return true; }
    if (phase === 'result') { if (fromList) toList(); else go('intro'); return true; }
    if (phase === 'exam') { go('intro'); return true; }
    if (phase === 'intro') { toList(); return true; }
    return false;
  });

  if (phase === 'list' || !set) {
    return (
      <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-5">
        <div className="px-1">
          <h2 className="text-2xl font-bold text-cyber-text">{tr ? 'Sınavlar' : 'Exams'}</h2>
          <p className="text-xs text-cyber-muted mt-0.5">
            {tr ? 'B2 Lezen · tam sınav: 6 metin, 36 soru, 100 dakika' : 'B2 Lezen · full exam: 6 texts, 36 questions, 100 minutes'}
          </p>
        </div>
        {switcher}
        <LezenProgressCard lang={lang} sets={SETS} onOpen={(s, r) => openResult(s, r.id, true)} />
        <section className="flex flex-col gap-2.5">
          <h3 className="text-sm font-bold text-cyber-text px-1">{tr ? 'Deneme sınavları' : 'Practice exams'}</h3>
          <div className="grid grid-cols-2 gap-3">
            {SETS.map((s) => {
              const a = attempts[s.key];
              const all = questionsOf(s);
              const done = a ? all.filter((q) => a.answers[q.id] !== undefined).length : 0;
              const last = results.filter((r) => r.setKey === s.key).sort((p, q) => q.handedInAt - p.handedInAt)[0];
              const est = last ? lezenEstimate(last.correct) : null;
              return (
                <button
                  key={s.key}
                  onClick={() => { setSet(s); go('intro'); }}
                  className={`${CARD} p-3.5 min-[360px]:p-4 text-left hover:border-cyber-green/50 transition-all active:scale-[0.98] flex flex-col gap-1.5`}
                >
                  <div className="flex items-center gap-2">
                    <Calendar size={12} className="text-cyber-muted shrink-0" />
                    <span className="text-[11px] text-cyber-muted">
                      {s.basedOnYear ? (tr ? `${s.basedOnYear} sınavı tarzında` : `Modelled on ${s.basedOnYear}`) : (tr ? 'Ek deneme' : 'Extra practice')}
                    </span>
                  </div>
                  <p className="text-sm min-[360px]:text-base font-bold text-cyber-text leading-tight whitespace-nowrap">{s.title}</p>
                  <p className="tabular-nums text-[11px] text-cyber-muted">
                    {tr ? `${all.length} soru · ${s.minutes} dk` : `${all.length} questions · ${s.minutes} min`}
                    {a && !a.finishedAt && <span className="text-cyber-yellow">{' · '}{done}/{all.length}</span>}
                    {est !== null && <span className={est >= 500 ? 'text-cyber-green' : 'text-cyber-warn'}>{' · '}≈ {est}</span>}
                  </p>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-cyber-muted leading-relaxed px-1">
            {tr
              ? 'Her deneme, o yılın gerçek sınavının biçiminde bizim yazdığımız metinlerden oluşur: metin türleri, uzunluklar, soru türleri ve şık sayıları aynı; konular ve bütün cümleler bizim.'
              : 'Each exam is made of texts we wrote in the format of that year\'s real exam: the text types, lengths, question types and number of options are the same; the topics and every sentence are ours.'}
          </p>
        </section>
      </div>
    );
  }

  const attempt = attempts[set.key];
  const begin = () => go('exam');

  if (phase === 'exam' && attempt && !attempt.finishedAt) {
    return (
      <ExamScreen
        key={set.key + attempt.startedAt}
        set={set}
        lang={lang}
        onLeave={() => go('intro')}
        onFinished={() => openResult(set, lezenResultId(set.key, attempt.startedAt), false)}
      />
    );
  }

  const result = (phase === 'result' || phase === 'review' || phase === 'exam')
    ? results.find((r) => r.id === (phase === 'exam' && attempt ? lezenResultId(set.key, attempt.startedAt) : resultId))
    : undefined;
  if (result && phase === 'review') {
    return (
      <ReviewScreen
        set={set}
        result={result}
        lang={lang}
        startAt={reviewAt}
        onBack={() => go('result')}
      />
    );
  }
  if (result) {
    const isCurrent = !!attempt?.finishedAt && result.id === lezenResultId(set.key, attempt.startedAt);
    return (
      <ResultScreen
        set={set}
        result={result}
        lang={lang}
        historical={!isCurrent}
        onBack={fromList ? toList : () => go('intro')}
        onReview={(i) => { setReviewAt(i); go('review'); }}
        onRestart={isCurrent ? () => { start(set.key); begin(); } : undefined}
        onOpenResult={(id) => openResult(set, id, fromList)}
      />
    );
  }

  return (
    <IntroScreen
      set={set}
      lang={lang}
      onBack={toList}
      onStart={() => { start(set.key); begin(); }}
      onContinue={begin}
      onResult={(id) => openResult(set, id, false)}
    />
  );
}

// ── Intro: the rules, the texts, start ───────────────────────────────────────

function IntroScreen({ set, lang, onBack, onStart, onContinue, onResult }: {
  set: LezenSet;
  lang: Lang;
  onBack: () => void;
  onStart: () => void;
  onContinue: () => void;
  onResult: (resultId: string) => void;
}) {
  const tr = lang === 'tr';
  const attempt = useLezenStore((s) => s.attempts[set.key]);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const limit = set.minutes * 60_000;
  const inProgress = !!attempt && !attempt.finishedAt;
  const total = questionsOf(set).length;

  const rules = tr
    ? [
        `Bütün metinler için toplam ${set.minutes} dakikan var. Süreyi metinlere sen dağıtırsın; sayaç ekranın üstünde.`,
        'Metinleri ve soruları istediğin sırayla yapabilirsin. Sınavı teslim edene kadar cevaplarını değiştirebilirsin.',
        'Her sorunun tek bir doğru cevabı var; her doğru cevap 1 puan. Yanlış cevap puan götürmez: boş bırakmak yerine bir şık seç.',
        'Son metin bir arama metni: önce soruyu oku, sonra cevabı metinde ara. Metnin hepsini okuman gerekmez.',
        'Telefonda metin ve sorular iki sekmede ("Metin" ve "Sorular"); her sekme kaldığın yerde kalır.',
        'Uygulamada sınav ekranından çıkınca süre durur, döndüğünde devam eder. Gerçek sınavda süre durmaz.',
      ]
    : [
        `You have ${set.minutes} minutes in total for all texts. You divide the time yourself; the timer is at the top of the screen.`,
        'You can do the texts and questions in any order. You can change your answers until you hand in the exam.',
        'Each question has one right answer; each right answer is 1 point. A wrong answer costs nothing: choose an option rather than leave one empty.',
        'The last text is a search text: read the question first, then look up the answer in the text. You do not need to read all of it.',
        'On a phone the text and the questions are two tabs ("Text" and "Questions"); each stays where you left it.',
        'In the app the timer stops when you leave the exam screen and goes on when you come back. In the real exam it does not stop.',
      ];

  return (
    <div>
      <ScreenHeader onBack={onBack}>
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">B2 · Lezen · {set.title}</p>
        <h2 className="text-sm font-bold text-cyber-text">{tr ? 'Okuma sınavı' : 'Reading exam'}</h2>
      </ScreenHeader>
      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        <section className={`${CARD} px-4 py-3`}>
          <p className="text-sm font-bold text-cyber-text mb-1.5">
            {tr ? `${set.texts.length} metin · ${total} soru · ${set.minutes} dakika` : `${set.texts.length} texts · ${total} questions · ${set.minutes} minutes`}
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
          {set.texts.map((t, i) => {
            const n = attempt && !attempt.finishedAt ? answeredIn(t, attempt.answers) : 0;
            return (
              <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="tabular-nums text-[11px] text-cyber-muted w-4 shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-cyber-muted">
                    {t.zoektekst ? (tr ? 'Arama metni · ' : 'Search text · ') : ''}
                    {tr ? `${t.questions.length} soru` : `${t.questions.length} questions`}
                  </p>
                  <p className="text-sm font-semibold text-cyber-text truncate" lang="nl">{t.title}</p>
                </div>
                {n > 0 && (
                  <span className={`tabular-nums text-[11px] shrink-0 ${n === t.questions.length ? 'text-cyber-green' : 'text-cyber-muted'}`}>
                    {n}/{t.questions.length}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-2.5">
          {inProgress ? (
            <button onClick={onContinue} className={ACCENT}>
              {tr ? `Devam et · kalan ${fmtClock(Math.max(0, limit - attempt.usedMs))}` : `Continue · ${fmtClock(Math.max(0, limit - attempt.usedMs))} left`}
              <ArrowRight size={18} />
            </button>
          ) : attempt?.finishedAt ? (
            <button onClick={() => onResult(lezenResultId(set.key, attempt.startedAt))} className={ACCENT}>
              {tr ? 'Sonucuna bak' : 'See your result'} <ArrowRight size={18} />
            </button>
          ) : (
            <button onClick={onStart} className={ACCENT}>
              {tr ? 'Sınava başla' : 'Start the exam'} <ArrowRight size={18} />
            </button>
          )}
          {attempt && (confirmRestart ? (
            <div className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
              <p className="text-xs text-cyber-text">
                {tr
                  ? 'Bu sınavdaki cevapların silinir ve süre baştan başlar. Teslim ettiğin denemelerin sonuçları geçmişte kalır.'
                  : 'Your answers in this exam are deleted and the timer starts again. The results of attempts you handed in stay in your history.'}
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
          ))}
        </div>

        <ResultHistory setKey={set.key} lang={lang} onOpen={onResult} />
      </div>
    </div>
  );
}

/** The results of one set, newest first; a row opens the result as it was then. */
function ResultHistory({ setKey, lang, onOpen, skip }: { setKey: string; lang: Lang; onOpen: (id: string) => void; skip?: string }) {
  const tr = lang === 'tr';
  const results = useLezenStore((s) => s.results);
  const rows = results.filter((r) => r.setKey === setKey && r.id !== skip).sort((p, q) => q.handedInAt - p.handedInAt);
  if (rows.length === 0) return null;
  return (
    <section className={`${CARD} px-4 py-3`}>
      <p className="text-sm font-bold text-cyber-text mb-1">{skip ? (tr ? 'Öteki denemelerin' : 'Your other attempts') : (tr ? 'Sonuçların' : 'Your results')}</p>
      {rows.map((r) => {
        const est = lezenEstimate(r.correct);
        return (
          <button key={r.id} onClick={() => onOpen(r.id)} className="w-full flex items-center gap-2 py-2 border-t border-cyber-border/50 first:border-t-0 text-left">
            <span className="flex-1 tabular-nums text-xs text-cyber-text">{dateText(r.handedInAt, lang, true)}</span>
            <span className="tabular-nums text-xs font-bold text-cyber-text">{r.correct}<span className="text-[11px] font-normal text-cyber-muted"> / {r.total}</span></span>
            <span className={`tabular-nums text-[10px] font-bold ${est >= 500 ? 'text-cyber-green' : 'text-cyber-warn'}`}>≈ {est}</span>
            <ChevronRight size={12} className="text-cyber-muted" />
          </button>
        );
      })}
    </section>
  );
}

// ── The exam: one timer, the texts, the questions ────────────────────────────

function ExamScreen({ set, lang, onLeave, onFinished }: {
  set: LezenSet;
  lang: Lang;
  onLeave: () => void;
  onFinished: () => void;
}) {
  const tr = lang === 'tr';
  const attempt = useLezenStore((s) => s.attempts[set.key]);
  const choose = useLezenStore((s) => s.choose);
  const setUsed = useLezenStore((s) => s.setUsed);
  const finish = useLezenStore((s) => s.finish);
  const [confirming, setConfirming] = useState(false);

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
    finish(set, timeUp);
    onFinished();
  }, [set, setUsed, finish, usedNow, onFinished]);

  useEffect(() => { if (left <= 0) handIn(true); }, [left, handIn]);

  useBackHandler(() => {
    if (confirming) { setConfirming(false); return true; }
    return false;
  });

  const answers = attempt?.answers ?? {};
  const empty = questionsOf(set).filter((q) => answers[q.id] === undefined);
  const low = left < 10 * 60_000;

  return (
    <>
      <ReadingView
        set={set}
        lang={lang}
        answers={answers}
        onChoose={(q, i) => choose(set.key, q.id, i)}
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
        endLabel={tr ? 'Sınavı teslim et' : 'Hand in the exam'}
        onEnd={() => setConfirming(true)}
      />

      {confirming && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4" onClick={() => setConfirming(false)}>
          <div className={`${CARD} w-full max-w-md p-4 flex flex-col gap-3`} onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-bold text-cyber-text">{tr ? 'Sınavı teslim et?' : 'Hand in the exam?'}</p>
            <p className="text-sm text-cyber-text leading-relaxed">
              {empty.length === 0
                ? (tr ? 'Bütün soruları cevapladın. Teslim edince cevaplar değişmez.' : 'You have answered every question. After handing in, the answers cannot change.')
                : (tr
                  ? `${empty.length} soru boş: ${empty.map((q) => q.nr).join(', ')}. Yanlış cevap puan götürmez; boş bırakmak yerine bir şık seçebilirsin.`
                  : `${empty.length} ${empty.length === 1 ? 'question is' : 'questions are'} empty: ${empty.map((q) => q.nr).join(', ')}. A wrong answer costs nothing, so you can choose an option instead.`)}
            </p>
            <p className="text-xs text-cyber-muted">{tr ? `Kalan süre ${fmtClock(left)}.` : `${fmtClock(left)} left.`}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirming(false)} className={`${SECONDARY} flex-1`}>{tr ? 'Sınava dön' : 'Back to the exam'}</button>
              <button onClick={() => handIn(false)} className={`${ACCENT} flex-1`}>{tr ? 'Teslim et' : 'Hand in'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── After the exam: the same screen, read-only, with the right answers ───────

function ReviewScreen({ set, result, lang, startAt, onBack }: {
  set: LezenSet;
  result: LezenResult;
  lang: Lang;
  startAt: number;
  onBack: () => void;
}) {
  const tr = lang === 'tr';
  return (
    <ReadingView
      set={set}
      lang={lang}
      answers={result.answers}
      review
      startAt={startAt}
      onBack={onBack}
      right={
        <span className="tabular-nums text-sm font-bold text-cyber-text px-1">
          {result.correct}<span className="text-[11px] font-normal text-cyber-muted">/{result.total}</span>
        </span>
      }
      endLabel={tr ? 'Sonuca dön' : 'Back to the result'}
      onEnd={onBack}
    />
  );
}

/**
 * One text and its questions. Phone: two tabs, each keeping its scroll place per text (the
 * booklet and the screen, one at a time). Wide screen: text left, questions right.
 */
function ReadingView({ set, lang, answers, onChoose, review = false, startAt = 0, onBack, right, endLabel, onEnd }: {
  set: LezenSet;
  lang: Lang;
  answers: Record<string, number>;
  onChoose?: (q: LezenQuestion, option: number) => void;
  review?: boolean;
  startAt?: number;
  onBack: () => void;
  right: ReactNode;
  endLabel: string;
  onEnd: () => void;
}) {
  const tr = lang === 'tr';
  const [idx, setIdx] = useState(startAt);
  const text = set.texts[idx];
  // The search text starts with the questions (read the question first); review starts there too.
  const firstPane = (t: LezenText): Pane => (review || t.zoektekst ? 'questions' : 'text');
  const [pane, setPane] = useState<Pane>(() => firstPane(set.texts[startAt]));
  const [mark, setMark] = useState<{ q: string; range: EvidenceRange } | null>(null);
  const seen = useRef(new Set<number>([startAt]));
  const place = useRef<Record<string, number>>({});
  const key = `${idx}:${pane}`;
  const keyRef = useRef(key);

  // The header's height, for the sticky question column and the scroll margin of marked blocks.
  const navRef = useRef<HTMLDivElement>(null);
  const [hdr, setHdr] = useState(120);
  useLayoutEffect(() => {
    const h = navRef.current?.closest('header');
    if (!h) return;
    setHdr(h.offsetHeight);
    const ro = new ResizeObserver(() => setHdr(h.offsetHeight));
    ro.observe(h);
    return () => ro.disconnect();
  }, []);

  const move = (nextIdx: number, nextPane?: Pane) => {
    place.current[keyRef.current] = window.scrollY;
    const t = set.texts[nextIdx];
    const p = nextPane ?? (nextIdx === idx ? pane : (seen.current.has(nextIdx) ? pane : firstPane(t)));
    seen.current.add(nextIdx);
    setIdx(nextIdx);
    setPane(p);
  };
  useLayoutEffect(() => {
    keyRef.current = key;
    if (!mark) window.scrollTo(0, place.current[key] ?? 0);
  }, [key]);  // eslint-disable-line react-hooks/exhaustive-deps

  // "Show in the text": the text tab (phone) at the marked blocks.
  const showInText = (q: LezenQuestion) => {
    const range = evidenceRange(text, q.evidence);
    if (!range) return;
    place.current[keyRef.current] = window.scrollY;
    setMark({ q: q.id, range });
    setPane('text');
  };
  useEffect(() => {
    if (!mark) return;
    const el = document.getElementById(blockId(text, mark.range.from));
    requestAnimationFrame(() => el?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  }, [mark, text]);
  useEffect(() => { setMark(null); }, [idx]);

  const n = text.questions.length;
  const done = answeredIn(text, answers);
  const last = idx === set.texts.length - 1;

  return (
    <div className="pb-28" style={{ '--hdr': `${hdr}px` } as CSSProperties}>
      <ScreenHeader
        onBack={onBack}
        right={right}
        below={
          <div ref={navRef} className="flex flex-col gap-2">
            <div className="grid grid-cols-6 gap-1" role="tablist" aria-label={tr ? 'Metinler' : 'Texts'}>
              {set.texts.map((t, i) => {
                const cur = i === idx;
                const a = answeredIn(t, answers);
                const r = rightIn(t, answers);
                const full = a === t.questions.length;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={cur}
                    aria-label={`${tr ? 'Metin' : 'Text'} ${i + 1}: ${review ? `${r}/${t.questions.length} ${tr ? 'doğru' : 'right'}` : `${a}/${t.questions.length} ${tr ? 'cevaplandı' : 'answered'}`}`}
                    onClick={() => move(i)}
                    className={`h-10 rounded-lg flex flex-col items-center justify-center leading-none transition-all ${
                      cur ? 'bg-cyber-brand text-cyber-card'
                        : full && !review ? 'bg-cyber-brandsoft text-cyber-brand'
                        : 'border border-cyber-border text-cyber-muted'}`}
                  >
                    <span className="text-xs font-bold tabular-nums">{i + 1}</span>
                    <span className={`tabular-nums text-[10px] mt-0.5 ${cur ? 'text-cyber-card/85' : ''}`}>
                      {review ? `${r}/${t.questions.length}` : `${a}/${t.questions.length}`}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-cyber-card border border-cyber-border/70 lg:hidden" role="tablist" aria-label={tr ? 'Metin ya da sorular' : 'Text or questions'}>
              {([
                ['text', BookOpen, tr ? 'Metin' : 'Text'],
                ['questions', ListChecks, `${tr ? 'Sorular' : 'Questions'} · ${review ? rightIn(text, answers) : done}/${n}`],
              ] as const).map(([p, Icon, label]) => (
                <button
                  key={p}
                  role="tab"
                  aria-selected={pane === p}
                  onClick={() => { if (pane !== p) { setMark(null); move(idx, p); } }}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-all ${
                    pane === p ? 'bg-cyber-brandsoft text-cyber-brand' : 'text-cyber-muted'}`}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">B2 · Lezen · {set.title}</p>
        <h2 className="text-sm font-bold text-cyber-text">
          {tr ? `Metin ${idx + 1} / ${set.texts.length}` : `Text ${idx + 1} of ${set.texts.length}`}
          {text.zoektekst && <span className="font-normal text-cyber-muted">{tr ? ' · arama metni' : ' · search text'}</span>}
        </h2>
      </ScreenHeader>

      <div className="max-w-lg lg:max-w-6xl mx-auto px-4 py-5 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-6 lg:items-start">
        <div className={pane === 'text' ? '' : 'hidden lg:block'}>
          <LezenTextView key={text.id} text={text} highlight={mark?.range} />
          {mark && (
            <button
              onClick={() => { setMark(null); move(idx, 'questions'); }}
              className={`${SECONDARY} w-full mt-3 lg:hidden`}
            >
              <ListChecks size={16} /> {tr ? 'Sorulara dön' : 'Back to the questions'}
            </button>
          )}
        </div>
        <div
          className={`${pane === 'questions' ? '' : 'hidden lg:flex'} flex flex-col gap-3 lg:sticky lg:top-[calc(var(--hdr)_+_1.25rem)] lg:max-h-[calc(100dvh_-_var(--hdr)_-_7rem)] lg:overflow-y-auto lg:pr-1`}
        >
          {text.zoektekst && !review && (
            <p className={`${CARD} px-4 py-2.5 flex items-start gap-2 text-xs text-cyber-text leading-relaxed`}>
              <Search size={14} className="text-cyber-green shrink-0 mt-0.5" />
              {tr ? 'Önce soruyu oku, sonra cevabı metinde ara. Ara başlıklar yardım eder.' : 'Read the question first, then look up the answer in the text. The headings help.'}
            </p>
          )}
          {text.questions.map((q) => (
            <QuestionCard
              key={q.id}
              q={q}
              lang={lang}
              chosen={answers[q.id]}
              onChoose={onChoose ? (i) => onChoose(q, i) : undefined}
              review={review}
              canShow={review && !!evidenceRange(text, q.evidence)}
              marked={mark?.q === q.id}
              onShow={() => showInText(q)}
            />
          ))}
        </div>
      </div>

      {/* Bottom bar: within thumb reach */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-cyber-dark/95 backdrop-blur-md border-t border-cyber-border/60 safe-area-inset-bottom">
        <div className="max-w-lg mx-auto px-4 py-2.5 flex gap-2.5">
          <button
            onClick={() => move(idx - 1)}
            disabled={idx === 0}
            aria-label={tr ? 'Önceki metin' : 'Previous text'}
            className={`${SECONDARY} px-3.5 disabled:opacity-30`}
          >
            <ChevronLeft size={18} />
          </button>
          {!last ? (
            <>
              <button onClick={onEnd} className={`${SECONDARY} flex-1 px-2`}>{review ? (tr ? 'Sonuç' : 'Result') : (tr ? 'Teslim et' : 'Hand in')}</button>
              <button onClick={() => move(idx + 1)} className={`${ACCENT} flex-1`}>
                {tr ? 'Sonraki' : 'Next'} <ChevronRight size={18} />
              </button>
            </>
          ) : (
            <button onClick={onEnd} className={`${ACCENT} flex-1`}>
              {endLabel} {!review && <CheckCircle2 size={18} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ q, lang, chosen, onChoose, review, canShow, marked, onShow }: {
  q: LezenQuestion;
  lang: Lang;
  chosen?: number;
  onChoose?: (option: number) => void;
  review: boolean;
  canShow: boolean;
  marked: boolean;
  onShow: () => void;
}) {
  const tr = lang === 'tr';
  const right = chosen === q.answer;
  return (
    <section className={`${CARD} p-4 ${marked ? 'ring-2 ring-cyber-accent' : ''}`} aria-labelledby={`${q.id}-stem`}>
      <p className="tabular-nums text-[11px] text-cyber-muted mb-1">{tr ? 'Soru' : 'Question'} {q.nr}</p>
      <p id={`${q.id}-stem`} className="text-sm font-semibold text-cyber-text leading-relaxed" lang="nl">{q.stem}</p>
      <div role="radiogroup" aria-labelledby={`${q.id}-stem`} className="flex flex-col gap-2 mt-3">
        {q.options.map((o, i) => {
          const isChosen = chosen === i;
          const isAnswer = i === q.answer;
          const tone = !review
            ? (isChosen ? 'border-cyber-brand bg-cyber-brandsoft' : 'border-cyber-border hover:border-cyber-muted')
            : isAnswer ? 'border-cyber-green bg-cyber-green/10'
            : isChosen ? 'border-cyber-warn bg-cyber-warn/10'
            : 'border-cyber-border/70';
          const dot = !review
            ? (isChosen ? 'bg-cyber-brand text-cyber-card border-cyber-brand' : 'border-cyber-border text-cyber-muted')
            : isAnswer ? 'bg-cyber-green text-cyber-card border-cyber-green'
            : isChosen ? 'bg-cyber-warn text-cyber-card border-cyber-warn'
            : 'border-cyber-border text-cyber-muted';
          return (
            <button
              key={i}
              role="radio"
              aria-checked={isChosen}
              disabled={review}
              onClick={() => onChoose?.(i)}
              className={`flex items-start gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${tone} ${review ? '' : 'active:scale-[0.99]'}`}
            >
              <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${dot}`}>{LETTERS[i]}</span>
              <span className="flex-1 text-sm text-cyber-text leading-snug pt-0.5" lang="nl">{o}</span>
              {review && isAnswer && <CheckCircle2 size={16} className="text-cyber-green shrink-0 mt-0.5" aria-label={tr ? 'doğru cevap' : 'right answer'} />}
              {review && isChosen && !isAnswer && <XCircle size={16} className="text-cyber-warn shrink-0 mt-0.5" aria-label={tr ? 'senin cevabın' : 'your answer'} />}
            </button>
          );
        })}
      </div>
      {review && (
        <div className="mt-3 flex flex-col gap-2">
          <p className={`text-xs font-bold ${right ? 'text-cyber-green' : 'text-cyber-warn'}`}>
            {right
              ? (tr ? 'Doğru' : 'Right')
              : chosen === undefined
                ? (tr ? `Cevap yok · doğru cevap ${LETTERS[q.answer]}` : `No answer · the right answer is ${LETTERS[q.answer]}`)
                : (tr ? `Yanlış · doğru cevap ${LETTERS[q.answer]}` : `Wrong · the right answer is ${LETTERS[q.answer]}`)}
          </p>
          <p className="flex items-start gap-1.5 text-xs text-cyber-text">
            <MapPin size={13} className="text-cyber-muted shrink-0 mt-0.5" />
            <span><span className="text-cyber-muted">{tr ? 'Metinde: ' : 'In the text: '}</span><span lang="nl">{q.evidence}</span></span>
          </p>
          <p className="text-xs text-cyber-text leading-relaxed">{q.explanation[lang]}</p>
          {canShow && (
            <button onClick={onShow} className="self-start flex items-center gap-1.5 text-xs font-semibold text-cyber-brand">
              <BookOpen size={14} /> {tr ? 'Metinde göster' : 'Show in the text'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

// ── The result ───────────────────────────────────────────────────────────────

function ResultScreen({ set, result, lang, historical, onBack, onReview, onRestart, onOpenResult }: {
  set: LezenSet;
  result: LezenResult;
  lang: Lang;
  historical: boolean;
  onBack: () => void;
  onReview: (textIdx: number) => void;
  onRestart?: () => void;
  onOpenResult: (id: string) => void;
}) {
  const tr = lang === 'tr';
  const [confirmRestart, setConfirmRestart] = useState(false);
  const est = lezenEstimate(result.correct);
  const pass = est >= 500;
  const mins = Math.round(result.usedMs / 60_000);
  const firstWrong = set.texts.findIndex((t) => rightIn(t, result.answers) < t.questions.length);

  return (
    <div className="pb-6">
      <ScreenHeader onBack={onBack}>
        <p className="tabular-nums text-[11px] text-cyber-muted truncate">
          B2 · Lezen · {set.title}{historical ? ` · ${dateText(result.handedInAt, lang, true)}` : ''}
        </p>
        <h2 className="text-sm font-bold text-cyber-text">{historical ? (tr ? 'Önceki deneme' : 'Earlier attempt') : (tr ? 'Sonucun' : 'Your result')}</h2>
      </ScreenHeader>
      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        <section className={`${CARD} p-4 flex flex-col gap-3`}>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] text-cyber-muted">{tr ? 'Tahmini yetkinlik puanı' : 'Estimated skill score'}</p>
              <p className={`tabular-nums text-3xl font-bold ${pass ? 'text-cyber-green' : 'text-cyber-warn'}`}>≈ {est}</p>
            </div>
            <div className="text-right">
              <p className="tabular-nums text-xl font-bold text-cyber-text">{result.correct}<span className="text-sm font-normal text-cyber-muted"> / {result.total}</span></p>
              <p className="text-[11px] text-cyber-muted">{tr ? 'doğru' : 'right'}</p>
            </div>
          </div>
          {/* right answers on a bar, with the pass mark */}
          <div className="relative h-2 rounded-full bg-cyber-border" role="img"
            aria-label={tr ? `${result.total} sorudan ${result.correct} doğru; B2 sınırı ${LEZEN_PASS_TOTAL} doğru` : `${result.correct} of ${result.total} right; B2 mark ${LEZEN_PASS_TOTAL} right`}>
            <div className={`h-full rounded-full ${pass ? 'bg-cyber-green' : 'bg-cyber-warn'}`} style={{ width: `${(result.correct / LEZEN_MAX) * 100}%` }} />
            <div className="absolute -top-1 -bottom-1 w-0.5 bg-cyber-text" style={{ left: `${(LEZEN_PASS_TOTAL / LEZEN_MAX) * 100}%` }} />
          </div>
          <p className="tabular-nums text-xs text-cyber-text">
            {pass
              ? (tr ? `B2 sınırının üstünde (${LEZEN_PASS_TOTAL} doğru ≈ 500).` : `Above the B2 mark (${LEZEN_PASS_TOTAL} right ≈ 500).`)
              : (tr ? `B2 sınırı ${LEZEN_PASS_TOTAL} doğru (≈ 500): ${LEZEN_PASS_TOTAL - result.correct} doğru eksik.` : `The B2 mark is ${LEZEN_PASS_TOTAL} right (≈ 500): ${LEZEN_PASS_TOTAL - result.correct} short.`)}
            {' '}
            {result.timeUp ? (tr ? 'Süre doldu.' : 'The time ran out.') : mins < 1 ? (tr ? 'Süre: 1 dakikadan az.' : 'Time: under a minute.') : (tr ? `Süre: ${mins} dk.` : `Time: ${mins} min.`)}
          </p>
          <p className="text-[10px] text-cyber-muted leading-relaxed">
            {tr
              ? 'Tahmin, resmî puan değil: puan tablosu 2023–2025 sınavlarının ortalaması. Gerçek sınavda sınır her yıl zorluğa göre biraz değişir.'
              : 'An estimate, not an official score: the table is the average of the 2023–2025 exams. In the real exam the mark shifts a little each year with the difficulty.'}
          </p>
        </section>

        <ul className={`${CARD} divide-y divide-cyber-border/70 overflow-hidden`}>
          {set.texts.map((t, i) => {
            const r = rightIn(t, result.answers);
            return (
              <li key={t.id}>
                <button onClick={() => onReview(i)} className="w-full flex items-center gap-3 px-4 py-3 text-left">
                  <span className="tabular-nums text-[11px] text-cyber-muted w-4 shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-cyber-muted">{t.zoektekst ? (tr ? 'Arama metni · ' : 'Search text · ') : ''}{tr ? `${t.questions.length} soru` : `${t.questions.length} questions`}</p>
                    <p className="text-sm font-semibold text-cyber-text truncate" lang="nl">{t.title}</p>
                  </div>
                  <span className={`tabular-nums text-xs font-bold shrink-0 ${r === t.questions.length ? 'text-cyber-green' : 'text-cyber-text'}`}>
                    {r}<span className="text-[11px] font-normal text-cyber-muted">/{t.questions.length}</span>
                  </span>
                  <ChevronRight size={16} className="text-cyber-muted shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>

        <button onClick={() => onReview(firstWrong < 0 ? 0 : firstWrong)} className={ACCENT}>
          {tr ? 'Cevapları açıklamalarıyla incele' : 'Go through the answers'} <ArrowRight size={18} />
        </button>

        {onRestart && (confirmRestart ? (
          <div className={`${CARD} px-4 py-3 flex flex-col gap-2`}>
            <p className="text-xs text-cyber-text">
              {tr ? 'Yeni bir deneme başlar; bu sonuç geçmişte kalır.' : 'A new attempt starts; this result stays in your history.'}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmRestart(false)} className={`${SECONDARY} flex-1`}>{tr ? 'Vazgeç' : 'Cancel'}</button>
              <button onClick={onRestart} className={`${SECONDARY} flex-1`}><RotateCcw size={15} /> {tr ? 'Başla' : 'Start'}</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setConfirmRestart(true)} className={SECONDARY}>
            <RotateCcw size={16} /> {tr ? 'Sınavı baştan yap' : 'Take the exam again'}
          </button>
        ))}

        <ResultHistory setKey={set.key} lang={lang} onOpen={onOpenResult} skip={result.id} />
      </div>
    </div>
  );
}
