import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ChevronDown, ChevronUp, Flag, Mic } from 'lucide-react';
import type { SetEvalResult, SetEvalTask, SimDeel, SimSet } from '../../types';
import {
  DEFAULT_SCORE_MODEL,
  cachedScores,
  cachedTranscript,
  transcriptFlagged,
  type ScoreResult,
} from '../../services/evalService';
import { CRITERION_LABEL, MODEL_LABEL, ResultView } from './ScorePanel';
import { PASS_TOTAL, ScoreBar, deelTotals } from './SetEvalCard';
import { needsNewRecording } from '../../services/setEvalService';
import { vaardigheidsscoreTable } from '../../data/b2-spreken-scoring';

// The result of a set evaluation: total and estimated vaardigheidsscore, the Deel and criterion
// totals, and every task with its score; a task opens to its full evaluation. Shows the set as
// it stands now, or an earlier result from the history.

type Lang = 'tr' | 'en';

const DEEL_TEXT: Record<SimDeel, string> = {
  'Deel 1': 'text-cyber-blue',
  'Deel 2': 'text-cyber-yellow',
  'Deel 3': 'text-cyber-purple',
};

interface CriterionSum { key: string; score: number; max: number; provisional: boolean }

/** Points per criterion over the scored tasks. Criteria that were not assessed are left out. */
function criterionTotals(r: SetEvalResult): CriterionSum[] {
  const order = ['inhoud', 'woordZinsvorming', 'woordkeus', 'woordenschat', 'coherentie', 'uitspraak', 'tempo'];
  const sums = new Map<string, CriterionSum>();
  for (const t of r.tasks) {
    if (t.status !== 'scored') continue;
    for (const c of t.criteria ?? []) {
      if (c.score === null) continue;
      const s = sums.get(c.key) ?? { key: c.key, score: 0, max: 0, provisional: false };
      s.score += c.score;
      s.max += c.max;
      s.provisional ||= !!c.provisional;
      sums.set(c.key, s);
    }
  }
  return [...sums.values()].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

function label(key: string) {
  return CRITERION_LABEL[key as keyof typeof CRITERION_LABEL] ?? key;
}

/** A task's full evaluation, read from the device by its recording. */
function TaskDetail({ recordingId, lang }: { recordingId: string; lang: Lang }) {
  const [data, setData] = useState<{ text: string | null; score: ScoreResult | null; flagged: boolean } | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all([
      cachedTranscript(recordingId).catch(() => null),
      cachedScores(recordingId).catch(() => ({}) as Partial<Record<string, ScoreResult>>),
      transcriptFlagged(recordingId).catch(() => false),
    ]).then(([t, s, f]) => {
      if (alive) setData({ text: t?.text ?? null, score: s[DEFAULT_SCORE_MODEL] ?? null, flagged: f });
    });
    return () => { alive = false; };
  }, [recordingId]);

  if (!data) return null;
  return (
    <div className="flex flex-col gap-3 pt-3">
      {data.text !== null && (
        <div>
          <p className="font-mono text-[8px] text-cyber-muted uppercase tracking-widest mb-1">
            {lang === 'tr' ? 'Söylediğin (yazıya döküm)' : 'What you said (transcript)'}
          </p>
          <p className="text-sm text-cyber-text/90 leading-relaxed">{data.text || '–'}</p>
        </div>
      )}
      {data.score
        ? <ResultView r={data.score} lang={lang} flagged={data.flagged} />
        : <p className="text-xs text-cyber-muted">{lang === 'tr' ? 'Bu cihazda puan ayrıntısı yok.' : 'No score details on this device.'}</p>}
    </div>
  );
}

