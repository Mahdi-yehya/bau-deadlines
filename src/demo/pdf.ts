/** A one-page PDF made on the phone, so files in the demo open without a server. Plain English text only. */
export function samplePdf(title: string, lines: string[]): string {
  const safe = (s: string) => s.replace(/[^\x20-\x7e]/g, ' ').replace(/[\\()]/g, '\\$&');
  const text = [
    'BT /F1 20 Tf 56 770 Td',
    `(${safe(title)}) Tj`,
    '/F1 12 Tf 0 -36 Td 20 TL',
    ...lines.map((l) => `(${safe(l)}) Tj T*`),
    'ET',
  ].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const starts = objects.map((o, i) => {
    const at = pdf.length;
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const table = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += starts.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('');
  return `${pdf}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`;
}
