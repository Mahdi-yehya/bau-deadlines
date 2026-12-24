// "From your doctors": what the AI found in announcements, and what the student decided about it.
// Pure logic (no phone APIs), so it can be unit-tested. The rules that matter:
// - posted grades and lists of students are never sent, and numbers, emails and links are taken out;
// - the quote always comes from the post on this phone, never from the AI;
// - nothing becomes a reminder until the student adds it.

import { isGrade } from '../material/inbox.ts';
import { htmlToBlocks } from '../utils/decodeEntities.ts';

const DAY = 86400_000;

export type DoctorKind = 'exam' | 'quiz' | 'deadline' | 'cancelled' | 'change' | 'bring';
const KINDS: readonly DoctorKind[] = ['exam', 'quiz', 'deadline', 'cancelled', 'change', 'bring'];

export type DoctorItem = {
  id: string;
  kind: DoctorKind;
  title: string;
  details: string | null;
  date: string | null; // "2027-01-05"
  time: string | null; // "10:00"
  quote: string; // the doctor's own words
  /** The quote names a different weekday than the date: don't offer a reminder. */
  unsure?: true;
  status: 'new' | 'added' | 'hidden';
  /** The post was edited after this reminder was added, and no longer says the same. */
  changed?: true;
};

export type ReadPost = { hash: string; courseId: number; courseName: string; postedAt: number; items: DoctorItem[] };

export type DoctorsState = {
  /** The student said yes to sending new announcements to the AI. Off until then. */
  on: boolean;
  /** They answered the question in the setup, either way. */
  asked: boolean;
  posts: Record<string, ReadPost>;
};

export const emptyDoctors: DoctorsState = { on: false, asked: false, posts: {} };

/** An announcement as it came from Moodle. */
export type FullPost = { id: number; courseId: number; courseName: string; title: string; html: string; postedAt: number };

// --- What gets sent --------------------------------------------------------------------------

// The server refuses anything longer (server/src/read.ts).
const MAX_LINES = 40;
const MAX_LINE = 300;
const MAX_COURSE = 160;
export const POSTS_AT_ONCE = 5;
const POSTS_PER_CHECK = 10;
const READ_FOR_DAYS = 14;

/** The title, then the text cut into sentences. */
export function linesOf(title: string, html: string): string[] {
  const text = htmlToBlocks(html).paragraphs.flatMap((p) => p.split('\n')).flatMap((l) => l.split(/(?<=[.!?؟])\s+(?=\S)/));
  return [title, ...text]
    .map((l) => l.replace(/^•\s*/, '').trim())
    .filter((l, i) => l || i === 0)
    .slice(0, MAX_LINES)
    .map((l) => (l.length > MAX_LINE ? `${l.slice(0, MAX_LINE - 1)}…` : l));
}

/** Student numbers, or line after line of just names: a list of students, so it stays on the phone. */
export function looksLikeStudentList(lines: string[]): boolean {
  const ids = lines.join('\n').match(/(?<!\d)\d{6,}(?!\d)/g)?.length ?? 0;
  const names = lines.slice(1).filter((l) => /^[\d.)\-\s]*\p{L}[\p{L}'’-]+(\s+\p{L}[\p{L}'’.-]*){1,4}$/u.test(l)).length;
  return ids >= 3 || names >= 5;
}

/** Takes out what the AI doesn't need: emails, links, phone and student numbers. */
export function redact(line: string): string {
  return line
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[link]')
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]')
    .replace(/(?<![\d/.:-])(?:\+?961[ -]?)?\d{1,2}[ /-]?\d{3}[ -]?\d{3}(?![\d/])/g, '[number]')
    .replace(/(?<!\d)\d{6,}(?!\d)/g, '[number]');
}

/** Short fingerprint, only to notice that a doctor edited a post. */
function hashOf(lines: string[]): string {
  let h = 5381;
  for (const ch of lines.join('\n')) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
  return h.toString(36);
}

export type ToRead = { post: FullPost; lines: string[]; hash: string };

/** The posts worth asking about, newest first: recent, not read yet (or edited since), and nothing private. */
export function postsToRead(state: DoctorsState, posts: FullPost[], now: number): ToRead[] {
  return posts
    .filter((p) => p.postedAt > now - READ_FOR_DAYS * DAY && p.postedAt < now + DAY / 2 && !isGrade({ name: p.title }))
    .map((post) => {
      const lines = linesOf(post.title, post.html);
      return { post, lines, hash: hashOf(lines) };
    })
    .filter((r) => state.posts[r.post.id]?.hash !== r.hash && !looksLikeStudentList(r.lines))
    .sort((a, b) => b.post.postedAt - a.post.postedAt)
    .slice(0, POSTS_PER_CHECK);
}

