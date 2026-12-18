import { useCallback } from 'react';
import { router } from 'expo-router';
import { useAuth } from '../auth/AuthContext';
import { openCourseFile, openLink } from '../files/files';
import { findItem, type CourseItem } from '../moodle/course';
import { fetchCourseContent, loadCachedCourse } from '../moodle/courseFetch';
import { haptic } from '../utils/haptics';

/**
 * Opens anything from a course inside noodle:
 * files in the viewer, links in the browser sheet, pages and assignments as text,
 * folders and forums as their own lists. Things noodle can't show do nothing.
 */
export function useOpenItem() {
  const { token } = useAuth();

  const openItem = useCallback(
    async (courseId: number, item: CourseItem, courseName?: string) => {
      haptic.tap();
      const params = { courseId: String(courseId), cmid: String(item.cmid), course: courseName ?? '' };
      switch (item.kind) {
        case 'file':
          if (token && item.files[0]) await openCourseFile(token, item.files[0]);
          return;
        case 'link':
          if (item.link) await openLink(item.link);
          return;
        case 'folder':
          router.push({ pathname: '/folder', params });
          return;
        case 'page':
        case 'assign':
          router.push({ pathname: '/read', params: { ...params, kind: item.kind } });
          return;
        case 'forum':
          router.push({ pathname: '/forum', params: { ...params, forumId: String(item.instance), name: item.name } });
          return;
        default:
          return;
      }
    },
    [token],
  );

  /** From an update or a deadline, where only the activity id is known. */
  const openById = useCallback(
    async (courseId: number, cmid: number, courseName?: string) => {
      let item = findItem(await loadCachedCourse(courseId), cmid);
      if (!item && token) item = findItem(await fetchCourseContent(token, courseId).catch(() => null), cmid);
      if (item) return openItem(courseId, item, courseName);
      router.push({ pathname: '/course/[id]', params: { id: String(courseId) } }); // fall back to the course itself
    },
    [openItem, token],
  );

  const openPost = useCallback((discussionId: number, courseName?: string) => {
    haptic.tap();
    router.push({ pathname: '/post/[id]', params: { id: String(discussionId), course: courseName ?? '' } });
  }, []);

  return { openItem, openById, openPost };
}
