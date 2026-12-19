// The text of a problem report. Pure logic, so it can be unit-tested.
// Only what the student typed and picked goes in, plus the app and phone version: never their
// name, courses, grades or Moodle token.

export type ReportInput = {
  topic: string;
  where?: string;
  text: string;
  app: string; // "1.0.0"
  phone: string; // "iOS 27.1"
};

export type ReportWords = { title: string; topic: string; where: string; app: string; phone: string };

/** Takes out anything that looks like a Moodle token, in case one was pasted in. */
export function withoutTokens(text: string): string {
  return text
    .replace(/((?:ws)?token=)[^\s&]+/gi, '$1[removed]')
    .replace(/\b[a-f0-9]{32,}\b/gi, '[removed]');
}

export function buildReport(r: ReportInput, w: ReportWords): string {
  return [
    w.title,
    `${w.topic}: ${r.topic}`,
    r.where ? `${w.where}: ${r.where}` : null,
    '',
    withoutTokens(r.text.trim()),
    '',
    `${w.app}: ${r.app}`,
    `${w.phone}: ${r.phone}`,
  ]
    .filter((l) => l !== null)
    .join('\n');
}
