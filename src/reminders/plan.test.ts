import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_SCHEDULED, planReminders, type ReminderPrefs, type ReminderWords } from './plan.ts';

const words: ReminderWords = {
  dueTomorrowNight: 'Due tomorrow night',
  dueTomorrowAt: (t) => `Due tomorrow at ${t}`,
  dueTonight: 'Due tonight at midnight',
  dueTodayAt: (t) => `Due today at ${t}`,
  threeHoursLeft: '3 hours left',
  body: (title, course) => `${title} · ${course}`,
  am: 'AM',
  pm: 'PM',
};
const all: ReminderPrefs = { dayBefore: true, dueDay: true, threeHours: true };
const local = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min).getTime();
const deadline = (key: string, dueMs: number) => ({
  key,
  courseId: 1,
  courseName: 'General Physics',
  title: 'Assignment 6',
  dueAt: dueMs / 1000,
  url: 'https://moodle.bau.edu.lb/x',
});
const times = (r: { fireAt: number }[]) =>
  r.map((x) => {
    const d = new Date(x.fireAt);
    return `${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });

test('12:00 AM Friday 27 Nov: Wednesday 8 PM, Thursday 6 PM, Thursday 9 PM', () => {
  const now = local(2026, 11, 20, 12);
  const r = planReminders([deadline('a', local(2026, 11, 27))], new Set(), all, now, words);
  assert.deepEqual(times(r), ['25 20:00', '26 18:00', '26 21:00']);
  assert.deepEqual(
    r.map((x) => x.title),
    ['Due tomorrow night', 'Due tonight at midnight', '3 hours left'],
  );
  assert.equal(r[0].body, 'Assignment 6 · General Physics');
});

test('8:00 AM deadline: day before at 8 PM only (6 PM is after it, 5 AM is quiet time)', () => {
  const now = local(2026, 11, 20, 12);
  const r = planReminders([deadline('a', local(2026, 11, 27, 8))], new Set(), all, now, words);
  assert.deepEqual(times(r), ['26 20:00']);
  assert.equal(r[0].title, 'Due tomorrow at 8:00 AM');
});

test('9:00 PM deadline: 6 PM and "3 hours before" collide, so only one is kept', () => {
  const now = local(2026, 11, 20, 12);
  const r = planReminders([deadline('a', local(2026, 11, 27, 21))], new Set(), all, now, words);
  assert.deepEqual(times(r), ['26 20:00', '27 18:00']);
  assert.equal(r[1].title, 'Due today at 9:00 PM');
});

test('past reminders, done items and switched-off kinds are skipped', () => {
  const now = local(2026, 11, 26, 19); // already past Wed 8 PM and Thu 6 PM
  const items = [deadline('a', local(2026, 11, 27)), deadline('b', local(2026, 11, 27))];
  const r = planReminders(items, new Set(['b']), all, now, words);
  assert.deepEqual(r.map((x) => x.id), ['a:threeHours']);
  const none = planReminders(items, new Set(), { dayBefore: true, dueDay: true, threeHours: false }, now, words);
  assert.equal(none.length, 0);
});

test('never more than the iOS limit, soonest first', () => {
  const now = local(2026, 11, 1, 12);
  const items = Array.from({ length: 40 }, (_, i) => deadline(`k${i}`, local(2026, 11, 5 + (i % 20))));
  const r = planReminders(items, new Set(), all, now, words);
  assert.equal(r.length, MAX_SCHEDULED);
  for (let i = 1; i < r.length; i++) assert.ok(r[i].fireAt >= r[i - 1].fireAt);
});