export const toRequest = (list: ToRead[]) => ({
  posts: list.map(({ post, lines }) => ({ id: post.id, course: post.courseName.slice(0, MAX_COURSE), postedAt: post.postedAt, lines: lines.map(redact) })),
});

// --- What comes back -------------------------------------------------------------------------

const WEEKDAYS: RegExp[] = [
  /\bsun(day)?\b|الأحد|الاحد|\bdimanche\b/i,
  /\bmon(day)?\b|الاثنين|الإثنين|\blundi\b/i,
  /\btue(s|sday)?\b|الثلاثاء|\bmardi\b/i,
  /\bwed(nesday)?\b|الأربعاء|الاربعاء|\bmercredi\b/i,
  /\bthu(rs|rsday)?\b|الخميس|\bjeudi\b/i,
  /\bfri(day)?\b|الجمعة|\bvendredi\b/i,
  /\bsat(urday)?\b|السبت|\bsamedi\b/i,
];

/** True when the quote names weekdays and the date is on none of them. */
export function weekdayClash(quote: string, date: string): boolean {
  const named = WEEKDAYS.flatMap((re, i) => (re.test(quote) ? [i] : []));
  return named.length > 0 && !named.includes(dayStart(date).getDay());
}

function dayStart(date: string): Date {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** When it happens; the start of the day when no time was given. */
export function startsAt(item: { date: string | null; time: string | null }): number | null {
  if (!item.date) return null;
  const d = dayStart(item.date);
  if (item.time) d.setHours(...(item.time.split(':').map(Number) as [number, number]));
  return d.getTime();
}

type Raw = { kind?: unknown; title?: unknown; details?: unknown; date?: unknown; time?: unknown; line?: unknown };

function toItem(raw: Raw, read: ToRead, index: number): DoctorItem | null {
  const kind = KINDS.find((k) => k === raw.kind);
  const quote = typeof raw.line === 'number' ? read.lines[raw.line] : undefined;
  if (!kind || !quote || typeof raw.title !== 'string' || !raw.title) return null;
  const date = typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : null;
  return {
    id: `${read.post.id}:${read.hash}:${index}`,
    kind,
    title: raw.title,
    details: typeof raw.details === 'string' && raw.details ? raw.details : null,
    date,
    time: date && typeof raw.time === 'string' && /^\d{2}:\d{2}$/.test(raw.time) ? raw.time : null,
    quote,
    ...(date && weekdayClash(quote, date) ? { unsure: true as const } : {}),
    status: 'new',
  };
}

const same = (a: DoctorItem, b: DoctorItem) => a.kind === b.kind && a.date === b.date && a.time === b.time;

/**
 * Saves what the AI found in one post. When the doctor edited a post noodle had read, what still
 * says the same keeps the student's choice; a reminder that no longer matches stays, marked as changed.
 */
export function saveReading(state: DoctorsState, read: ToRead, raw: unknown): DoctorsState {
  const { post, hash } = read;
  const before = state.posts[post.id]?.items ?? [];
  const found = (Array.isArray(raw) ? raw : []).map((r, i) => (r && typeof r === 'object' ? toItem(r as Raw, read, i) : null)).filter((i) => i !== null);
  const taken = new Set<string>();
  const items = found.map((i) => {
    const old = before.find((b) => !taken.has(b.id) && !b.changed && same(b, i));
    if (!old) return i;
    taken.add(old.id);
    return { ...i, id: old.id, status: old.status };
  });
  const stale = before.filter((b) => b.status === 'added' && !taken.has(b.id)).map((b) => ({ ...b, changed: true as const }));
  return {
    ...state,
    posts: { ...state.posts, [post.id]: { hash, courseId: post.courseId, courseName: post.courseName, postedAt: post.postedAt, items: [...items, ...stale] } },
  };
}

export function setStatus(state: DoctorsState, id: string, status: DoctorItem['status']): DoctorsState {
  const posts = Object.fromEntries(
    Object.entries(state.posts).map(([k, p]) => [k, p.items.some((i) => i.id === id) ? { ...p, items: p.items.map((i) => (i.id === id ? { ...i, status } : i)) } : p]),
  );
  return { ...state, posts };
}

/** Forgets old posts, but not one with something still to come. */
export function tidy(state: DoctorsState, now: number): DoctorsState {
  const keep = Object.entries(state.posts).filter(([, p]) => p.postedAt > now - 30 * DAY || p.items.some((i) => (startsAt(i) ?? 0) > now - DAY));
  return { ...state, posts: Object.fromEntries(keep) };
}

// --- What Today shows ------------------------------------------------------------------------

export type DoctorNote = DoctorItem & { postId: number; courseId: number; courseName: string; at: number | null };

const NO_DATE_DAYS = 7;
const today = (now: number) => new Date(now).setHours(0, 0, 0, 0);
/** A 12:00 AM deadline on Moodle belongs to the evening before. */
const dueDay = (dueAt: number) => today(dueAt * 1000 - 1);

/**
 * Everything still to come, soonest first, then what has no date. Hidden ones are left out, and so
 * is a hand-in Moodle already lists that day, because that has its own card and reminders.
 */
export function notesFor(state: DoctorsState, deadlines: { courseId: number; dueAt: number }[], now: number): DoctorNote[] {
  const start = today(now);
  const onMoodle = new Set(deadlines.map((d) => `${d.courseId}:${dueDay(d.dueAt)}`));
  return Object.entries(state.posts)
    .flatMap(([postId, p]) => p.items.map((i): DoctorNote & { postedAt: number } => ({ ...i, postId: Number(postId), courseId: p.courseId, courseName: p.courseName, at: startsAt(i), postedAt: p.postedAt })))
    .filter((n) => n.status !== 'hidden')
    .filter((n) => (n.at === null ? n.postedAt > now - NO_DATE_DAYS * DAY : n.at >= start))
    .filter((n) => n.status === 'added' || n.kind !== 'deadline' || n.at === null || !onMoodle.has(`${n.courseId}:${today(n.at)}`))
    .sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity) || b.postedAt - a.postedAt)
    .map(({ postedAt: _, ...n }) => n);
}