function TaskRow({ n, task, topic, lang }: { n: number; task: SetEvalTask; topic: string; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const tr = lang === 'tr';
  const canOpen = task.status === 'scored' && !!task.recordingId;
  const ratio = task.max > 0 ? (task.total ?? 0) / task.max : 0;
  const color = ratio >= 0.67 ? 'text-cyber-green' : ratio >= 0.4 ? 'text-cyber-yellow' : 'text-cyber-orange';
  const status: Record<Exclude<SetEvalTask['status'], 'scored'>, string> = {
    'no-recording': tr ? 'kayıt yok' : 'not recorded',
    'not-evaluated': tr ? 'değerlendirilmedi' : 'not evaluated',
    flagged: tr ? 'işaretli' : 'marked wrong',
    error: tr ? 'hata' : 'error',
  };
  return (
    <div className="bg-cyber-card border border-cyber-border rounded-xl overflow-hidden">
      <button
        onClick={() => canOpen && setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
        disabled={!canOpen}
      >
        <span className="font-mono text-[9px] text-cyber-muted w-4 shrink-0">{n}</span>
        <div className="flex-1 min-w-0">
          <p className={`font-mono text-[9px] uppercase ${DEEL_TEXT[task.deel]}`}>{task.deel}</p>
          <p className="text-sm font-semibold text-cyber-text truncate">{topic}</p>
        </div>
        {task.status === 'scored' ? (
          <span className={`font-mono text-sm font-black shrink-0 ${color} ${task.outdated ? 'opacity-60' : ''}`}>
            {task.total}<span className="text-[10px] text-cyber-muted font-normal"> / {task.max}</span>
          </span>
        ) : (
          <span className="flex items-center gap-1 font-mono text-[9px] text-cyber-muted shrink-0">
            {task.status === 'flagged' && <Flag size={10} className="text-cyber-orange" />}
            {task.status === 'error' && <AlertCircle size={10} className="text-cyber-orange" />}
            {task.status === 'no-recording' && <Mic size={10} />}
            {needsNewRecording(task) ? (tr ? 'yeniden kaydet' : 'record again') : status[task.status]}
          </span>
        )}
        {canOpen && (open ? <ChevronUp size={13} className="text-cyber-muted" /> : <ChevronDown size={13} className="text-cyber-muted" />)}
      </button>
      {open && task.recordingId && (
        <div className="border-t border-cyber-border/40 px-4 pb-4">
          <TaskDetail recordingId={task.recordingId} lang={lang} />
        </div>
      )}
    </div>
  );
}

export default function SetResultScreen({
  set, result: r, lang, onBack, historical = false,
}: { set: SimSet; result: SetEvalResult; lang: Lang; onBack: () => void; historical?: boolean }) {
  const tr = lang === 'tr';
  // Opened from a scrolled overview: start at the top.
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const topics = new Map(set.tasks.map((t) => [t.id, t.topic]));
  const criteria = criterionTotals(r);
  // Where most points went, among the criteria that are calibrated (not uitspraak or tempo).
  const weakest = criteria
    .filter((c) => !c.provisional && c.max - c.score > 0)
    .sort((a, b) => (b.max - b.score) - (a.max - a.score) || a.score / a.max - b.score / b.max)[0];
  const isFullExam = r.fullMax === vaardigheidsscoreTable.length - 1;
  const when = new Date(r.createdAt).toLocaleString(tr ? 'tr-TR' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="max-w-lg mx-auto px-4 py-6 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg border border-cyber-border text-cyber-muted hover:text-cyber-text transition-all"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <p className="font-mono text-[9px] text-cyber-muted uppercase tracking-widest">
            B2 · Spreken · {set.title}
          </p>
          <h2 className="text-sm font-bold text-cyber-text">{tr ? 'Sonuç' : 'Result'}</h2>
        </div>
        <span className="font-mono text-[8px] text-cyber-muted border border-cyber-border px-1.5 py-0.5 rounded">
          {tr ? 'tahmini' : 'estimate'}
        </span>
      </div>

      {/* Total */}
      <div className="bg-cyber-card border border-cyber-blue/30 rounded-xl p-4 flex flex-col gap-3">
        <p className="font-mono text-[9px] text-cyber-muted">
          {historical
            ? (tr ? `Değerlendirme: ${when}` : `Evaluated: ${when}`)
            : (tr ? 'Her görevin son kaydına göre' : "From each task's newest recording")}
        </p>
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-mono">
            <span className="text-4xl font-black text-cyber-text">{r.total}</span>
            <span className="text-base text-cyber-muted"> / {r.complete ? r.fullMax : r.max}</span>
          </p>
          {r.vaardigheidsscore !== null && (
            <p className="font-mono text-right">
              <span className="text-[8px] text-cyber-muted uppercase tracking-widest block">
                {tr ? 'tahmini yetkinlik puanı' : 'estimated skill score'}
              </span>
              <span className={`text-2xl font-black ${r.vaardigheidsscore >= 500 ? 'text-cyber-green' : 'text-cyber-orange'}`}>
                ≈ {r.vaardigheidsscore}
              </span>
            </p>
          )}
        </div>
        {r.complete && isFullExam ? (
          <>
            <ScoreBar total={r.total} max={r.fullMax} />
            <p className={`font-mono text-[10px] ${r.total >= PASS_TOTAL ? 'text-cyber-green' : 'text-cyber-orange'}`}>
              {r.total >= PASS_TOTAL
                ? (tr ? `B2 sınırının üstünde (sınır ${PASS_TOTAL} puan, yetkinlik puanı 500)` : `Above the B2 pass mark (${PASS_TOTAL} points, skill score 500)`)
                : (tr ? `B2 sınırının altında: ${PASS_TOTAL - r.total} puan daha gerekiyor (sınır ${PASS_TOTAL})` : `Below the B2 pass mark: ${PASS_TOTAL - r.total} more points needed (mark ${PASS_TOTAL})`)}
            </p>
          </>
        ) : (
          <p className="font-mono text-[9px] text-cyber-muted leading-relaxed">
            {r.scored < r.tasks.length
              ? (tr
                ? `${r.tasks.length} görevden ${r.scored} tanesi değerlendirildi; toplam yalnızca bu görevlerin puanı. Tahmini yetkinlik puanı bütün görevler değerlendirilince görünür.`
                : `${r.scored} of ${r.tasks.length} tasks evaluated; the total covers only these. The estimated skill score shows once every task is evaluated.`)
              : (tr
                ? 'Bazı görevlerde telaffuz ölçülemedi, bu yüzden tahmini yetkinlik puanı hesaplanamıyor.'
                : 'Pronunciation could not be measured for some tasks, so no skill score can be estimated.')}
          </p>
        )}
        <div className="grid grid-cols-3 gap-1.5">
          {deelTotals(r).map((d) => (
            <div key={d.deel} className="bg-cyber-dark border border-cyber-border rounded-lg px-2 py-1.5 text-center">
              <p className={`font-mono text-[8px] uppercase tracking-widest ${DEEL_TEXT[d.deel]}`}>{d.deel}</p>
              <p className="font-mono text-xs font-bold text-cyber-text">{d.scored > 0 ? `${d.total} / ${d.max}` : '–'}</p>
              <p className="font-mono text-[7px] text-cyber-muted">{tr ? `${d.scored}/${d.count} görev` : `${d.scored}/${d.count} tasks`}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Criteria */}
      {criteria.length > 0 && (
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 flex flex-col gap-2.5">
          <p className="font-mono text-[8px] text-cyber-muted uppercase tracking-widest">
            {tr ? 'Ölçütlere göre' : 'By criterion'}
          </p>
          {criteria.map((c) => {
            const pct = c.max > 0 ? (c.score / c.max) * 100 : 0;
            const isWeakest = weakest?.key === c.key;
            return (
              <div key={c.key} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={`font-mono text-[10px] ${isWeakest ? 'text-cyber-orange font-bold' : 'text-cyber-text/85'}`}>
                    {label(c.key)}
                    {c.provisional && <span className="text-cyber-muted font-normal"> *</span>}
                  </span>
                  <span className="font-mono text-[10px] text-cyber-muted">{c.score} / {c.max}</span>
                </div>
                <div className="h-1.5 bg-cyber-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isWeakest ? 'bg-cyber-orange' : c.provisional ? 'bg-cyber-muted' : 'bg-cyber-blue'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
          {weakest && (
            <p className="text-xs text-cyber-text/90 leading-relaxed pt-1">
              {tr
                ? <>En çok puan kaybettiğin ölçüt: <span className="text-cyber-orange font-semibold">{label(weakest.key)}</span> ({weakest.max - weakest.score} puan). Görevleri açıp hatalara ve geri bildirime bakabilirsin.</>
                : <>Where you lost most points: <span className="text-cyber-orange font-semibold">{label(weakest.key)}</span> ({weakest.max - weakest.score} points). Open the tasks to see the errors and feedback.</>}
            </p>
          )}
          {criteria.some((c) => c.provisional) && (
            <p className="font-mono text-[8px] text-cyber-muted">
              {tr ? '* telaffuz ve tempo: eşikler henüz ayarlanmadı' : '* pronunciation and tempo: thresholds not calibrated yet'}
            </p>
          )}
        </div>
      )}

      {/* Tasks */}
      <div className="flex flex-col gap-2">
        <p className="font-mono text-[8px] text-cyber-muted uppercase tracking-widest">{tr ? 'Görevler' : 'Tasks'}</p>
        {r.tasks.map((t, i) => (
          <TaskRow key={t.taskId} n={i + 1} task={t} topic={topics.get(t.taskId) ?? t.taskId} lang={lang} />
        ))}
      </div>

      <p className="font-mono text-[8px] text-cyber-muted leading-relaxed">
        {tr
          ? `Tahmini puan, resmî puan değil. Puanlama: ${MODEL_LABEL[DEFAULT_SCORE_MODEL]} · talimat ${r.rubricVersion}. Geçme sınırı CvTE'nin 2024 ve 2025 tablolarının ortalamasından.`
          : `An estimate, not an official score. Scored by ${MODEL_LABEL[DEFAULT_SCORE_MODEL]} · instructions ${r.rubricVersion}. The pass mark is the average of CvTE's 2024 and 2025 tables.`}
      </p>
    </div>
  );
}
