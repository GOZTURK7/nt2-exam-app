// The writing exam's evaluation on the device: the card with the one-tap evaluation and the
// total (user decision 2026-12-28), the points per criterion, a task's score, and the history
// of evaluated attempts. The score is an estimate, not an official score (docs/schrijven-rubric.md).
import { useState } from 'react';
import { AlertCircle, Check, CheckCircle2, ChevronRight, CircleDashed, ClipboardCopy, Gauge, History, Loader2, RotateCcw, XCircle } from 'lucide-react';
import { SCHRIJF_MAX, SCHRIJF_PASS_TOTAL } from '../../data/b2-schrijven-scoring';
import { CRITERION_LABEL, kindOfType } from '../../lib/schrijfCriteria';
import { getAccessCode, type EvalErrorCode } from '../../services/evalService';
import { criterionTotals, examReportText, startSchrijfEval, summarizeSchrijf, writingTasksToDo } from '../../services/schrijfEvalService';
import { IDLE_RUN, useSchrijfEvalStore, type SchrijfErrorKind, type SchrijfExamResult, type SchrijfTaskResult } from '../../store/useSchrijfEvalStore';
import type { SchrijfAttempt } from '../../store/useSchrijvenStore';
import type { SchrijfSet, SchrijfTask } from '../../types';
import { isAdminState, useEvalAccess } from '../../hooks/useEvalAccess';
import AccessCodeField from '../study/AccessCodeField';

type Lang = 'tr' | 'en';

const CARD = 'bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card';
const ACCENT = 'w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-cyber-accent text-cyber-onaccent text-sm font-bold hover:opacity-90 transition-all active:scale-[0.99] disabled:opacity-40';
const SECONDARY = 'w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-cyber-border text-cyber-text text-sm font-semibold hover:border-cyber-muted transition-all active:scale-[0.99]';

export const ERROR_TEXT: Partial<Record<EvalErrorCode, Record<Lang, string>>> = {
  'no-code': { tr: 'Önce erişim kodunu gir.', en: 'Enter your access code first.' },
  'bad-code': { tr: 'Erişim kodu geçersiz.', en: 'The access code is not valid.' },
  'not-configured': { tr: 'Sunucu ayarı eksik.', en: 'Server settings are missing.' },
  'llm-auth': { tr: 'Puanlama servisi anahtarı reddedildi.', en: 'The scoring service key was refused.' },
  'llm-error': { tr: 'Puanlama servisi hatası (kredi bitmiş olabilir).', en: 'Scoring service error (the credit may be used up).' },
  busy: { tr: 'Puanlama servisi şu an yoğun.', en: 'The scoring service is busy right now.' },
  timeout: { tr: 'Puanlama zaman aşımına uğradı.', en: 'Scoring timed out.' },
  network: { tr: 'Bağlantı koptu.', en: 'The connection dropped.' },
};