/** Leaves out exams that already have a note for the same course and day. */
export function withoutNoted<T extends { courseId: number; at: number }>(exams: T[], notes: DoctorNote[]): T[] {
  const noted = new Set(notes.flatMap((n) => (n.kind === 'exam' && n.at !== null ? [`${n.courseId}:${today(n.at)}`] : [])));
  return exams.filter((e) => !noted.has(`${e.courseId}:${today(e.at)}`));
}

// --- Reminders -------------------------------------------------------------------------------

const EARLIEST_HOUR = 7;
const THREE_HOURS = 3 * 3600_000;
const LEAD = 60_000;

/**
 * When noodle reminds you: 8 PM the day before, and once on the day (3 hours before, but not
 * before 7 AM; at 7 AM when no time was given). Times that already passed are left out.
 */
export function reminderTimes(item: { date: string | null; time: string | null }, now: number): number[] {
  const at = startsAt(item);
  if (at === null) return [];
  const eve = dayStart(item.date!);
  eve.setDate(eve.getDate() - 1);
  eve.setHours(20);
  const morning = dayStart(item.date!).setHours(EARLIEST_HOUR);
  const onDay = item.time ? Math.max(morning, at - THREE_HOURS) : morning;
  return [eve.getTime(), onDay].filter((t) => t > now + LEAD && (!item.time || t < at));
}

export type DoctorWords = { tomorrow: (title: string) => string; today: (title: string) => string; body: (course: string, time: string | null, details: string | null) => string; am: string; pm: string };

export function clockText(time: string, w: { am: string; pm: string }): string {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? w.am : w.pm}`;
}

/** Only what the student added. */
export function planDoctorReminders(state: DoctorsState, now: number, w: DoctorWords) {
  return Object.values(state.posts).flatMap((p) =>
    p.items
      .filter((i) => i.status === 'added')
      .flatMap((i) =>
        reminderTimes(i, now).map((fireAt) => ({
          id: `doctor:${i.id}:${fireAt}`,
          fireAt,
          title: (today(fireAt) === dayStart(i.date!).getTime() ? w.today : w.tomorrow)(i.title),
          body: w.body(p.courseName, i.time && clockText(i.time, w), i.details),
          data: { screen: 'new', courseId: p.courseId },
        })),
      ),
  );
}
