export function csv(rows, fields) {
  const escape = value => {
    const s = value === undefined || value === null ? '' : String(value);
    return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return [fields.map(escape).join(','), ...rows.map(row => fields.map(f => escape(row[f])).join(','))].join('\r\n') + '\r\n';
}
