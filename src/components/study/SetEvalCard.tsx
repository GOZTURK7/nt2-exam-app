import { useState } from 'react';
import { AlertCircle, ChevronRight, Gauge, Loader2 } from 'lucide-react';
import type { SetEvalResult, SimDeel, SimSet } from '../../types';
import type { SetEval } from '../../hooks/useSetEval';
import { getAccessCode, type EvalErrorCode } from '../../services/evalService';
import { vaardigheidsscoreTable } from '../../data/b2-spreken-scoring';
import { estimatedScore, needsNewRecording } from '../../services/setEvalService';
import { isAdminState, useEvalAccess } from '../../hooks/useEvalAccess';
import AccessCodeField from './AccessCodeField';

// The set's score at a glance, with the button that evaluates every task still without a
// score. Shown at the top of a set's task list and when a simulation is finished.

type Lang = 'tr' | 'en';

/** The lowest total whose estimated vaardigheidsscore is 500 (B2 passed): 74 of 132. */
export const PASS_TOTAL = vaardigheidsscoreTable.findIndex((v) => v >= 500);

const ERROR_TEXT: Partial<Record<EvalErrorCode, Record<Lang, string>>> = {
  'no-code':        { tr: 'Önce erişim kodunu gir.', en: 'Enter your access code first.' },
  'bad-code':       { tr: 'Erişim kodu geçersiz.', en: 'The access code is not valid.' },
  'not-configured': { tr: 'Sunucu ayarı eksik.', en: 'Server settings are missing.' },
  quota:            { tr: 'Ses servisinin ücretsiz kotası dolmuş olabilir.', en: "The speech service's free quota may be used up." },
  'llm-auth':       { tr: 'Puanlama servisi anahtarı reddedildi.', en: 'The scoring service key was refused.' },
  'llm-error':      { tr: 'Puanlama servisi hatası (kredi bitmiş olabilir).', en: 'Scoring service error (the credit may be used up).' },
  network:          { tr: 'Bağlantı koptu.', en: 'The connection dropped.' },
};

/**
 * Tasks a run would still send: no score yet, an error last time (not one of the recording
 * itself), or, for the admin only, scored under old instructions.
 */
export function tasksToDo(r: SetEvalResult | null, rescoreOutdated = false): number {
  return r?.tasks.filter((t) =>
    t.status === 'not-evaluated' || (t.status === 'error' && !needsNewRecording(t)) || (t.status === 'scored' && t.outdated && rescoreOutdated),
  ).length ?? 0;
}

export function deelTotals(r: SetEvalResult) {
  const out: { deel: SimDeel; total: number; max: number; scored: number; count: number }[] = [];
  for (const deel of ['Deel 1', 'Deel 2', 'Deel 3'] as SimDeel[]) {
    const all = r.tasks.filter((t) => t.deel === deel);
    if (all.length === 0) continue;
    const scored = all.filter((t) => t.status === 'scored');
    out.push({
      deel,
      total: scored.reduce((s, t) => s + (t.total ?? 0), 0),
      // As in the exam, a task without a score counts as 0 of its points.
      max: all.reduce((s, t) => s + t.max, 0),
      scored: scored.length,
      count: all.length,
    });
  }
  return out;
}

/** The total against the pass mark. `fill` replaces the pass/fail color (the home card uses the skill color). */
export function ScoreBar({ total, max, fill }: { total: number; max: number; fill?: string }) {
  const pct = max > 0 ? Math.min(100, (total / max) * 100) : 0;
  const passPct = max > 0 ? (PASS_TOTAL / max) * 100 : 0;
  const passed = total >= PASS_TOTAL;
  return (
    <div className="relative h-2 bg-cyber-border rounded-full">
      <div
        className={`h-full rounded-full ${fill ?? (passed ? 'bg-cyber-green' : 'bg-cyber-orange')}`}
        style={{ width: `${pct}%` }}
      />
      {/* The pass mark: 74 of 132 */}
      <div className="absolute -top-1 -bottom-1 w-0.5 bg-cyber-text/70 rounded" style={{ left: `${passPct}%` }} />
    </div>
  );
}

const FULL = vaardigheidsscoreTable.length - 1; // 132

/**
 * The set's score: the estimated vaardigheidsscore first where there is one (the scale of the
 * real exam, 500 = B2), the points beside it; then the pass bar. As in the exam, a task
 * without a score counts as 0.
 */
