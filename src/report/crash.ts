// What a crash report says. Pure logic, so it can be unit-tested.
// Error messages are written by code, not by the student, so they can quote anything: links are
// cut to the site and tokens are taken out. The student still sees the whole text before it's sent.

import { withoutTokens } from './report.ts';

export type CrashInput = {
  error: unknown;
  /** The route pattern, "course/[id]": never the course itself. */
  screen?: string;
  app: string; // "1.0.0"
  /** Which published version, to find the line that broke. */
  update?: string;
  phone: string; // "iOS 27.1"
};

export type CrashWords = { title: string; screen: string; error: string; app: string; update: string; phone: string };

const MAX_MESSAGE = 300;
const MAX_LINES = 6;

const clean = (text: string) => withoutTokens(text.replace(/\b([a-z][a-z0-9+.-]*:\/\/[^\s/?#)]+)[^\s)]*/gi, '$1/…'));

/** Where in the code it happened: function names and positions, without file paths. */
function places(stack: string): string[] {
  return stack
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^at |@/.test(l) && /:\d+:\d+/.test(l))
    .slice(0, MAX_LINES)
    .map((l) => {
      const name = /^(?:at )?([^\s(@]+)/.exec(l)?.[1] ?? '?';
      const at = /:(\d+:\d+)\)?$/.exec(l)?.[1] ?? '';
      return `${/[/:]/.test(name) ? '?' : name} ${at}`.trim();
    });
}

export function buildCrashReport(r: CrashInput, w: CrashWords): string {
  const e = r.error instanceof Error ? r.error : new Error(String(r.error));
  return [
    w.title,
    r.screen ? `${w.screen}: ${r.screen}` : null,
    `${w.error}: ${clean(`${e.name}: ${e.message}`).slice(0, MAX_MESSAGE)}`,
    ...places(e.stack ?? ''),
    '',
    `${w.app}: ${r.app}`,
    r.update ? `${w.update}: ${r.update}` : null,
    `${w.phone}: ${r.phone}`,
  ]
    .filter((l) => l !== null)
    .join('\n');
}
