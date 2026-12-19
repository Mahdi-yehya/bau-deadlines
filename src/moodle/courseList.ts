import { htmlToText } from '../utils/decodeEntities.ts';

// The courses Moodle says you're in, made safe to show. Pure logic, so it can be unit-tested.

export type RawCourse = { id: number; fullname?: string; displayname?: string; shortname?: string; enddate?: number };

export type CourseRef = {
  id: number;
  name: string;
  /** Its end date on Moodle is well past: an earlier semester. Missing when it's current or Moodle doesn't say. */
  ended?: true;
};

const DAY = 86_400_000;
// Courses run late, so an end date only counts after two weeks.
const ENDED_AFTER = 14 * DAY;
// noodle keeps looking for new material long after that, in case the date on Moodle is wrong.
const STOP_CHECKING_AFTER = 120 * DAY;

const daysPast = (c: RawCourse, now: number, limit: number) => !!c.enddate && now - c.enddate * 1000 > limit;

/** A readable course name: no HTML or double spaces, and never empty. */
export function courseNameOf(c: RawCourse): string {
  return htmlToText(c.fullname) || htmlToText(c.displayname) || htmlToText(c.shortname) || `Course ${c.id}`;
}

export function toCourseRef(c: RawCourse, now: number): CourseRef {
  const ref: CourseRef = { id: c.id, name: courseNameOf(c) };
  return daysPast(c, now, ENDED_AFTER) ? { ...ref, ended: true } : ref;
}

/** False for courses that ended months ago: they stay listed, but aren't checked for new material. */
export const worthChecking = (c: RawCourse, now: number): boolean => !daysPast(c, now, STOP_CHECKING_AFTER);
