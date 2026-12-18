import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildContext, dueWhen } from './context.ts';

const now = new Date(2026, 11, 18, 10, 0).getTime(); // Friday 18 Dec 2026, 10:00
const at = (d: number, h = 0, m = 0) => new Date(2026, 11, d, h, m).getTime();

test('context: midnight deadlines read as the night before', () => {
  assert.equal(dueWhen(at(19)), 'Friday 18 Dec 2026 at midnight (Friday night)');
  assert.equal(dueWhen(at(20, 8)), 'Sunday 20 Dec 2026 at 08:00');
});

test('context: deadlines, exams and updates, with done and past ones handled', () => {
  const text = buildContext({
    now,
    courses: ['General Physics', 'Calculus'],
    deadlines: [
      { title: 'Lab report 4', courseName: 'Chemistry Lab', dueAt: at(20, 8), done: false },
      { title: 'Assignment 6', courseName: 'General Physics', dueAt: at(19), done: false },
      { title: 'Assignment 2', courseName: 'Calculus', dueAt: at(22), done: true },
      { title: 'Old one', courseName: 'Calculus', dueAt: at(10), done: false },
    ],
    exams: [{ title: 'Final Exam : Tuesday 22/12/2026 at 8h30', courseName: 'General Physics', at: at(22, 8, 30), hasTime: true }],
    updates: [
      { name: 'Midterm 2 Grades', courseName: 'Calculus', kind: 'link', at: at(17, 9), grade: true },
      { name: 'Lecture delay', courseName: 'Calculus', kind: 'announcement', at: at(16), excerpt: 'The lecture\n moves to 2 pm.', grade: false },
      { name: 'Very old', courseName: 'Calculus', kind: 'file', at: at(1), grade: false },
    ],
  });
  assert.match(text, /^Now: Friday 18 Dec 2026, 10:00/);
  // Soonest first, past ones left out, done ones listed apart.
  assert.ok(text.indexOf('Assignment 6') < text.indexOf('Lab report 4'));
  assert.doesNotMatch(text, /Old one/);
  assert.match(text, /Already marked done by the student:\n- Assignment 2 \(Calculus\)/);
  assert.match(text, /General Physics: Tuesday 22 Dec 2026 at 08:30, from "Final Exam/);
  assert.match(text, /link, grades: "Midterm 2 Grades"/);
  assert.match(text, /"Lecture delay": The lecture moves to 2 pm\./);
  assert.doesNotMatch(text, /Very old/);
});

test('context: empty sections say so', () => {
  const text = buildContext({ now, courses: [], deadlines: [], exams: [], updates: [] });
  assert.match(text, /Deadlines still to do \(soonest first\):\n- none/);
  assert.match(text, /- none found/);
});
