// Renders a task's tableData as exam material (a light "paper" card, like the task pictures).
// tableData comes in three plain-text shapes; parseTable() recognises them:
//   1. Markdown table           "| Kwartaal | 2023–2024 | …"            → grid
//   2. Trend lines (+ title)    "Sociale media: 5% (2014) → 40% (2024)" → grid with year columns
//   3. Labelled lines           "Optie A: Extra medewerkers …"          → labelled blocks
// Anything else is shown line by line. Parsing lives in src/lib/parseTable.ts.
import { parseTable } from '../../lib/parseTable';

export default function TaskTable({ data, compact = false }: { data: string; compact?: boolean }) {
  const t = parseTable(data);
  const text = compact ? 'text-xs' : 'text-sm';

  return (
    <div className={`rounded-xl border border-slate-300 bg-[#fbfaf7] text-slate-800 shadow-sm overflow-hidden ${text}`}>
      {'title' in t && t.title && (
        <p className="px-4 py-2 font-semibold bg-slate-100 border-b border-slate-300">{t.title}</p>
      )}

      {t.kind === 'grid' && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-200/70">
                {t.head.map((h, i) => (
                  <th
                    key={i}
                    className={`px-3 py-2 font-semibold border-b border-slate-300 ${i === 0 ? 'text-left' : 'text-right'}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 ? 'bg-slate-50' : ''}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={`px-3 py-1.5 border-b border-slate-200 ${
                        ci === 0 ? 'text-left' : 'text-right tabular-nums'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {t.kind === 'labelled' && (
        <div className="flex flex-col divide-y divide-slate-200">
          {t.items.map((item, i) => (
            <div key={i} className="px-4 py-2.5">
              <p className="font-semibold text-slate-900">{item.label}</p>
              <p className="leading-snug text-slate-700">{item.text}</p>
            </div>
          ))}
        </div>
      )}

      {t.kind === 'lines' && (
        <div className="px-4 py-2.5 flex flex-col gap-1">
          {t.lines.map((l, i) => (
            <p key={i} className="leading-snug">{l}</p>
          ))}
        </div>
      )}
    </div>
  );
}
