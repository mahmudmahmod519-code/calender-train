/** Build a CSV document with RFC-4180 style quoting (mirrors the old NestJS export). */
export function buildCsv(headers: string[], rows: unknown[][]): string {
  const escape = (val: unknown): string => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };
  const headerLine = headers.map(escape).join(',');
  const bodyLines = rows.map((row) => row.map(escape).join(',')).join('\n');
  return headerLine + '\n' + bodyLines;
}

export const EXPORT_HEADERS = [
  'No.',
  'Player Name',
  'Days Count',
  'Price',
  'Paid At',
  'Notes',
  'Created At',
];