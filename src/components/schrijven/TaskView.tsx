// One writing task as in the exam booklet: the situation, the material (table, message, picture),
// the assignment and the e-mail window or text box the answer goes in (CLAUDE.md, 2026-12-28).
// Used by the writing exam (SchrijvenExams.tsx) and the task practice (SchrijfPractice.tsx).
import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle2, Image as ImageIcon, Maximize2, Minus, Square, X } from 'lucide-react';
import { countWords } from '../../store/useSchrijvenStore';
import type { SchrijfMaterial, SchrijfTask, SchrijfTaskType } from '../../types';
import { InlineGap, GrowingField } from './WritingFields';

type Lang = 'tr' | 'en';

export const TYPE_HINT: Record<SchrijfTaskType, { tr: string; en: string }> = {
  aanvullen: { tr: 'Cümleyi tamamla', en: 'Finish the sentence' },
  tussenvoegen: { tr: 'Araya cümle yaz', en: 'Write the missing sentence' },
  'korte-tekst': { tr: 'Kısa metin', en: 'Short text' },
  'middellange-tekst': { tr: 'Metin', en: 'Text' },
};

export const paragraphs = (s?: string) => (s ? s.split('\n').map((p) => p.trim()).filter(Boolean) : []);

// ── One task as in the booklet ────────────────────────────────────────────────

export function TaskView({ task, value, onChange, lang, onZoom, readOnly = false, source }: {
  task: SchrijfTask;
  value: string;
  onChange: (text: string) => void;
  lang: Lang;
  onZoom?: (url: string) => void;
  readOnly?: boolean;
  /** Practice: where the task comes from ("Proefexamen 3 · 2"), shown instead of its number. */
  source?: string;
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
          <p className="text-[11px] text-cyber-muted">{TYPE_HINT[task.type][lang]}{source ? ` · ${source}` : ''}</p>
          <h3 className="text-lg font-bold text-cyber-text leading-tight">{source ? task.title : `${task.nr}. ${task.title}`}</h3>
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