export const resultLabel = (r: SchrijfExamResult, lang: Lang) =>
  new Date(r.updatedAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

/** A finished attempt, rebuilt from a stored result (so an old result can be finished too). */
export const attemptOf = (r: SchrijfExamResult): SchrijfAttempt => ({
  answers: r.answers, usedMs: r.usedMs, startedAt: r.attemptStartedAt, finishedAt: r.handedInAt, timeUp: r.timeUp,
});

function PassBar({ total }: { total: number }) {
  const pct = Math.min(100, (total / SCHRIJF_MAX) * 100);
  const passPct = (SCHRIJF_PASS_TOTAL / SCHRIJF_MAX) * 100;
  return (
    <div className="relative h-2 bg-cyber-border rounded-full">
      <div className={`h-full rounded-full ${total >= SCHRIJF_PASS_TOTAL ? 'bg-cyber-green' : 'bg-cyber-warn'}`} style={{ width: `${pct}%` }} />
      {/* The pass mark: 32 of 58 */}
      <div className="absolute -top-1 -bottom-1 w-0.5 bg-cyber-text/70 rounded" style={{ left: `${passPct}%` }} />
    </div>
  );
}

/** The total: the estimated skill score first (the real exam's scale, 500 = B2), then the points. */
function Headline({ r, lang }: { r: SchrijfExamResult; lang: Lang }) {
  const tr = lang === 'tr';
  const s = summarizeSchrijf(r);
  if (s.estimate === null) return null;
  const passed = s.estimate >= 500;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end justify-between gap-3">
        <p className="tabular-nums">
          <span className="text-[11px] text-cyber-muted block">{tr ? 'Tahmini yetkinlik puanı' : 'Estimated skill score'}</span>
          <span className={`text-4xl font-bold ${passed ? 'text-cyber-green' : 'text-cyber-warn'}`}>≈ {s.estimate}</span>
        </p>
        <p className="tabular-nums text-right">
          <span className="text-lg font-bold text-cyber-text">{s.total}</span>
          <span className="text-sm text-cyber-muted"> / {SCHRIJF_MAX}{tr ? ' puan' : ' points'}</span>
        </p>
      </div>
      <PassBar total={s.total} />
      <p className={`tabular-nums text-[10px] ${passed ? 'text-cyber-green' : 'text-cyber-warn'}`}>
        {tr
          ? `B2 sınırının ${passed ? 'üstünde' : 'altında'} (sınır 500 = ${SCHRIJF_PASS_TOTAL}/${SCHRIJF_MAX} puan)`
          : `${passed ? 'Above' : 'Below'} the B2 pass mark (500 = ${SCHRIJF_PASS_TOTAL}/${SCHRIJF_MAX} points)`}
      </p>
      {(s.empty > 0 || s.zeroed > 0) && (
        <p className="tabular-nums text-[11px] text-cyber-muted leading-relaxed">
          {s.empty > 0 && (tr ? `${s.empty} görev boş: sınavdaki gibi 0 puan. ` : `${s.empty} task(s) empty: 0 points, as in the exam. `)}
          {s.zeroed > 0 && (tr ? `${s.zeroed} görev henüz puanlanmadı, şimdilik 0 sayıldı.` : `${s.zeroed} task(s) not scored yet, counted as 0 for now.`)}
        </p>
      )}
    </div>
  );
}

/**
 * The evaluation card at the top of the answers: hand-in facts, the one-tap evaluation, progress,
 * the total. `historical` = an older attempt from the history (no hand-in line).
 */
