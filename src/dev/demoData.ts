// Sample data for development screenshots only (see DEMO in src/config.ts).
// Titles come from the noodle brand canvas mockup.
import { MOODLE_URL } from '../config';
import type { Deadline } from '../moodle/deadlines';
import type { SiteInfo } from '../moodle/api';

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
