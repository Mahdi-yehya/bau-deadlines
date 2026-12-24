// Works out what's new in your courses. Pure logic (no phone APIs), so it can be unit-tested.
//
// Moodle can't tell "new" from "edited" (both show up as a settings change), so noodle
// remembers which activities it has already seen. An activity it has never seen is new.
// The first check after login, and any course you just joined, are recorded silently,
// so you don't get 100 "new" items for things that were already there.

export type CourseModule = {
  cmid: number;
  courseId: number;
  courseName: string;
  name: string;
  modname: string; // resource, url, page, folder, assign, quiz…
  url: string;
};

/** A post in a course's Announcements forum (only staff can post there). */
export type Announcement = {
  id: number; // discussion id
  courseId: number;
  courseName: string;
  title: string;
  author: string;
  excerpt: string; // plain text, short
  postedAt: number; // ms
  url: string;
  /** The exam date written in the post, if noodle could read one (see src/today/exams.ts). */
  exam?: { at: number; hasTime: boolean };
  /** The whole post as Moodle sent it. Only passed along while checking, never saved in the list. */
  html?: string;
};

export type MaterialItem = CourseModule & {
  key: string;
  author?: string; // announcements only
  excerpt?: string; // announcements only
  exam?: { at: number; hasTime: boolean }; // announcements only
  kind: 'new' | 'updated';
  at: number; // ms: when it appeared or was last changed
  read: boolean;
};

export type MaterialState = {
  checkedAt: number | null; // ms; null until the first check
  courses: { id: number; name: string; ended?: true }[]; // every course you're in, from the last check
  seenCourses: number[];
  seenModules: number[];
  /** Announcement ids already seen. Missing on phones that checked before announcements existed. */
  seenPosts?: number[];
  items: MaterialItem[];
};

export const emptyMaterial: MaterialState = { checkedAt: null, courses: [], seenCourses: [], seenModules: [], seenPosts: [], items: [] };

export const ANNOUNCEMENT = 'announcement';

/**
 * Not "material": labels are headings on the course page, and forum activities themselves
 * are skipped (their Announcements posts come in separately, see `posts`).
 */
const SKIP = new Set(['label', 'forum']);

const KEEP_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_ITEMS = 200;

/**
 * Merge a fresh look at your courses into what noodle remembers.
 * `changedFiles`: activity id → time (ms) Moodle says its files changed.
 * Returns the new state and the items that just appeared (for the notification).
 */
export function mergeSnapshot(
  prev: MaterialState,
  modules: CourseModule[],
  changedFiles: Map<number, number>,
  now: number,
  /** Every course you're in, including ones with nothing posted yet. Defaults to the modules' courses. */
  courses?: MaterialState['courses'],
  /** Latest announcements. Undefined when they couldn't be fetched: keep what we had. */
  posts?: Announcement[],
  /** Courses that couldn't be read this time: keep what we know, and record them quietly later. */
  unchecked: ReadonlySet<number> = new Set(),
): { state: MaterialState; added: MaterialItem[] } {
  const firstCheck = prev.checkedAt === null;
  const knownCourses = new Set(prev.seenCourses);
  const knownModules = new Set(prev.seenModules);
  const byKey = new Map(prev.items.map((i) => [i.key, i]));
  const added: MaterialItem[] = [];

  for (const m of modules) {
    if (SKIP.has(m.modname)) continue;
    const key = String(m.cmid);
    const quiet = firstCheck || !knownCourses.has(m.courseId);

    if (!knownModules.has(m.cmid)) {
      knownModules.add(m.cmid);
      if (quiet) continue;
      const item: MaterialItem = { ...m, key, kind: 'new', at: changedFiles.get(m.cmid) ?? now, read: false };
      byKey.set(key, item);
      added.push(item);
      continue;
    }

    // Already known: only a real file change counts, and only if it's newer than what we have.
    const changedAt = changedFiles.get(m.cmid);
    const existing = byKey.get(key);
    if (!quiet && changedAt && prev.checkedAt !== null && changedAt > prev.checkedAt && (!existing || changedAt > existing.at)) {
      const item: MaterialItem = { ...m, key, kind: existing?.kind === 'new' && !existing.read ? 'new' : 'updated', at: changedAt, read: false };
      byKey.set(key, item);
      added.push(item);
    } else if (existing) {
      // Keep names and links current (doctors rename things).
      byKey.set(key, { ...existing, ...m, key, kind: existing.kind, at: existing.at, read: existing.read });
    }
  }

  // Announcements. Ones that were already there (first check, a course you just joined, or the
  // first check after announcements were added to noodle) are listed as already read.
  const knownPosts = new Set(prev.seenPosts ?? []);
  for (const p of posts ?? []) {
    const key = `post:${p.id}`;
    const fields = {
      cmid: 0,
      courseId: p.courseId,
      courseName: p.courseName,
      name: p.title,
      modname: ANNOUNCEMENT,
      url: p.url,
      author: p.author,
      excerpt: p.excerpt,
      exam: p.exam,
    };
    if (knownPosts.has(p.id)) {
      const existing = byKey.get(key);
      if (existing) byKey.set(key, { ...existing, ...fields }); // edited title or text
      continue;
    }
    knownPosts.add(p.id);
    const quiet = firstCheck || prev.seenPosts === undefined || !knownCourses.has(p.courseId);
    const item: MaterialItem = { ...fields, key, kind: 'new', at: p.postedAt, read: quiet };
    byKey.set(key, item);
    if (!quiet) added.push(item);
  }

  // Activities removed from Moodle disappear from the list too. (Announcements only come
  // as "the latest few", so they stay until they're 30 days old.)
  const stillThere = new Set(modules.map((m) => String(m.cmid)));
  const items = [...byKey.values()]
    .filter((i) => (i.modname === ANNOUNCEMENT || stillThere.has(i.key) || unchecked.has(i.courseId)) && now - i.at < KEEP_MS)
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_ITEMS);

  return {
    state: {
      checkedAt: now,
      courses: courses ?? [...new Map(modules.map((m) => [m.courseId, { id: m.courseId, name: m.courseName }])).values()],
      seenCourses: [...new Set([...prev.seenCourses, ...modules.map((m) => m.courseId), ...(courses ?? []).map((c) => c.id).filter((id) => !unchecked.has(id))])],
      seenModules: [...knownModules],
      seenPosts: posts === undefined ? prev.seenPosts : [...knownPosts],
      items,
    },
    added: added.sort((a, b) => b.at - a.at),
  };
}