export function ScoreHeadline({ r, lang, big = false }: { r: SetEvalResult; lang: Lang; big?: boolean }) {
  const tr = lang === 'tr';
  const n = r.tasks.length;
  const est = estimatedScore(r);
  const noPronunciation = !est && r.tasks.some((t) => t.status === 'scored' && !t.fullyAssessed);
  const passed = est !== null && est.score >= 500;
  const mark = `500 = ${PASS_TOTAL}/${FULL}`;
  const points = (
    <p className="tabular-nums text-right">
      <span className={`${est ? 'text-lg' : big ? 'text-4xl' : 'text-3xl'} font-bold text-cyber-text`}>{r.total}</span>
      <span className="text-sm text-cyber-muted"> / {est ? FULL : r.complete ? r.fullMax : r.max}{est ? (tr ? ' puan' : ' points') : ''}</span>
    </p>
  );
  const note = est && est.zeroed > 0
    ? (tr
      ? `${n} görevden ${r.scored} tanesi değerlendirildi; kalan ${est.zeroed} görev sınavdaki gibi 0 puan sayıldı.`
      : `${r.scored} of ${n} tasks evaluated; the other ${est.zeroed} count as 0 points, as in the exam.`)
    : noPronunciation
      ? (tr ? 'Bazı görevlerde telaffuz ölçülemedi, bu yüzden yetkinlik puanı tahmin edilemiyor.' : 'Pronunciation could not be measured for some tasks, so no skill score can be estimated.')
      : null;
  return (
    <div className="flex flex-col gap-2">
      {est ? (
        <div className="flex items-end justify-between gap-3">
          <p className="tabular-nums">
            <span className="text-[11px] text-cyber-muted block">
              {tr ? 'Tahmini yetkinlik puanı' : 'Estimated skill score'}
            </span>
            <span className={`${big ? 'text-4xl' : 'text-3xl'} font-bold ${passed ? 'text-cyber-green' : 'text-cyber-orange'}`}>
              ≈ {est.score}
            </span>
          </p>
          {points}
        </div>
      ) : (
        <div className="flex">{points}</div>
      )}
      {est && (
        <>
          <ScoreBar total={r.total} max={FULL} />
          <p className={`tabular-nums text-[10px] ${passed ? 'text-cyber-green' : 'text-cyber-orange'}`}>
            {tr
              ? `B2 sınırının ${passed ? 'üstünde' : 'altında'} (sınır ${mark} puan)`
              : `${passed ? 'Above' : 'Below'} the B2 pass mark (${mark} points)`}
          </p>
        </>
      )}
      {note && <p className="tabular-nums text-[11px] text-cyber-muted leading-relaxed">{note}</p>}
    </div>
  );
}

