import { MOODLE_URL } from '../config';
import type { CourseModule } from '../material/inbox';
import { decodeEntities } from '../utils/decodeEntities';
import { callMoodle, MoodleError } from './api';

type Course = { id: number; fullname: string };
type Section = {
  modules?: { id: number; name: string; modname: string; url?: string; uservisible?: boolean }[];
};
type Updates = {
  instances?: { contextlevel: string; id: number; updates?: { name: string; timeupdated?: number }[] }[];
};

/**
 * Everything visible in your courses right now, plus which activities had their files changed.
 * Uses core_course_get_contents and core_course_get_updates_since (both checked on BAU with
 * check-activities.mjs and check-updates.mjs). `sinceMs` is null on the first check.
 */
export async function fetchCourseSnapshot(
  token: string,
  userId: number,
  sinceMs: number | null,
): Promise<{ courses: { id: number; name: string }[]; modules: CourseModule[]; changedFiles: Map<number, number> }> {
  const courses = await callMoodle<Course[]>(token, 'core_enrol_get_users_courses', { userid: userId });
  const modules: CourseModule[] = [];
  const changedFiles = new Map<number, number>();

  await Promise.all(
    courses.map(async (course) => {
      const courseName = decodeEntities(course.fullname);
      const [sections, updates] = await Promise.all([
        callMoodle<Section[]>(token, 'core_course_get_contents', {
          courseid: course.id,
          'options[0][name]': 'excludecontents', // names and links only, not every file's details
          'options[0][value]': 1,
        }).catch((e) => {
          if (e instanceof MoodleError && e.isAuthError) throw e;
          return callMoodle<Section[]>(token, 'core_course_get_contents', { courseid: course.id }); // older Moodle
        }),
        sinceMs === null
          ? Promise.resolve<Updates>({})
          : callMoodle<Updates>(token, 'core_course_get_updates_since', {
              courseid: course.id,
              since: Math.floor(sinceMs / 1000),
            }).catch(() => ({}) as Updates), // optional: "updated" labels only, never block on it
      ]);

      for (const s of sections) {
        for (const m of s.modules ?? []) {
          if (m.uservisible === false) continue;
          modules.push({
            cmid: m.id,
            courseId: course.id,
            courseName,
            name: decodeEntities(m.name),
            modname: m.modname,
            url: m.url ?? `${MOODLE_URL}/course/view.php?id=${course.id}`,
          });
        }
      }

      for (const inst of updates.instances ?? []) {
        if (inst.contextlevel !== 'module') continue;
        const files = (inst.updates ?? []).filter((u) => u.name === 'contentfiles' && u.timeupdated);
        if (files.length) changedFiles.set(inst.id, Math.max(...files.map((u) => u.timeupdated! * 1000)));
      }
    }),
  );

  return { courses: courses.map((c) => ({ id: c.id, name: decodeEntities(c.fullname) })), modules, changedFiles };
}