export function ExamEvalCard({ set, attempt, lang, historical = false }: {
  set: SchrijfSet;
  attempt: SchrijfAttempt;
  lang: Lang;
  historical?: boolean;
}) {
  const tr = lang === 'tr';
  const [hasCode, setHasCode] = useState(() => getAccessCode() !== '');
  // Only the admin scores answers again after the instructions changed (user decision 2026-12-21).
  const admin = isAdminState(useEvalAccess(hasCode ? getAccessCode() : ''));
  const run = useSchrijfEvalStore((s) => s.runs[set.key]) ?? IDLE_RUN;
  const result = useSchrijfEvalStore((s) => s.results.find((r) => r.id === `${set.key}|${attempt.startedAt}`));
  const written = set.tasks.filter((t) => attempt.answers[t.id]?.trim()).length;
  const minutes = Math.round(attempt.usedMs / 60_000);
  const todo = writingTasksToDo(set, attempt.answers);
  const outdated = admin ? writingTasksToDo(set, attempt.answers, true) - todo : 0;
  const s = result ? summarizeSchrijf(result) : null;
  const failed = s?.failed ?? 0;
  const [copied, setCopied] = useState<'ok' | 'failed' | null>(null);
  const copyReport = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(examReportText(set, result));
      setCopied('ok');
    } catch {
      setCopied('failed');
    }
  };

  return (
    <section className={`${CARD} px-4 py-3 flex flex-col gap-3`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-bold text-cyber-text">
            {historical
              ? (tr ? 'Önceki deneme' : 'Earlier attempt')
              : attempt.timeUp ? (tr ? 'Süre doldu, sınav teslim edildi' : 'Time is up; the exam was handed in') : (tr ? 'Sınav teslim edildi' : 'Exam handed in')}
          </p>
          <p className="text-xs text-cyber-muted tabular-nums">
            {tr
              ? `${written}/${set.tasks.length} görev yazıldı · ${minutes} dakika kullanıldı`
              : `${written}/${set.tasks.length} tasks written · ${minutes} minutes used`}
          </p>
        </div>
        <span className="tabular-nums text-[10px] text-cyber-muted border border-cyber-border px-1.5 py-0.5 rounded shrink-0">
          {tr ? 'tahmini' : 'estimate'}
        </span>
      </div>

      {result && s && s.scored > 0 ? (
        <Headline r={result} lang={lang} />
      ) : !run.running && (
        <p className="text-xs text-cyber-text leading-relaxed">
          {written === 0
            ? (tr ? 'Hiç görev yazılmadı: bütün görevler 0 puan.' : 'No task was written: every task scores 0.')
            : (tr
              ? 'Yazdığın görevleri tek dokunuşla değerlendirebilirsin. Her görev ayrı puanlanır, resmî modelin ölçütleriyle; boş görev 0 sayılır. Puan bir tahmindir, resmî puan değildir.'
              : 'Evaluate your written tasks with one tap. Each task is scored on its own, with the criteria of the official model; an empty task counts as 0. The score is an estimate, not an official score.')}
        </p>
      )}

      {failed > 0 && !run.running && (
        <p className="tabular-nums text-[11px] text-cyber-warn leading-relaxed">
          {tr ? `${failed} görev değerlendirilemedi; tekrar basınca yeniden denenir.` : `${failed} task(s) could not be evaluated; a new tap tries again.`}
        </p>
      )}

      {run.running ? (
        <div className="flex flex-col gap-1.5">
          <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue/50 text-cyber-blue bg-cyber-blue/10 tabular-nums text-xs font-bold">
            <Loader2 size={14} className="animate-spin" />
            {tr ? `Değerlendiriliyor · ${run.finished}/${run.planned}` : `Evaluating · ${run.finished}/${run.planned}`}
          </div>
          <p className="tabular-nums text-[11px] text-cyber-muted leading-relaxed">
            {tr
              ? 'Uygulamada başka ekrana geçebilirsin. Uygulama kapanırsa biten görevler kayıtlı kalır, tekrar basınca kalanlar gider.'
              : 'You can move to another screen in the app. If the app closes, finished tasks are kept and a new tap sends the rest.'}
          </p>
        </div>
      ) : todo > 0 ? (
        !hasCode ? (
          <div className="flex flex-col gap-1.5">
            <p className="tabular-nums text-[11px] text-cyber-muted">
              {tr ? 'Değerlendirme için erişim kodu gerekir.' : 'Evaluation needs an access code.'}
            </p>
            <AccessCodeField lang={lang} onSaved={() => setHasCode(getAccessCode() !== '')} />
          </div>
        ) : (
          <button onClick={() => startSchrijfEval(set, attempt, lang)} className={ACCENT}>
            <Gauge size={16} />
            {s && s.scored > 0
              ? (tr ? `Kalan ${todo} görevi değerlendir` : `Evaluate the remaining ${todo}`)
              : (tr ? `Sınavı değerlendir · ${todo} görev` : `Evaluate the exam · ${todo} tasks`)}
          </button>
        )
      ) : null}

      {outdated > 0 && !run.running && (
        <button onClick={() => startSchrijfEval(set, attempt, lang, true)} className={SECONDARY}>
          <RotateCcw size={14} />
          {tr ? `Eski talimatla puanlanan ${outdated} görevi yeniden puanla (yönetici)` : `Score ${outdated} task(s) again with the new instructions (admin)`}
        </button>
      )}

      {admin && result && s && s.scored > 0 && !run.running && (
        <div className="flex flex-col gap-1.5">
          <button onClick={copyReport} className={SECONDARY}>
            {copied === 'ok' ? <Check size={14} className="text-cyber-green" /> : <ClipboardCopy size={14} />}
            {copied === 'ok'
              ? (tr ? 'Kopyalandı' : 'Copied')
              : (tr ? 'Raporu kopyala (yönetici)' : 'Copy the report (admin)')}
          </button>
          {copied === 'failed' && (
            <textarea
              readOnly
              value={examReportText(set, result)}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full h-40 text-[11px] font-mono bg-cyber-dark border border-cyber-border rounded-lg p-2 text-cyber-text"
            />
          )}
        </div>
      )}

      {run.error && !run.running && (
        <div className="flex items-start gap-1.5 text-cyber-warn">
          <AlertCircle size={12} className="shrink-0 mt-0.5" />
          <p className="tabular-nums text-[11px]">
            {ERROR_TEXT[run.error]?.[lang] ?? (tr ? 'Değerlendirme yarıda kaldı.' : 'The evaluation stopped.')}
            {' '}
            {tr ? 'Biten görevler kayıtlı.' : 'Finished tasks are kept.'}
          </p>
        </div>
      )}
    </section>
  );
}

