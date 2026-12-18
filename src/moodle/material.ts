import { MOODLE_URL } from '../config';
import type { Announcement, CourseModule } from '../material/inbox';
import { findExam } from '../today/exams';
import { decodeEntities, htmlToText } from '../utils/decodeEntities';
import { callMoodle, MoodleError } from './api';

type Course = { id: number; fullname: string };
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
 */
export async function fetchCourseSnapshot(
  token: string,
  userId: number,
  sinceMs: number | null,
): Promise<{
  courses: { id: number; name: string }[];
  modules: CourseModule[];
  changedFiles: Map<number, number>;
  posts: Announcement[] | undefined;
}> {
  const courses = await callMoodle<Course[]>(token, 'core_enrol_get_users_courses', { userid: userId });
  const modules: CourseModule[] = [];
  const changedFiles = new Map<number, number>();
  const postsPromise = fetchAnnouncements(token, courses);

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

  return {
    courses: courses.map((c) => ({ id: c.id, name: decodeEntities(c.fullname) })),
    modules,
    changedFiles,
    posts: await postsPromise,
  };
}

const POSTS_PER_FORUM = 10;
const EXCERPT_LENGTH = 160;

/**
 * The latest posts in each course's Announcements forum (forum type "news": only staff can
 * post there, so no student chatter). Checked on BAU with check-announcements.mjs.
 * Returns undefined if BAU refuses, so the rest of the updates still work.
 */
async function fetchAnnouncements(token: string, courses: Course[]): Promise<Announcement[] | undefined> {
  if (!courses.length) return [];
  try {
    const params: Record<string, number> = {};
    courses.forEach((c, i) => (params[`courseids[${i}]`] = c.id));
    const forums = await callMoodle<Forum[]>(token, 'mod_forum_get_forums_by_courses', params);
    const courseName = new Map(courses.map((c) => [c.id, decodeEntities(c.fullname)]));

    const perForum = await Promise.all(
      forums
        .filter((f) => f.type === 'news')
        .map(async (f) => {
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
              exam: findExam(title, text, postedAt) ?? undefined, // read from the full text, not the short excerpt
              url: `${MOODLE_URL}/mod/forum/discuss.php?d=${id}`,
            };
          });
        }),
    );
    return perForum.flat();
  } catch (e) {
    if (e instanceof MoodleError && e.isAuthError) throw e;
    return undefined;
  }
}
