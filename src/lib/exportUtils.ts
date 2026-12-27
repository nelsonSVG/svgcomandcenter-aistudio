// Origen: AI Studio · Gemini · 2026-12-27 · exportación real a CSV compatible con Excel y archivos .ics de calendario

function escapeCsv(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadExcelCsv(filename: string, headers: string[], rows: Array<Array<unknown>>) {
  // BOM UTF-8 para que Microsoft Excel / LibreOffice lean tildes y ñ correctamente
  const bom = '\uFEFF';
  const lines = [headers.map(escapeCsv).join(';'), ...rows.map((r) => r.map(escapeCsv).join(';'))];
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function formatIcsDate(isoDate: string): string {
  return isoDate.replace(/-/g, '');
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function downloadCalendarIcs(
  filename: string,
  events: Array<{ uid: string; title: string; date: string; description?: string }>,
) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SVG Visual//SVG OS//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];
  for (const ev of events) {
    const start = formatIcsDate(ev.date);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeIcs(ev.uid)}@svgos.local`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${start}`,
      `SUMMARY:${escapeIcs(ev.title)}`,
      ev.description ? `DESCRIPTION:${escapeIcs(ev.description)}` : '',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  const content = lines.filter(Boolean).join('\r\n');
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
