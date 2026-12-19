// What the Today screen shows besides deadlines. Pure logic, so it can be unit-tested.

import { ANNOUNCEMENT, isGrade, type MaterialItem } from '../material/inbox.ts';

const DAY = 86400_000;
const EXAMS_AHEAD_DAYS = 45;
const GRADES_FOR_DAYS = 7;

export type Exam = {
  key: string;
  postId: number;
  courseId: number;
  courseName: string;
  title: string; // the announcement's title, e.g. "Final Exam : Tuesday 22/12/2026 at 8h30"
  author?: string;
  at: number;
  hasTime: boolean;
};

const startOfDay = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};

/** Whole days from today to that day: 0 today, 1 tomorrow. */
export function daysUntil(at: number, now: number): number {
  return Math.round((startOfDay(at) - startOfDay(now)) / DAY);
}

/**
 * Exams from today up to 45 days ahead, soonest first. When several posts in one course
 * name the same day (a reminder after the first post), only the newest post is kept.
 */
export function upcomingExams(items: MaterialItem[], now: number): Exam[] {
  const today = startOfDay(now);
  const byCourseDay = new Map<string, { exam: Exam; postedAt: number }>();
  for (const i of items) {
    if (i.modname !== ANNOUNCEMENT || !i.exam) continue;
    const { at, hasTime } = i.exam;
    if (at < today || at > today + EXAMS_AHEAD_DAYS * DAY) continue;
    const slot = `${i.courseId}:${startOfDay(at)}`;
    const prev = byCourseDay.get(slot);
    if (prev && prev.postedAt >= i.at) continue;
    byCourseDay.set(slot, {
      postedAt: i.at,
      exam: { key: i.key, postId: Number(i.key.replace('post:', '')), courseId: i.courseId, courseName: i.courseName, title: i.name, author: i.author, at, hasTime },
    });
  }
  return [...byCourseDay.values()].map((v) => v.exam).sort((a, b) => a.at - b.at);
}

/** Grade posts from the last 7 days, newest first (unread ones before read ones). */
export function recentGrades(items: MaterialItem[], now: number): MaterialItem[] {
  return items
    .filter((i) => isGrade(i) && now - i.at < GRADES_FOR_DAYS * DAY)
    .sort((a, b) => Number(a.read) - Number(b.read) || b.at - a.at);
}

/** How the walking n feels. 'thinking' is only used in the chat. */
export type Mood = 'hello' | 'thinking' | 'happy' | 'worried' | 'asleep';

export type NoodleWords = {
  exams: (n: number) => string;
  due: (n: number) => string;
  moreDue: (n: number) => string;
  tonight: (due: string) => string;
  today: (due: string) => string;
  then: (first: string, things: string[]) => string;
  only: (first: string) => string;
  week: (things: string[]) => string;
  grades: (courses: string[]) => string;
  clear: string;
  offerPlan: string;
  offerAhead: string;
};

export type NoodleWeek = {
  exams: Exam[];
  grades: MaterialItem[];
  /** Deadlines in the next week, today's included. */
  dueThisWeek: number;
  dueToday: number;
  /** Everything due today is due at midnight. */
  allAtMidnight: boolean;
};

/**
 * What noodle says on the Today screen, and the mood that goes with it. The most pressing thing
 * wins: something due today (worried), then new grades (happy), then nothing at all (asleep).
 */
export function noodleSays(week: NoodleWeek, now: number, w: NoodleWords): { mood: Mood; line: string } {
  const { dueToday, dueThisWeek } = week;
  const exams = week.exams.filter((e) => daysUntil(e.at, now) < 7).length;
  const gradeCourses = [...new Set(week.grades.filter((g) => !g.read).map((g) => g.courseName))];

  if (dueToday > 0) {
    const first = (week.allAtMidnight ? w.tonight : w.today)(w.due(dueToday));
    const rest = dueThisWeek - dueToday;
    const things = [...(exams ? [w.exams(exams)] : []), ...(rest > 0 ? [w.moreDue(rest)] : [])];
    return { mood: 'worried', line: things.length ? w.then(first, things) : w.only(first) };
  }

  const things = [...(exams ? [w.exams(exams)] : []), ...(dueThisWeek ? [w.due(dueThisWeek)] : [])];
  const thisWeek = things.length ? w.week(things) : w.clear;
  if (gradeCourses.length) return { mood: 'happy', line: `${w.grades(gradeCourses)} ${thisWeek}` };
  if (things.length) return { mood: 'hello', line: `${thisWeek} ${w.offerPlan}` };
  return { mood: 'asleep', line: `${thisWeek} ${w.offerAhead}` };
}