export default function SetEvalCard({
  set, ev, lang, onOpenResult,
}: { set: SimSet; ev: SetEval; lang: Lang; onOpenResult?: () => void }) {
  const [hasCode, setHasCode] = useState(() => getAccessCode() !== '');
  const tr = lang === 'tr';
  const r = ev.result;
  const n = set.tasks.length;
  // Only the admin scores answers again after the instructions changed (user decision 2026-12-21).
  const admin = isAdminState(useEvalAccess(hasCode ? getAccessCode() : ''));
  const todo = tasksToDo(r, admin);
  const missing = r?.tasks.filter((t) => t.status === 'no-recording').length ?? 0;
  const flagged = r?.tasks.filter((t) => t.status === 'flagged').length ?? 0;
  const badRec = r?.tasks.filter(needsNewRecording).length ?? 0;
  const failed = (r?.tasks.filter((t) => t.status === 'error').length ?? 0) - badRec;

  return (
    <div className="bg-cyber-card border border-cyber-border/70 rounded-2xl shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="tabular-nums text-[10px] text-cyber-blue">
          {tr ? 'Set değerlendirmesi' : 'Set evaluation'}
        </p>
        <span className="tabular-nums text-[10px] text-cyber-muted border border-cyber-border px-1.5 py-0.5 rounded">
          {tr ? 'tahmini' : 'estimate'}
        </span>
      </div>

      {r && r.scored > 0 ? (
        <div className="flex flex-col gap-2">
          <ScoreHeadline r={r} lang={lang} />
          <div className="grid grid-cols-3 gap-1.5">
            {deelTotals(r).map((d) => (
              <div key={d.deel} className="bg-cyber-dark border border-cyber-border rounded-lg px-2 py-1.5 text-center">
                <p className="tabular-nums text-[10px] text-cyber-muted">{d.deel}</p>
                <p className="tabular-nums text-xs font-bold text-cyber-text">
                  {d.scored > 0 ? `${d.total} / ${d.max}` : '–'}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-cyber-muted leading-relaxed">
          {missing === n
            ? (tr ? 'Bu setin henüz kaydı yok. Görevleri kaydettikten sonra hepsini tek dokunuşla değerlendirebilirsin.' : 'No recordings for this set yet. Once you have recorded the tasks, you can evaluate them all with one tap.')
            : (tr ? 'Henüz değerlendirilmiş görev yok.' : 'No task has been evaluated yet.')}
        </p>
      )}

      {failed > 0 && !ev.running && (
        <p className="tabular-nums text-[11px] text-cyber-orange leading-relaxed">
          {tr ? `${failed} görev değerlendirilemedi; tekrar basınca yeniden denenir.` : `${failed} task(s) could not be evaluated; a new tap tries again.`}
        </p>
      )}
      {badRec > 0 && !ev.running && (
        <p className="tabular-nums text-[11px] text-cyber-orange leading-relaxed">
          {tr
            ? `${badRec} görevin kaydı okunamadı ya da süresi uygun değil (en az 1 sn). Bu görevi yeniden kaydet.`
            : `${badRec} task recording(s) could not be read or have the wrong length (1 s minimum). Record that task again.`}
        </p>
      )}

      {(missing > 0 && missing < n) || flagged > 0 ? (
        <p className="tabular-nums text-[11px] text-cyber-muted leading-relaxed">
          {missing > 0 && missing < n && (tr ? `${missing} görevin kaydı yok. ` : `${missing} task(s) not recorded. `)}
          {flagged > 0 && (tr ? `${flagged} görev "söylediğim değil" diye işaretli, değerlendirilmez.` : `${flagged} task(s) marked "not what I said" are left out.`)}
        </p>
      ) : null}

      {/* Run */}
      {ev.running ? (
        <div className="flex flex-col gap-1.5">
          <div className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue/50 text-cyber-blue bg-cyber-blue/10 tabular-nums text-xs font-bold">
            <Loader2 size={14} className="animate-spin" />
            {tr ? `Değerlendiriliyor · ${ev.finished}/${ev.planned}` : `Evaluating · ${ev.finished}/${ev.planned}`}
          </div>
          <p className="tabular-nums text-[11px] text-cyber-muted leading-relaxed">
            {tr
              ? 'Ekran açık kalsın. Uygulamada başka ekrana geçebilirsin; uygulama kapanırsa biten görevler kayıtlı kalır, tekrar basınca kaldığı yerden devam eder.'
              : 'Keep the screen on. You can move to another screen in the app; if the app closes, finished tasks are kept and a new tap continues where it stopped.'}
          </p>
        </div>
      ) : todo > 0 && (
        !hasCode ? (
          <div className="flex flex-col gap-1.5">
            <p className="tabular-nums text-[11px] text-cyber-muted">
              {tr ? 'Değerlendirme için erişim kodu gerekir.' : 'Evaluation needs an access code.'}
            </p>
            <AccessCodeField lang={lang} onSaved={() => setHasCode(getAccessCode() !== '')} />
          </div>
        ) : (
          <button
            onClick={() => ev.start(lang, admin)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-cyber-blue text-cyber-blue bg-cyber-blue/10 tabular-nums text-xs font-bold hover:bg-cyber-blue/20 transition-all active:scale-[0.99]"
          >
            <Gauge size={14} />
            {r && r.scored > 0
              ? (tr ? `Kalan ${todo} görevi değerlendir` : `Evaluate the remaining ${todo}`)
              : (tr ? `Seti değerlendir · ${todo} görev` : `Evaluate the set · ${todo} tasks`)}
          </button>
        )
      )}

      {ev.error && !ev.running && (
        <div className="flex items-start gap-1.5 text-cyber-orange">
          <AlertCircle size={12} className="shrink-0 mt-0.5" />
          <p className="tabular-nums text-[10px]">
            {ERROR_TEXT[ev.error.code]?.[lang] ?? (tr ? 'Değerlendirme yarıda kaldı.' : 'The evaluation stopped.')}
            {' '}
            {tr ? 'Biten görevler kayıtlı.' : 'Finished tasks are kept.'}
          </p>
        </div>
      )}

      {onOpenResult && r && r.scored > 0 && (
        <button
          onClick={onOpenResult}
          className="self-end flex items-center gap-1 tabular-nums text-[10px] font-bold text-cyber-blue"
        >
          {tr ? 'Ayrıntılı sonuç' : 'Full result'}
          <ChevronRight size={12} />
        </button>
      )}
    </div>
  );
}
