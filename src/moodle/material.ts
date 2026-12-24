import { MOODLE_URL } from '../config';
import type { Announcement, CourseModule } from '../material/inbox';
import { findExam } from '../today/exams';
import { decodeEntities, htmlToText } from '../utils/decodeEntities';
import { mapLimit } from '../utils/pool';
import { callMoodle, MoodleError } from './api';
import { courseNameOf, toCourseRef, worthChecking, type CourseRef, type RawCourse } from './courseList';

/** Courses (or forums) asked about at the same time. */
const AT_ONCE = 4;

type Section = {
  modules?: { id: number; name: string; modname: string; url?: string; uservisible?: boolean }[];
};
type Forum = { id: number; course: number; type: string };
type Discussions = {
  discussions?: {
    id: number;
    discussion?: number;
    name?: string;
    subject?: string;
    message?: string;
    userfullname?: string;
    created?: number;
    timemodified?: number;
  }[];
};
type Updates = {
  instances?: { contextlevel: string; id: number; updates?: { name: string; timeupdated?: number }[] }[];
};

/**
 * Everything visible in your courses right now, plus which activities had their files changed.
 * Uses core_course_get_contents and core_course_get_updates_since (both checked on BAU with
 * check-activities.mjs and check-updates.mjs). `sinceMs` is null on the first check.
 * One course that can't be read (locked, hidden, broken) never hides the others: its id comes
 * back in `unchecked`.
 */
export async function fetchCourseSnapshot(
  token: string,
  userId: number,
  sinceMs: number | null,
): Promise<{
  courses: CourseRef[];
  modules: CourseModule[];
  changedFiles: Map<number, number>;
  posts: Announcement[] | undefined;
  unchecked: Set<number>;
}> {
  const now = Date.now();
  const all = await callMoodle<RawCourse[]>(token, 'core_enrol_get_users_courses', { userid: userId });
  const modules: CourseModule[] = [];
  const changedFiles = new Map<number, number>();
  const courses = all.filter((c) => worthChecking(c, now));
  const unchecked = new Set(all.filter((c) => !worthChecking(c, now)).map((c) => c.id));
  const postsPromise = fetchAnnouncements(token, courses, unchecked);
  postsPromise.catch(() => {}); // awaited below; a failure there must not go unhandled meanwhile
  let failures = 0;
  let lastError: unknown;

  await mapLimit(courses, AT_ONCE, async (course) => {
    try {
      const courseName = courseNameOf(course);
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
    } catch (e) {
      if (e instanceof MoodleError && e.isAuthError) throw e;
      failures++;
      lastError = e;
      unchecked.add(course.id);
    }
  });
  // Nothing could be read: that's Moodle or the connection, not one odd course.
  if (courses.length && failures === courses.length) throw lastError;

  return {
    courses: all.map((c) => toCourseRef(c, now)),
    modules,
    changedFiles,
    posts: await postsPromise,
    unchecked,
  };
}

const POSTS_PER_FORUM = 10;
const EXCERPT_LENGTH = 160;

/**
 * The latest posts in each course's Announcements forum (forum type "news": only staff can
 * post there, so no student chatter). Checked on BAU with check-announcements.mjs.
 * Returns undefined if BAU refuses, so the rest of the updates still work. Courses whose forum
 * can't be read are added to `unchecked`.
 */
async function fetchAnnouncements(token: string, courses: RawCourse[], unchecked: Set<number>): Promise<Announcement[] | undefined> {
  if (!courses.length) return [];
  try {
    const params: Record<string, number> = {};
    courses.forEach((c, i) => (params[`courseids[${i}]`] = c.id));
    const forums = await callMoodle<Forum[]>(token, 'mod_forum_get_forums_by_courses', params);
    const courseName = new Map(courses.map((c) => [c.id, courseNameOf(c)]));

    const perForum = await mapLimit(
      forums.filter((f) => f.type === 'news'),
      AT_ONCE,
      async (f) => {
        try {
          const data = await callMoodle<Discussions>(token, 'mod_forum_get_forum_discussions', {
            forumid: f.id,
            page: 0,
            perpage: POSTS_PER_FORUM,
          });
          return (data.discussions ?? []).map((d): Announcement => {
            const id = d.discussion ?? d.id;
            const text = htmlToText(d.message ?? '');
            const title = decodeEntities(d.name ?? d.subject ?? '').trim();
            const postedAt = (d.created ?? d.timemodified ?? 0) * 1000;
            return {
              id,
              courseId: f.course,
              courseName: courseName.get(f.course) ?? '',
              title,
              author: decodeEntities(d.userfullname ?? ''),
              excerpt: text.length > EXCERPT_LENGTH ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…` : text,
              postedAt,
              html: d.message ?? '',
              exam: findExam(title, text, postedAt) ?? undefined, // read from the full text, not the short excerpt
              url: `${MOODLE_URL}/mod/forum/discuss.php?d=${id}`,
            };
          });
        } catch (e) {
          if (e instanceof MoodleError && e.isAuthError) throw e;
          unchecked.add(f.course);
          return [];
        }
      },
    );
    return perForum.flat();
  } catch (e) {
    if (e instanceof MoodleError && e.isAuthError) throw e;
    return undefined;
  }
}
