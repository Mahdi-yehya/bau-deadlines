// Sample data for development screenshots only (see DEMO in src/config.ts).
// Titles come from the noodle brand canvas mockup.
import { MOODLE_URL } from '../config';
import type { Deadline } from '../moodle/deadlines';
import type { SiteInfo } from '../moodle/api';
import type { MaterialItem, MaterialState } from '../material/inbox';

export const demoUser: SiteInfo = { userid: 0, fullname: 'Demo Student', sitename: 'Beirut Arab University Moodle' };

/** 12:00 AM, `days` days from today (so days=1 is due "tonight"). */
function midnightIn(days: number): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime() / 1000;
}

function atIn(days: number, hour: number): number {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime() / 1000;
}

export function demoDeadlines(): Deadline[] {
  const url = `${MOODLE_URL}/my/`;
  return [
    { key: 'demo:1', courseId: 1, courseName: 'General Physics', title: 'Assignment 6: Sound Waves', dueAt: midnightIn(1), url },
    { key: 'demo:2', courseId: 2, courseName: 'Principles of Chemistry Lab.', title: 'Lab report 4', dueAt: atIn(2, 8), url },
    { key: 'demo:3', courseId: 3, courseName: 'Calculus & Analytical geometry', title: 'Assignment 2', dueAt: midnightIn(4), url },
    { key: 'demo:4', courseId: 1, courseName: 'General Physics', title: 'Chapter 8: Mirrors and Lens', dueAt: midnightIn(6), url },
    { key: 'demo:5', courseId: 4, courseName: 'General English Advanced', title: 'Essay draft', dueAt: midnightIn(12), url },
  ];
}

/** Sample "New material" for screenshots: a few unread, a few already seen. */
export function demoMaterial(): MaterialState {
  const ago = (hours: number) => Date.now() - hours * 60 * 60 * 1000;
  const item = (cmid: number, courseId: number, courseName: string, name: string, modname: string, hours: number, read = false, kind: MaterialItem['kind'] = 'new'): MaterialItem => ({
    key: String(cmid), cmid, courseId, courseName, name, modname, url: `${MOODLE_URL}/mod/${modname}/view.php?id=${cmid}`, kind, at: ago(hours), read,
  });
  const post = (id: number, courseId: number, courseName: string, name: string, author: string, excerpt: string, hours: number, read = false): MaterialItem => ({
    ...item(0, courseId, courseName, name, 'announcement', hours, read),
    key: `post:${id}`,
    author,
    excerpt,
    url: `${MOODLE_URL}/mod/forum/discuss.php?d=${id}`,
  });
  const items = [
    post(901, 1, 'General Physics', 'Final Exam: Tuesday 22/12 at 8h30', 'Dr. Physics', 'Dear students, the final exam covers chapters 1 to 9. Bring your calculator and student ID.', 1),
    post(902, 3, 'Calculus & Analytical geometry', 'Make-up Exams', 'Dr. Calculus', 'The make-up exams will be held next week in room B204. Check the list of students below.', 26, true),
    item(101, 1, 'General Physics', 'Recorded Lecture 5: Exercises Part 2', 'url', 2),
    item(102, 1, 'General Physics', 'Solution Assignment Mirrors and Lens', 'url', 3),
    item(103, 4, 'General English Advanced', 'ENGL001 Final Exam Reminder', 'page', 20),
    item(104, 3, 'Calculus & Analytical geometry', 'Chapter 6 slides', 'resource', 30, false, 'updated'),
    item(105, 1, 'General Physics', 'Extra Exercises: Optics Problems', 'url', 52, true),
    item(106, 2, 'Principles of Chemistry Lab.', 'Lab manual', 'folder', 80, true),
  ];
  const courses = [
    { id: 1, name: 'General Physics' },
    { id: 2, name: 'Principles of Chemistry Lab.' },
    { id: 3, name: 'Calculus & Analytical geometry' },
    { id: 4, name: 'General English Advanced' },
    { id: 5, name: 'Introduction to Programming' },
  ];
  return { checkedAt: ago(0.2), courses, seenCourses: [1, 2, 3, 4, 5], seenModules: items.map((i) => i.cmid), items };
}
