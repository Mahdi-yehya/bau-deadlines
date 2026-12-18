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

export type MaterialItem = CourseModule & {
  key: string;
  kind: 'new' | 'updated';
  at: number; // ms: when it appeared or was last changed
  read: boolean;
};

export type MaterialState = {
  checkedAt: number | null; // ms; null until the first check
  seenCourses: number[];
  seenModules: number[];
  items: MaterialItem[];
};

export const emptyMaterial: MaterialState = { checkedAt: null, seenCourses: [], seenModules: [], items: [] };

/**
 * Not "material": labels are headings on the course page, and forums are handled
 * separately (Moodle only says "new posts", not what they say).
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

  // Activities that were removed from Moodle disappear from the list too.
  const stillThere = new Set(modules.map((m) => String(m.cmid)));
  const items = [...byKey.values()]
    .filter((i) => stillThere.has(i.key) && now - i.at < KEEP_MS)
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_ITEMS);

  return {
    state: {
      checkedAt: now,
      seenCourses: [...new Set([...prev.seenCourses, ...modules.map((m) => m.courseId)])],
      seenModules: [...knownModules],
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
