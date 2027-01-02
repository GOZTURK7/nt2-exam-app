// A reading text as the booklet prints it: the grey line above (source), the title, headings,
// paragraphs with their number in the margin (texts whose questions say "alinea 3"), lists and a
// drawn figure. White paper in both themes, as the writing tasks (TaskView).
// After the exam a question's evidence ("alinea 3", "kopje ‘…’, laatste alinea") can be marked in
// the text: `evidenceRange` finds the blocks, `highlight` draws them.
import type { LezenBlock, LezenText } from '../../types';

const INK = 'text-[#111827]';

/** The blocks an evidence note points to; `item` is a list item. null = the whole text. */
export interface EvidenceRange { from: number; to: number; item?: number }

const ORD: Record<string, number> = {
  eerste: 1, tweede: 2, derde: 3, vierde: 4, vijfde: 5, zesde: 6, zevende: 7, achtste: 8, negende: 9, tiende: 10, elfde: 11, twaalfde: 12,
};

export const blockId = (text: LezenText, i: number) => `${text.id}-b${i}`;

export function evidenceRange(text: LezenText, evidence: string): EvidenceRange | null {
  const bs = text.blocks;
  const ps = bs.map((b, i) => (b.kind === 'p' ? i : -1)).filter((i) => i >= 0);
  const one = (i: number | undefined): EvidenceRange | null => (i === undefined || i < 0 ? null : { from: i, to: i });
  /** The blocks under a heading, up to the next heading of the same or a higher level. */
  const section = (h: number) => {
    const sub = bs[h].kind === 'h' && (bs[h] as { sub?: boolean }).sub;
    let end = h + 1;
    while (end < bs.length && !(bs[end].kind === 'h' && (sub || !(bs[end] as { sub?: boolean }).sub))) end++;
    return { from: h, to: end - 1 };
  };

  let m = evidence.match(/^alinea (\d+)/);
  if (m) return one(bs.findIndex((b) => b.kind === 'p' && b.nr === Number(m![1])));
  m = evidence.match(/^(\w+) alinea$/);
  if (m && ORD[m[1]]) return one(ps[ORD[m[1]] - 1]);
  m = evidence.match(/^(\w+) opsommingsteken/);
  if (m && ORD[m[1]]) {
    const li = bs.findIndex((b) => b.kind === 'list');
    return li < 0 ? null : { from: li, to: li, item: ORD[m[1]] - 1 };
  }
  if (/^laatste (alinea|twee zinnen)/.test(evidence)) return one(ps[ps.length - 1]);
  if (/^de grafiek/.test(evidence)) return one(bs.findIndex((b) => b.kind === 'figure'));
  m = evidence.match(/^(?:kopje|onder) ‘([^’]+)’(?:, (\w+) alinea)?(?: \((Stap \d+)[^)]*\))?/);
  if (m) {
    const h = bs.findIndex((b) => b.kind === 'h' && b.text === m![1]);
    if (h < 0) return null;
    const sec = section(h);
    const inSec = ps.filter((i) => i > sec.from && i <= sec.to);
    if (m[2] === 'laatste') return one(inSec[inSec.length - 1]);
    if (m[2] && ORD[m[2]]) return one(inSec[ORD[m[2]] - 1]);
    if (m[3]) return one(inSec.find((i) => (bs[i] as { text: string }).text.startsWith(m![3])));
    return sec;
  }
  return null;
}

export default function LezenTextView({ text, highlight }: { text: LezenText; highlight?: EvidenceRange | null }) {
  const numbered = text.blocks.some((b) => b.kind === 'p' && b.nr);
  return (
    <article className={`border border-[#9ca3af] bg-white shadow-sm px-4 py-4 min-[400px]:px-5 ${INK}`} lang="nl">
      <p className="text-[13px] italic leading-relaxed text-[#4b5563] mb-3">{text.intro}</p>
      <h3 className="text-[19px] font-bold leading-snug mb-3">{text.title}</h3>
      <div className="flex flex-col gap-3 text-[15px] leading-relaxed">
        {text.blocks.map((b, i) => {
          const on = !!highlight && i >= highlight.from && i <= highlight.to;
          const mark = on && highlight.item === undefined;
          return (
            <div
              key={i}
              id={blockId(text, i)}
              style={{ scrollMarginTop: 'calc(var(--hdr, 120px) + 12px)' }}
              className={`${b.kind === 'h' ? '-mb-2' : ''} ${mark ? 'bg-[#fff4dc] outline outline-2 outline-[#FCA434] outline-offset-4 rounded-sm' : ''}`}
            >
              <Block b={b} numbered={numbered} item={on ? highlight.item : undefined} />
            </div>
          );
        })}
      </div>
    </article>
  );
}

