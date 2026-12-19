import AsyncStorage from '@react-native-async-storage/async-storage';
import { demoAssignment, demoCourse, demoDiscussions, demoPage, demoPosts } from '../demo/data';
import { DEMO_TOKEN, demoKind } from '../demo/mode';
import { decodeEntities } from '../utils/decodeEntities';
import { callMoodle } from './api';
import { parseCourse, type CourseContent, type CourseFile, type RawSection } from './course';

// All read-only calls, each checked on BAU with check-content.mjs or check-announcements.mjs.

export async function fetchCourseContent(token: string, courseId: number): Promise<CourseContent> {
  if (token === DEMO_TOKEN) return demoCourse(courseId);
  const raw = await callMoodle<RawSection[]>(token, 'core_course_get_contents', { courseid: courseId });
  const content = parseCourse(courseId, raw);
  await AsyncStorage.setItem(cacheKey(courseId), JSON.stringify(content)).catch(() => {});
  return content;
}

// The last copy of each course, so it opens instantly and works offline.
// "Log out and delete my data" clears it with the rest of AsyncStorage.
const cacheKey = (courseId: number) => `noodle.course.${courseId}`;

export async function loadCachedCourse(courseId: number): Promise<CourseContent | null> {
  if (demoKind()) return demoCourse(courseId);
  try {
    const raw = await AsyncStorage.getItem(cacheKey(courseId));
    return raw ? (JSON.parse(raw) as CourseContent) : null;
  } catch {
    return null;
  }
}

/** mod_page_get_pages_by_courses: the page's own HTML. */
export async function fetchPage(token: string, courseId: number, cmid: number): Promise<{ name: string; html: string } | null> {
  if (token === DEMO_TOKEN) return demoPage(cmid);
  const { pages = [] } = await callMoodle<{ pages?: { coursemodule: number; name: string; intro?: string; content?: string }[] }>(
    token,
    'mod_page_get_pages_by_courses',
    { 'courseids[0]': courseId },
  );
  const p = pages.find((x) => x.coursemodule === cmid);
  return p ? { name: decodeEntities(p.name), html: p.content || p.intro || '' } : null;
}

/** mod_assign_get_assignments: the description and due date of one assignment. */
export async function fetchAssignment(
  token: string,
  courseId: number,
  cmid: number,
): Promise<{ name: string; html: string; dueAt: number; files: CourseFile[] } | null> {
  if (token === DEMO_TOKEN) return demoAssignment(cmid);
  type A = {
    cmid: number;
    name: string;
    intro?: string;
    duedate: number;
    introattachments?: { filename: string; filesize: number; fileurl: string; mimetype?: string; timemodified?: number }[];
  };
  const data = await callMoodle<{ courses: { assignments: A[] }[] }>(token, 'mod_assign_get_assignments', { 'courseids[0]': courseId });
  const a = data.courses.flatMap((c) => c.assignments).find((x) => x.cmid === cmid);
  if (!a) return null;
  return {
    name: decodeEntities(a.name),
    html: a.intro ?? '',
    dueAt: a.duedate,
    files: (a.introattachments ?? []).map((f) => ({
      name: decodeEntities(f.filename),
      size: f.filesize,
      mime: f.mimetype ?? 'application/octet-stream',
      url: f.fileurl,
      modifiedAt: (f.timemodified ?? 0) * 1000,
    })),
  };
}

export type Discussion = { id: number; title: string; author: string; postedAt: number; replies: number };

/** mod_forum_get_forum_discussions: newest first. `forumId` is the forum's instance id. */
export async function fetchDiscussions(token: string, forumId: number): Promise<Discussion[]> {
  if (token === DEMO_TOKEN) return demoDiscussions(forumId);
  const { discussions = [] } = await callMoodle<{
    discussions?: { id: number; discussion?: number; name: string; userfullname?: string; created?: number; timemodified?: number; numreplies?: number }[];
  }>(token, 'mod_forum_get_forum_discussions', { forumid: forumId, page: 0, perpage: 30 });
  return discussions.map((d) => ({
    id: d.discussion ?? d.id,
    title: decodeEntities(d.name),
    author: decodeEntities(d.userfullname ?? ''),
    postedAt: (d.created ?? d.timemodified ?? 0) * 1000,
    replies: d.numreplies ?? 0,
  }));
}

export type Post = { id: number; subject: string; author: string; postedAt: number; html: string; files: CourseFile[] };

/** mod_forum_get_discussion_posts: the first post and its replies, oldest first. */
export async function fetchPosts(token: string, discussionId: number): Promise<Post[]> {
  if (token === DEMO_TOKEN) return demoPosts(discussionId);
  const { posts = [] } = await callMoodle<{
    posts?: {
      id: number;
      subject: string;
      author?: { fullname?: string };
      timecreated: number;
      message: string;
      attachments?: { filename: string; filesize: number; url?: string; fileurl?: string; mimetype?: string; timemodified?: number }[];
    }[];
  }>(token, 'mod_forum_get_discussion_posts', { discussionid: discussionId });
  return posts
    .map((p) => ({
      id: p.id,
      subject: decodeEntities(p.subject),
      author: decodeEntities(p.author?.fullname ?? ''),
      postedAt: p.timecreated * 1000,
      html: p.message,
      files: (p.attachments ?? [])
        .filter((f) => f.url || f.fileurl)
        .map((f) => ({
          name: decodeEntities(f.filename),
          size: f.filesize,
          mime: f.mimetype ?? 'application/octet-stream',
          url: (f.fileurl ?? f.url)!,
          modifiedAt: (f.timemodified ?? 0) * 1000,
        })),
    }))
    .sort((a, b) => a.postedAt - b.postedAt);
}