export function markRead(state: MaterialState, keys?: string[]): MaterialState {
  const only = keys ? new Set(keys) : null;
  return { ...state, items: state.items.map((i) => (!only || only.has(i.key) ? { ...i, read: true } : i)) };
}

export function unreadCount(state: MaterialState): number {
  return state.items.filter((i) => !i.read).length;
}

// Grades. BAU doctors post midterm marks as a file or link named like "Grades Over 60",
// "Midterm 2 Grades" or "Grade /60", never in Moodle's gradebook. Only the name counts:
// an announcement's text often says "grades will be posted next week".
const GRADE_WORDS = /(^|[^a-z])(grades?|graded|marks|results|scores)([^a-z]|$)|علامات|العلامات|نتائج|النتائج|درجات/i;

/** True when a new item looks like posted grades. */
export function isGrade(item: { name: string }): boolean {
  return GRADE_WORDS.test(item.name);
}

/** Splits what a check found into grade posts (their own alert) and everything else. */
export function splitGrades(added: MaterialItem[]): { grades: MaterialItem[]; rest: MaterialItem[] } {
  const grades = added.filter(isGrade);
  return { grades, rest: added.filter((i) => !isGrade(i)) };
}

export type SummaryWords = {
  oneCourseTitle: (course: string) => string;
  manyCoursesTitle: (count: number, courses: number) => string;
  andMore: (names: string, more: number) => string;
  list: (names: string[]) => string;
};

/** One notification for everything found in one check, e.g. "New in General Physics". */
export function summarize(added: MaterialItem[], words: SummaryWords): { title: string; body: string } | null {
  if (!added.length) return null;
  const courses = [...new Set(added.map((i) => i.courseName))];
  const title = courses.length === 1 ? words.oneCourseTitle(courses[0]) : words.manyCoursesTitle(added.length, courses.length);
  const shown = added.slice(0, 2).map((i) => i.name);
  const more = added.length - shown.length;
  const body = more > 0 ? words.andMore(words.list(shown), more) : words.list(shown);
  return { title, body };
}

export type CourseCard = { id: number; name: string; unread: number; latestAt: number | null; ended?: true };

/**
 * The home screen's "Your courses" strip: courses with something unread first (latest
 * update first), then the rest by their most recent update, then the quiet ones by name.
 */
export function courseCards(state: MaterialState): CourseCard[] {
  const cards = state.courses.map((c) => {
    const items = state.items.filter((i) => i.courseId === c.id);
    return {
      id: c.id,
      name: c.name,
      ended: c.ended,
      unread: items.filter((i) => !i.read).length,
      latestAt: items.length ? Math.max(...items.map((i) => i.at)) : null,
    };
  });
  return cards.sort(
    (a, b) =>
      Number(b.unread > 0) - Number(a.unread > 0) ||
      Number(!!a.ended) - Number(!!b.ended) ||
      (b.latestAt ?? 0) - (a.latestAt ?? 0) ||
      a.name.localeCompare(b.name),
  );
}