/** Points per criterion over the exam, with the criterion where most points were lost. */
export function CriteriaCard({ set, result, lang }: { set: SchrijfSet; result: SchrijfExamResult; lang: Lang }) {
  const tr = lang === 'tr';
  if (summarizeSchrijf(result).scored === 0) return null;
  const rows = criterionTotals(set, result);
  const weakest = rows
    .filter((c) => c.max - c.score > 0)
    .sort((a, b) => (b.max - b.score) - (a.max - a.score) || a.score / a.max - b.score / b.max)[0];
  return (
    <section className={`${CARD} p-4 flex flex-col gap-2.5`}>
      <h3 className="text-sm font-bold text-cyber-text">{tr ? 'Ölçütlere göre' : 'By criterion'}</h3>
      {rows.map((c) => {
        const isWeakest = weakest?.key === c.key;
        return (
          <div key={c.key} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className={`text-xs ${isWeakest ? 'text-cyber-warn font-bold' : 'text-cyber-text'}`}>
                {CRITERION_LABEL[c.key].nl}
                <span className={isWeakest ? '' : 'text-cyber-muted'}> · {CRITERION_LABEL[c.key][lang]}</span>
              </span>
              <span className="tabular-nums text-xs text-cyber-muted">{c.score} / {c.max}</span>
            </div>
            <div className="h-1.5 bg-cyber-border rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${isWeakest ? 'bg-cyber-warn' : 'bg-cyber-blue'}`} style={{ width: `${c.max ? (c.score / c.max) * 100 : 0}%` }} />
            </div>
          </div>
        );
      })}
      {weakest && (
        <p className="text-xs text-cyber-text/90 leading-relaxed pt-1">
          {tr
            ? <>En çok puan kaybettiğin ölçüt: <span className="text-cyber-warn font-semibold">{CRITERION_LABEL[weakest.key].nl}</span> ({weakest.max - weakest.score} puan). Görevleri açıp hatalara ve geri bildirime bakabilirsin.</>
            : <>Where you lost most points: <span className="text-cyber-warn font-semibold">{CRITERION_LABEL[weakest.key].nl}</span> ({weakest.max - weakest.score} points). Open the tasks to see the errors and feedback.</>}
        </p>
      )}
    </section>
  );
}

/** The score beside a task in the list. */
export function TaskScoreBadge({ res }: { res?: SchrijfTaskResult }) {
  if (!res?.score) return null;
  const { total, max } = res.score;
  const color = total === max ? 'text-cyber-green' : total === 0 ? 'text-cyber-warn' : 'text-cyber-text';
  return <span className={`tabular-nums text-xs font-bold shrink-0 ${color}`}>{total}/{max}</span>;
}

const KIND_LABEL: Record<SchrijfErrorKind, Record<Lang, string>> = {
  grammatica: { tr: 'dilbilgisi', en: 'grammar' },
  spelling: { tr: 'yazım', en: 'spelling' },
  woordgebruik: { tr: 'kelime', en: 'word choice' },
  interpunctie: { tr: 'noktalama', en: 'punctuation' },
  genus: { tr: 'de/het', en: 'de/het' },
};

