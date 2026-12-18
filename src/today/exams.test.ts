import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findExam } from './exams.ts';

const posted = new Date(2026, 11, 9, 12, 9).getTime(); // Wednesday 9 Dec 2026, 12:09
const at = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();

test('exams: BAU titles with the date and time', () => {
  assert.deepEqual(findExam('Final Exam : Tuesday 22/12/2026 at 8h30', '', posted), { at: at(2026, 12, 22, 8, 30), hasTime: true });
  assert.deepEqual(findExam('Makeup Midterm Exam 2 : Wednesday 02/12/2026 at 12h', '', posted), { at: at(2026, 12, 2, 12, 0), hasTime: true });
});

test('exams: date in the text when the title has none', () => {
  const r = findExam('CMPS241 Final Exam', 'Dear students, the final exam will be held on 5 January at 10:00 in hall B.', posted);
  assert.deepEqual(r, { at: at(2027, 1, 5, 10, 0), hasTime: true }); // posted in December: January is next year
  const r2 = findExam('Final Exam Lab', 'The lab final is on December 28th, 2 pm.', posted);
  assert.deepEqual(r2, { at: at(2026, 12, 28, 14, 0), hasTime: true });
});

test('exams: weekdays and tomorrow, counted from the post', () => {
  assert.deepEqual(findExam('Quiz next Monday', '', posted), { at: at(2026, 12, 14), hasTime: false });
  assert.deepEqual(findExam('Reminder', 'The quiz is tomorrow at 9:30 am', posted), { at: at(2026, 12, 10, 9, 30), hasTime: true });
});

test('exams: no exam words or no date means no exam', () => {
  assert.equal(findExam('Lecture delay', 'The lecture on 22/12 starts at 10h', posted), null);
  assert.equal(findExam('Make-up Exams', 'The list of students is attached.', posted), null);
  assert.equal(findExam('Midterm 2 Grades', 'Grades over 60 are posted.', posted), null);
});

test('exams: course times and impossible dates are ignored', () => {
  assert.deepEqual(findExam('Final Exam (15:00-18:00 section)', 'on 23/12', posted)?.at, at(2026, 12, 23));
  assert.equal(findExam('Final exam 31/02', '', posted), null);
});