function Block({ b, numbered, item }: { b: LezenBlock; numbered: boolean; item?: number }) {
  switch (b.kind) {
    case 'h':
      return b.sub
        ? <h5 className={`text-[15px] font-bold ${numbered ? 'pl-7' : ''}`}>{b.text}</h5>
        : <h4 className={`text-[16px] font-bold mt-1 ${numbered ? 'pl-7' : ''}`}>{b.text}</h4>;
    case 'p':
      if (!numbered) return <p>{b.text}</p>;
      return (
        <div className="grid grid-cols-[1.75rem_1fr]">
          <span aria-hidden="true" className="tabular-nums text-[13px] font-bold text-[#6b7280] pt-[1px]">{b.nr ?? ''}</span>
          <p>{b.nr && <span className="sr-only">Alinea {b.nr}. </span>}{b.text}</p>
        </div>
      );
    case 'list':
      return (
        <ul className={`flex flex-col gap-2 list-disc pl-5 ${numbered ? 'ml-7' : ''}`}>
          {b.items.map((it, i) => (
            <li key={i} className={i === item ? 'bg-[#fff4dc] outline outline-2 outline-[#FCA434] outline-offset-4 rounded-sm' : ''}>{it}</li>
          ))}
        </ul>
      );
    case 'figure':
      return <Figure b={b} />;
  }
}

/**
 * The figures a text can carry, drawn here so their words stay exact and fit a phone. The words
 * are HTML under the drawing, so they keep their size (at least 12 px) on a narrow screen.
 */
function Figure({ b }: { b: Extract<LezenBlock, { kind: 'figure' }> }) {
  if (b.figure !== 'inverted-u') return null;
  const L = b.labels;
  // Plot area: x 44–304 of 320, three equal zones (44–131, 131–217, 217–304). The curve rises,
  // peaks in the middle and falls again.
  return (
    <figure className="my-1 border border-[#d1d5db] px-2 pt-2 pb-2">
      <figcaption className="text-[14px] font-bold text-center mb-1">{b.title}</figcaption>
      <svg viewBox="0 0 320 158" className="w-full h-auto" role="img"
        aria-label={`${b.title}: ${L.y} (verticaal) tegen ${L.x} (horizontaal). ${L.left}: lage ${L.y.toLowerCase()}. ${L.middle}: hoogste ${L.y.toLowerCase()}. ${L.right}: lage ${L.y.toLowerCase()}.`}>
        <line x1={131} x2={131} y1={16} y2={150} stroke="#d1d5db" strokeDasharray="4 4" />
        <line x1={217} x2={217} y1={16} y2={150} stroke="#d1d5db" strokeDasharray="4 4" />
        <line x1={44} x2={44} y1={150} y2={10} stroke="#111827" strokeWidth={1.5} />
        <path d="M44,6 L40,14 L48,14 Z" fill="#111827" />
        <line x1={44} x2={310} y1={150} y2={150} stroke="#111827" strokeWidth={1.5} />
        <path d="M314,150 L306,146 L306,154 Z" fill="#111827" />
        <path d="M52,142 C112,6 236,6 296,142" fill="none" stroke="#111827" strokeWidth={2.5} strokeLinecap="round" />
        <text x={18} y={80} fontSize={16} fontWeight={700} fill="#111827" textAnchor="middle" transform="rotate(-90 18 80)">{L.y}</text>
      </svg>
      <div aria-hidden="true" className="grid grid-cols-3 text-center text-[12px] leading-tight text-[#374151] mt-1" style={{ paddingLeft: '13.75%', paddingRight: '5%' }}>
        <span className="px-0.5">{L.left}</span>
        <span className="px-0.5">{L.middle}</span>
        <span className="px-0.5">{L.right}</span>
      </div>
      <p aria-hidden="true" className="text-right text-[12px] font-bold mt-1">{L.x} →</p>
    </figure>
  );
}
