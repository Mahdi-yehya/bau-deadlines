// Exam dates, read from doctors' announcements. Pure logic, so it can be unit-tested.
//
// BAU doctors write them in many ways: "Final Exam : Tuesday 22/12/2026 at 8h30",
// "Makeup Midterm Exam 2 : Wednesday 02/12/2026 at 12h", "the final is on 5 January at 10:00",
// "Quiz next Monday". Dates are day first (22/12), as in Lebanon. When a post has no date
// noodle can read, it isn't shown as an exam: a wrong date is worse than none.

export type FoundExam = { at: number; hasTime: boolean };

const EXAM_WORDS = /(^|[^a-z])(exams?|finals?|midterms?|mid-terms?|quiz(zes)?|tests?|make-?ups?)([^a-z]|$)|امتحان|اختبار/i;

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = '(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

type DateHit = { index: number; end: number; day: number; month: number; year?: number } | { index: number; end: number; weekday: number } | { index: number; end: number; offset: number };

const westernDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

function findDates(s: string): DateHit[] {
  const hits: DateHit[] = [];
  const add = (re: RegExp, make: (m: RegExpExecArray) => DateHit | null) => {
    for (const m of s.matchAll(re)) {
      const h = make(m as RegExpExecArray);
      if (h) hits.push(h);
    }
  };
  // 22/12/2026, 22-12, 2.1.2027 (day first)
  add(/(?<![\d/.:-])(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?(?![\d/:]|\.\d)/g, (m) => {
    const day = +m[1];
    const month = +m[2];
    if (day < 1 || day > 31 || month < 1 || month > 12) return null;
    const year = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : undefined;
    return { index: m.index, end: m.index + m[0].length, day, month, year };
  });
  // 22 December (2026), 5th Jan
  add(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}(?:,?\\s+(\\d{4}))?`, 'gi'), (m) => {
    const day = +m[1];
    if (day < 1 || day > 31) return null;
    return { index: m.index, end: m.index + m[0].length, day, month: MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, year: m[3] ? +m[3] : undefined };
  });
  // December 22(nd)(, 2026)
  add(new RegExp(`\\b${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4}))?`, 'gi'), (m) => {
    const day = +m[2];
    if (day < 1 || day > 31) return null;
    return { index: m.index, end: m.index + m[0].length, day, month: MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, year: m[3] ? +m[3] : undefined };
  });
  // tomorrow / today
  add(/\b(tomorrow|today|tonight)\b/gi, (m) => ({ index: m.index, end: m.index + m[0].length, offset: m[1].toLowerCase() === 'tomorrow' ? 1 : 0 }));
  // (next) Monday
  add(/\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/gi, (m) => ({ index: m.index, end: m.index + m[0].length, weekday: DAYS.indexOf(m[1].toLowerCase()) }));
  return hits.sort((a, b) => a.index - b.index);
}

/** "8h30", "12h", "8:30 am", "10 AM", "14:00". Near the date only, so course times like "(15:00-18:00)" elsewhere don't count. */
function findTime(s: string): { h: number; m: number } | null {
  const m =
    /(?<![\d:/])(\d{1,2})\s*h\s*(\d{2})?(?!\d)/i.exec(s) ??
    /(?<![\d/])(\d{1,2}):(\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i.exec(s) ??
    /(?<![\d/:])(\d{1,2})\s*(am|pm|a\.m\.|p\.m\.)/i.exec(s);
  if (!m) return null;
  let h = +m[1];
  const min = m[2] && /^\d+$/.test(m[2]) ? +m[2] : 0;
  const ampm = (m[3] ?? (m[2] && !/^\d+$/.test(m[2]) ? m[2] : '')).toLowerCase().replace(/\./g, '');
  if (h > 23 || min > 59) return null;
  if (ampm === 'pm' && h < 12) h += 12;
  else if (ampm === 'am' && h === 12) h = 0;
  else if (!ampm && h >= 1 && h <= 6) h += 12; // "at 2h" at a university means 2 PM
  return { h, m: min };
}

const startOfDay = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

function toDate(hit: DateHit, postedAt: number): Date | null {
  const posted = startOfDay(postedAt);
  if ('offset' in hit) return new Date(posted.getFullYear(), posted.getMonth(), posted.getDate() + hit.offset);
  if ('weekday' in hit) {
    // "on Tuesday": the next Tuesday after the post (never the day it was posted).
    const ahead = ((hit.weekday - posted.getDay() + 7) % 7) || 7;
    return new Date(posted.getFullYear(), posted.getMonth(), posted.getDate() + ahead);
  }
  let year = hit.year ?? posted.getFullYear();
  let d = new Date(year, hit.month - 1, hit.day);
  if (d.getMonth() !== hit.month - 1) return null; // 31/02
  // No year written and the date is well before the post: it means next year (posted in Dec, exam in Jan).
  if (!hit.year && d.getTime() < posted.getTime() - 7 * 86400_000) {
    year += 1;
    d = new Date(year, hit.month - 1, hit.day);
  }
  return d;
}

/**
 * The exam date in an announcement, or null. Looks in the title first, then the text.
 * A date written out (22/12, 22 December) beats a weekday or "tomorrow".
 */
export function findExam(title: string, text: string, postedAt: number): FoundExam | null {
  const t = westernDigits(title);
  const body = westernDigits(text);
  if (!EXAM_WORDS.test(t) && !EXAM_WORDS.test(body)) return null;
  for (const source of [t, body]) {
    const hits = findDates(source);
    const explicit = hits.find((h) => 'day' in h);
    const hit = explicit ?? hits[0];
    if (!hit) continue;
    const date = toDate(hit, postedAt);
    if (!date) continue;
    // The time is looked for right around the date: "22/12/2026 at 8h30", "8:30 on Tuesday".
    const near = source.slice(Math.max(0, hit.index - 25), hit.end + 40).replace(source.slice(hit.index, hit.end), ' ');
    const time = findTime(near);
    if (time) date.setHours(time.h, time.m, 0, 0);
    return { at: date.getTime(), hasTime: !!time };
  }
  return null;
}
