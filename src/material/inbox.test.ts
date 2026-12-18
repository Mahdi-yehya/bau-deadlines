import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courseCards, emptyMaterial, markRead, mergeSnapshot, summarize, unreadCount, type CourseModule, type SummaryWords } from './inbox.ts';

const mod = (cmid: number, courseId = 1, name = `Item ${cmid}`, modname = 'url'): CourseModule => ({
  cmid,
  courseId,
  courseName: courseId === 1 ? 'General Physics' : 'Calculus',
  name,
  modname,
  url: `https://moodle.bau.edu.lb/mod/${modname}/view.php?id=${cmid}`,
});
const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.UTC(2026, 11, 1);
const none = new Map<number, number>();

test('first check records everything silently', () => {
  const { state, added } = mergeSnapshot(emptyMaterial, [mod(1), mod(2)], none, T0);
  assert.equal(added.length, 0);
  assert.equal(state.items.length, 0);
  assert.deepEqual(state.seenModules.sort(), [1, 2]);
});

test('an activity never seen before is new; labels and forums are not material', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1)], none, T0).state;
  const { state, added } = mergeSnapshot(s1, [mod(1), mod(2, 1, 'Recorded Lecture 5'), mod(3, 1, 'x', 'label'), mod(4, 1, 'x', 'forum')], none, T0 + DAY);
  assert.deepEqual(added.map((a) => [a.name, a.kind]), [['Recorded Lecture 5', 'new']]);
  assert.equal(unreadCount(state), 1);
});

test('a course you just joined is recorded silently too', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1)], none, T0).state;
  const { added } = mergeSnapshot(s1, [mod(1), mod(10, 2), mod(11, 2)], none, T0 + DAY);
  assert.equal(added.length, 0);
});

test('changed files on a known activity show as updated, once', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1)], none, T0).state;
  const r2 = mergeSnapshot(s1, [mod(1)], new Map([[1, T0 + DAY / 2]]), T0 + DAY);
  assert.deepEqual(r2.added.map((a) => a.kind), ['updated']);
  const r3 = mergeSnapshot(r2.state, [mod(1)], new Map([[1, T0 + DAY / 2]]), T0 + 2 * DAY);
  assert.equal(r3.added.length, 0, 'same change is not reported twice');
});

test('renames are picked up; removed activities and items older than 30 days drop off', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1)], none, T0).state;
  const s2 = mergeSnapshot(s1, [mod(1), mod(2, 1, 'Old name'), mod(3)], none, T0 + DAY).state;
  const s3 = mergeSnapshot(s2, [mod(1), mod(2, 1, 'New name')], none, T0 + 2 * DAY).state;
  assert.deepEqual(s3.items.map((i) => i.name), ['New name']);
  const s4 = mergeSnapshot(s3, [mod(1), mod(2, 1, 'New name')], none, T0 + 40 * DAY).state;
  assert.equal(s4.items.length, 0);
});

test('mark read: one item or all', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1)], none, T0).state;
  const s2 = mergeSnapshot(s1, [mod(1), mod(2), mod(3)], none, T0 + DAY).state;
  assert.equal(unreadCount(markRead(s2, ['2'])), 1);
  assert.equal(unreadCount(markRead(s2)), 0);
});

const words: SummaryWords = {
  oneCourseTitle: (c) => `New in ${c}`,
  manyCoursesTitle: (n, c) => `${n} new in ${c} courses`,
  andMore: (names, more) => `${names} and ${more} more`,
  list: (names) => names.join(', '),
};

test('summary: one notification for the whole check', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1), mod(20, 2)], none, T0).state;
  const one = mergeSnapshot(s1, [mod(1), mod(20, 2), mod(2, 1, 'Lecture 5'), mod(3, 1, 'Solutions'), mod(4, 1, 'Quiz')], none, T0 + DAY);
  assert.deepEqual(summarize(one.added, words)?.title, 'New in General Physics');
  assert.match(summarize(one.added, words)!.body, / and 1 more$/);
  const two = mergeSnapshot(s1, [mod(1), mod(20, 2), mod(2), mod(21, 2)], none, T0 + DAY);
  assert.equal(summarize(two.added, words)?.title, '2 new in 2 courses');
  assert.equal(summarize([], words), null);
});

test('course strip: unread courses first, latest update first, quiet courses last by name', () => {
  const s1 = mergeSnapshot(emptyMaterial, [mod(1), mod(20, 2), mod(30, 3)], none, T0).state;
  s1.courses.push({ id: 4, name: 'Arabic' }); // a course with nothing in it yet
  const s2 = mergeSnapshot(s1, [mod(1), mod(20, 2), mod(30, 3), mod(2, 1), mod(21, 2)], new Map([[21, T0 + DAY * 1.5]]), T0 + 2 * DAY).state;
  s2.courses.push({ id: 4, name: 'Arabic' });
  const read = markRead(s2, ['2']); // physics item opened
  assert.deepEqual(
    courseCards(read).map((c) => [c.id, c.unread]),
    [[2, 1], [1, 0], [4, 0], [3, 0]],
  );
});
