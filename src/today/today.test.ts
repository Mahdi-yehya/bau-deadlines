import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MaterialItem } from '../material/inbox.ts';
import { daysUntil, recentGrades, noodleLine, upcomingExams } from './today.ts';

const now = new Date(2026, 11, 18, 10, 0).getTime(); // Friday 18 Dec 2026, 10:00
const day = (d: number, h = 0, m = 0) => new Date(2026, 11, d, h, m).getTime();

const post = (id: number, courseId: number, name: string, at: number, examAt?: number): MaterialItem => ({
  key: `post:${id}`,
  cmid: 0,
  courseId,
  courseName: courseId === 1 ? 'General Physics' : 'Calculus',
  name,
  modname: 'announcement',
  url: '',
  kind: 'new',
  at,
  read: true,
  exam: examAt ? { at: examAt, hasTime: true } : undefined,
});
const link = (cmid: number, name: string, at: number, read = false): MaterialItem => ({
  key: String(cmid),
  cmid,
  courseId: 1,
  courseName: 'General Physics',
  name,
  modname: 'url',
  url: '',
  kind: 'new',
  at,
  read,
});

const words = {
  exams: (n: number) => `${n} exam${n === 1 ? '' : 's'}`,
  due: (n: number) => `${n} due`,
  week: (things: string[]) => `${things.join(' and ')} this week.`,
  grades: (c: string[]) => `Grades in ${c.join(', ')}.`,
  clear: 'Nothing urgent.',
  offerPlan: 'Plan?',
  offerAhead: 'Get ahead?',
};

test('today: days until, counted in calendar days', () => {
  assert.equal(daysUntil(day(18, 23), now), 0);
  assert.equal(daysUntil(day(19, 0, 30), now), 1);
  assert.equal(daysUntil(day(22, 8, 30), now), 4);
});

test('today: upcoming exams, soonest first, past ones dropped, newest post per course and day', () => {
  const items = [
    post(1, 1, 'Final Exam : Tuesday 22/12 at 8h30', day(9), day(22, 8, 30)),
    post(2, 1, 'Reminder: final on Tuesday', day(17), day(22, 8, 30)),
    post(3, 3, 'Make-up exam', day(10), day(19, 12)),
    post(4, 3, 'Midterm', day(1), day(2, 12)), // already happened
    post(5, 3, 'Lecture delay', day(8)), // no exam
  ];
  const exams = upcomingExams(items, now);
  assert.deepEqual(exams.map((e) => e.postId), [3, 2]);
});

test('today: recent grades, unread first', () => {
  const items = [link(1, 'Midterm 2 Grades', day(17), true), link(2, 'Grades Over 60', day(16)), link(3, 'Quiz results', day(5)), link(4, 'Lecture 5', day(18))];
  assert.deepEqual(recentGrades(items, now).map((i) => i.cmid), [2, 1]);
});

test('today: noodle only says what is there', () => {
  const exams = upcomingExams([post(1, 1, 'Final', day(9), day(22, 8, 30)), post(2, 3, 'Final', day(9), day(30))], now);
  const grades = [link(2, 'Grades Over 60', day(16))];
  assert.equal(noodleLine(exams, 2, grades, now, words), '1 exam and 2 due this week. Grades in General Physics. Plan?');
  assert.equal(noodleLine([], 1, [], now, words), '1 due this week. Plan?');
  assert.equal(noodleLine([], 0, grades, now, words), 'Nothing urgent. Grades in General Physics. Get ahead?');
  assert.equal(noodleLine([], 0, [], now, words), 'Nothing urgent. Get ahead?');
});