/** Why an error costs no points here (docs/schrijven-rubric.md §3 and §9): null = it counts. */
function noPointsNote(kind: SchrijfErrorKind, sentenceTask: boolean, lang: Lang): string | null {
  const tr = lang === 'tr';
  if (kind === 'genus') return tr ? 'puanı etkilemez' : 'costs no points';
  if (!sentenceTask) return null;
  if (kind === 'interpunctie') return tr ? '1–7. görevlerde puanı etkilemez' : 'costs no points in tasks 1–7';
  if (kind === 'spelling' || kind === 'woordgebruik') return tr ? '1–7. görevlerde ayrı puanı yok' : 'no separate points in tasks 1–7';
  return null;
}

const CONSTRUCTION_LABEL: Record<string, Record<Lang, string>> = {
  bijzin: { tr: 'yan cümle (fiil sonda)', en: 'subordinate clause (verb at the end)' },
  inversie: { tr: 'devrik cümle (fiil özneden önce)', en: 'inversion (verb before the subject)' },
  'te-infinitief': { tr: 'te + mastar', en: 'te + infinitive' },
};

/** A task's score: criteria with reasons, the parts, the construction, errors and feedback. */
export function TaskScorePanel({ task, res, lang }: { task: SchrijfTask; res?: SchrijfTaskResult; lang: Lang }) {
  const tr = lang === 'tr';
  if (!res || res.status === 'not-evaluated') return null;
  if (res.status === 'empty') {
    return <p className="text-xs text-cyber-muted">{tr ? 'Cevap yok: 0 puan.' : 'No answer: 0 points.'}</p>;
  }
  if (res.status === 'error' || !res.score) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-cyber-warn">
        <AlertCircle size={13} className="shrink-0" />
        {tr ? 'Bu görev puanlanamadı. Değerlendirmeye tekrar basınca yeniden denenir.' : 'This task could not be scored. Tap evaluate again to retry.'}
      </p>
    );
  }
  const s = res.score;
  const sentenceTask = kindOfType(task.type) === 'zin';
  const showParts = !sentenceTask && s.parts.length > 0;
  return (
    <div className="rounded-xl border border-cyber-blue/30 bg-cyber-blue/5 px-4 py-3 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-cyber-text">{tr ? 'Puan' : 'Score'}</p>
        <p className="tabular-nums text-sm font-bold text-cyber-text">{s.total} / {s.max}</p>
      </div>

      <ul className="flex flex-col gap-2">
        {s.criteria.map((c) => (
          <li key={c.key} className="flex flex-col gap-0.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-cyber-text">
                {CRITERION_LABEL[c.key].nl}<span className="font-normal text-cyber-muted"> · {CRITERION_LABEL[c.key][lang]}</span>
              </span>
              <span className={`tabular-nums text-xs font-bold ${c.score === c.max ? 'text-cyber-green' : c.score === 0 ? 'text-cyber-warn' : 'text-cyber-text'}`}>
                {c.score}/{c.max}
              </span>
            </div>
            <p className="text-[11px] text-cyber-muted leading-relaxed">{c.reason}</p>
          </li>
        ))}
      </ul>

      {showParts && (
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] font-semibold text-cyber-muted">{tr ? 'Görevin bölümleri' : 'Parts of the task'}</p>
          {s.parts.map((p, i) => (
            <div key={i} className="flex gap-2 text-xs leading-relaxed">
              {p.done === 'yes'
                ? <CheckCircle2 size={14} className="text-cyber-green shrink-0 mt-0.5" />
                : p.done === 'partly'
                  ? <CircleDashed size={14} className="text-cyber-warn shrink-0 mt-0.5" />
                  : <XCircle size={14} className="text-cyber-warn shrink-0 mt-0.5" />}
              <span className="text-cyber-text">
                {p.part}
                {p.note && <span className="text-cyber-muted"> — {p.note}</span>}
              </span>
            </div>
          ))}
        </div>
      )}

      {sentenceTask && s.construction && s.construction.asked !== 'none' && (
        <div className="flex gap-2 text-xs leading-relaxed">
          {s.construction.used
            ? <CheckCircle2 size={14} className="text-cyber-green shrink-0 mt-0.5" />
            : <XCircle size={14} className="text-cyber-warn shrink-0 mt-0.5" />}
          <span className="text-cyber-text">
            {tr ? 'İstenen yapı: ' : 'Construction asked: '}{CONSTRUCTION_LABEL[s.construction.asked]?.[lang] ?? s.construction.asked}
            {s.construction.note && <span className="text-cyber-muted"> — {s.construction.note}</span>}
          </span>
        </div>
      )}

      {s.copied.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="text-[11px] font-semibold text-cyber-muted">
            {tr ? 'Görevden aynen kopyalanan cümleler (sayılmadı)' : 'Sentences copied from the task (not counted)'}
          </p>
          {s.copied.map((c, i) => <p key={i} className="text-xs text-cyber-text italic">"{c}"</p>)}
        </div>
      )}

      {s.errors.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-[11px] font-semibold text-cyber-muted">{tr ? 'Hatalar' : 'Errors'}</p>
          {s.errors.map((e, i) => {
            const note = noPointsNote(e.kind, sentenceTask, lang);
            return (
              <div key={i} className="text-xs leading-relaxed">
                <span className="text-cyber-warn line-through decoration-cyber-warn/60">{e.fragment}</span>
                {' → '}
                <span className="text-cyber-green font-semibold">{e.correction}</span>
                <span className="text-[10px] text-cyber-muted"> · {KIND_LABEL[e.kind][lang]}{note ? ` (${note})` : ''}</span>
              </div>
            );
          })}
        </div>
      )}

      {s.feedback && <p className="text-xs text-cyber-text leading-relaxed border-t border-cyber-border/60 pt-2">{s.feedback}</p>}
    </div>
  );
}

