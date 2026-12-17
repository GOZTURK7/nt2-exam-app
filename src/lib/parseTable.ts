// Turns a task's plain-text tableData into a renderable shape (see TaskTable.tsx).

export type Parsed =
  | { kind: 'grid'; title?: string; head: string[]; rows: string[][] }
  | { kind: 'labelled'; title?: string; items: { label: string; text: string }[] }
  | { kind: 'lines'; lines: string[] };

const TREND = /^(.+?):\s*(.+?)\s*\((\d{4})\)\s*→\s*(.+?)\s*\((\d{4})\)$/;

export function parseTable(raw: string): Parsed {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);

  if (lines.every((l) => l.startsWith('|'))) {
    const cells = (l: string) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const rows = lines.filter((l) => !/^\|?[\s:|-]+\|?$/.test(l)).map(cells);
    return { kind: 'grid', head: rows[0] ?? [], rows: rows.slice(1) };
  }

  const title = lines[0]?.endsWith(':') ? lines[0].slice(0, -1) : undefined;
  const body = title ? lines.slice(1) : lines;

  const trends = body.map((l) => l.match(TREND));
  if (body.length > 0 && trends.every(Boolean)) {
    const [, , , y1, , y2] = trends[0]!;
    return {
      kind: 'grid',
      title,
      head: ['', y1, y2],
      rows: trends.map((m) => [m![1], m![2], m![4]]),
    };
  }

  if (body.length > 0 && body.every((l) => l.includes(': '))) {
    return {
      kind: 'labelled',
      title,
      items: body.map((l) => {
        const i = l.indexOf(': ');
        return { label: l.slice(0, i), text: l.slice(i + 2) };
      }),
    };
  }

  return { kind: 'lines', lines };
}
