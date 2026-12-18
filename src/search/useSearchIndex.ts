import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { DEMO } from '../config';
import { demoCourse } from '../dev/demoData';
import { ANNOUNCEMENT } from '../material/inbox';
import { useMaterial } from '../material/store';
import type { CourseContent } from '../moodle/course';
import { fetchCourseContent, loadCachedCourse } from '../moodle/courseFetch';
import { buildDocs, type SearchDoc } from './search';

// A saved course older than this is fetched again in the background while you search.
const STALE_MS = 6 * 60 * 60 * 1000;

/**
 * Everything search can look through. Starts from the copies saved on the phone (instant,
 * offline), then quietly fetches courses that were never opened or are older than 6 hours.
 */
export function useSearchIndex(): { docs: SearchDoc[]; updating: number } {
  const { token } = useAuth();
  const m = useMaterial();
  const [contents, setContents] = useState<Record<number, CourseContent>>({});
  const [updating, setUpdating] = useState(0);
  const courseIds = m.courses.map((c) => c.id).join(',');

  useEffect(() => {
    const ids = courseIds ? courseIds.split(',').map(Number) : [];
    let alive = true;
    (async () => {
      if (DEMO) {
        setContents(Object.fromEntries(ids.map((id) => [id, demoCourse(id)])));
        return;
      }
      const cached = await Promise.all(ids.map(async (id) => [id, await loadCachedCourse(id)] as const));
      if (!alive) return;
      const saved: Record<number, CourseContent> = {};
      for (const [id, c] of cached) if (c) saved[id] = c;
      setContents(saved);
      if (!token) return;
      const stale = ids.filter((id) => !saved[id] || Date.now() - saved[id].fetchedAt > STALE_MS);
      setUpdating(stale.length);
      // One course at a time, so a slow connection isn't flooded.
      for (const id of stale) {
        try {
          const fresh = await fetchCourseContent(token, id);
          if (!alive) return;
          setContents((cur) => ({ ...cur, [id]: fresh }));
        } catch {
          // Offline or Moodle unreachable: keep the saved copy.
        }
        if (!alive) return;
        setUpdating((n) => Math.max(0, n - 1));
      }
    })();
    return () => {
      alive = false;
    };
  }, [courseIds, token]);

  const docs = useMemo(() => {
    const names = new Map(m.courses.map((c) => [c.id, c.name]));
    const courses = Object.values(contents).map((content) => ({ content, name: names.get(content.courseId) ?? '' }));
    const posts = m.items
      .filter((i) => i.modname === ANNOUNCEMENT)
      .map((i) => ({ id: Number(i.key.replace('post:', '')), courseId: i.courseId, courseName: i.courseName, title: i.name, excerpt: i.excerpt, author: i.author }));
    return buildDocs(courses, posts);
  }, [contents, m.courses, m.items]);

  return { docs, updating };
}