/** The evaluated attempts of a set, newest first. */
export function ResultHistory({ set, lang, onOpen }: { set: SchrijfSet; lang: Lang; onOpen: (r: SchrijfExamResult) => void }) {
  const tr = lang === 'tr';
  const results = useSchrijfEvalStore((s) => s.results)
    .filter((r) => r.setKey === set.key && summarizeSchrijf(r).scored > 0)
    .sort((a, b) => b.handedInAt - a.handedInAt);
  if (results.length === 0) return null;
  return (
    <section className={`${CARD} overflow-hidden`}>
      <h3 className="flex items-center gap-2 px-4 pt-3 pb-1 text-sm font-bold text-cyber-text">
        <History size={15} className="text-cyber-muted" />
        {tr ? 'Değerlendirmelerin' : 'Your evaluations'}
      </h3>
      <ul className="divide-y divide-cyber-border/70">
        {results.map((r) => {
          const s = summarizeSchrijf(r);
          const passed = (s.estimate ?? 0) >= 500;
          return (
            <li key={r.id}>
              <button onClick={() => onOpen(r)} className="w-full flex items-center gap-3 px-4 py-2.5 text-left">
                <span className="flex-1 min-w-0 tabular-nums text-xs text-cyber-text">{resultLabel(r, lang)}</span>
                <span className={`tabular-nums text-sm font-bold ${passed ? 'text-cyber-green' : 'text-cyber-warn'}`}>≈ {s.estimate}</span>
                <span className="tabular-nums text-[11px] text-cyber-muted w-12 text-right">{s.total}/{SCHRIJF_MAX}</span>
                <ChevronRight size={15} className="text-cyber-muted shrink-0" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The newest estimate of a set, for its tile in the set list. */
export function latestEstimate(results: SchrijfExamResult[], setKey: string): number | null {
  const latest = results.filter((r) => r.setKey === setKey && summarizeSchrijf(r).scored > 0).sort((a, b) => b.handedInAt - a.handedInAt)[0];
  return latest ? summarizeSchrijf(latest).estimate : null;
}
