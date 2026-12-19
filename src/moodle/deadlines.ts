import { MOODLE_URL } from '../config';
import { decodeEntities } from '../utils/decodeEntities';
import { callMoodle } from './api';
import { courseNameOf, type RawCourse } from './courseList';

export type Deadline = {
  key: string; // stable id, e.g. "assign:42", used for "mark as done"
  courseId: number;
  courseName: string;
  title: string;
  dueAt: number; // seconds since 1970, as Moodle sends it
  /** The activity's id in its course, to open it inside noodle (missing in copies saved before). */
  cmid?: number;
  url: string;
};

type AssignResponse = {
  courses: { id: number; fullname: string; assignments: { id: number; cmid: number; name: string; duedate: number }[] }[];
};
type ActionEvents = {
  events: {
    id: number;
    name: string;
    activityname?: string;
    modulename?: string;
    instance?: number;
    timesort: number;
    url?: string;
    course?: { id: number; fullname: string };
  }[];
};

/**
 * Everything due from now on, soonest first.
 * Assignments come from mod_assign_get_assignments (complete list, even after you submit).
 * Other activities with a deadline (quizzes, forums with due dates…) come from the
 * calendar's action events, which is how BAU's 8:00 AM "announcement" showed up.
 */
export async function fetchDeadlines(token: string, userId: number): Promise<Deadline[]> {
  const nowSec = Math.floor(Date.now() / 1000);
  const courses = await callMoodle<RawCourse[]>(token, 'core_enrol_get_users_courses', { userid: userId });

  const courseParams: Record<string, number> = {};
  courses.forEach((c, i) => (courseParams[`courseids[${i}]`] = c.id));

  const [assignData, eventData] = await Promise.all([
    courses.length ? callMoodle<AssignResponse>(token, 'mod_assign_get_assignments', courseParams) : Promise.resolve({ courses: [] }),
    callMoodle<ActionEvents>(token, 'core_calendar_get_action_events_by_timesort', {
      timesortfrom: nowSec,
      limitnum: 50,
    }).catch(() => ({ events: [] })), // optional extra source: never block the list on it
  ]);

  const byKey = new Map<string, Deadline>();

  for (const course of assignData.courses ?? []) {
    for (const a of course.assignments ?? []) {
      if (!a.duedate || a.duedate <= nowSec) continue;
      byKey.set(`assign:${a.id}`, {
        key: `assign:${a.id}`,
        courseId: course.id,
        courseName: courseNameOf(course),
        title: decodeEntities(a.name),
        dueAt: a.duedate,
        cmid: a.cmid,
        url: `${MOODLE_URL}/mod/assign/view.php?id=${a.cmid}`,
      });
    }
  }

  for (const e of eventData.events ?? []) {
    if (e.timesort <= nowSec) continue;
    const key = e.modulename && e.instance ? `${e.modulename}:${e.instance}` : `event:${e.id}`;
    if (byKey.has(key)) continue;
    byKey.set(key, {
      key,
      courseId: e.course?.id ?? 0, // 0: a date that belongs to no course
      courseName: e.course ? courseNameOf(e.course) : '',
      title: decodeEntities(e.activityname ?? e.name.replace(/ is due$/i, '')),
      dueAt: e.timesort,
      cmid: Number(/[?&]id=(\d+)/.exec(e.url ?? '')?.[1]) || undefined,
      url: e.url ?? MOODLE_URL,
    });
  }

  return [...byKey.values()].sort((a, b) => a.dueAt - b.dueAt);
}
