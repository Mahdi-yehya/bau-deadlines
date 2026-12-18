import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeDue, type DueWords } from './dueText.ts';

const w: DueWords = {
  midnight: 'Midnight',
  tonight: 'tonight',
  tomorrowNight: 'tomorrow night',
  night: (d) => `${d} night`,
  today: 'Today',
  tomorrow: 'Tomorrow',
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  am: 'AM',
  pm: 'PM',
};

// "Now" is Tuesday 24 November 2026, 3:00 PM (local time).
const now = new Date(2026, 10, 24, 15, 0);
const at = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo, d, h, mi).getTime() / 1000;

test('12:00 AM tomorrow is tonight', () => {
  const r = describeDue(at(2026, 10, 25), now, w);
  assert.equal(r.line, 'Midnight · tonight');
  assert.equal(r.group, 'today');
  assert.equal(r.isMidnight, true);
});

test('12:00 AM the day after tomorrow is tomorrow night', () => {
  assert.equal(describeDue(at(2026, 10, 26), now, w).line, 'Midnight · tomorrow night');
});

test('12:00 AM Friday 27 Nov is Thursday night', () => {
  const r = describeDue(at(2026, 10, 27), now, w);
  assert.equal(r.line, 'Midnight · Thursday night');
  assert.equal(r.group, 'week');
});

test('non-midnight deadline shows its real time (the 8:00 AM case)', () => {
  assert.equal(describeDue(at(2026, 10, 25, 8, 0), now, w).line, '8:00 AM · Tomorrow');
  assert.equal(describeDue(at(2026, 10, 24, 23, 30), now, w).line, '11:30 PM · Today');
  assert.equal(describeDue(at(2026, 10, 24, 23, 30), now, w).group, 'today');
  assert.equal(describeDue(at(2026, 10, 27, 12, 5), now, w).line, '12:05 PM · Friday');
});

test('far away deadlines include the date', () => {
  const r = describeDue(at(2026, 11, 10), now, w); // 12:00 AM Thu 10 Dec → Wednesday 9 Dec night
  assert.equal(r.line, 'Midnight · Wednesday 9 Dec night');
  assert.equal(r.group, 'later');
});

test('crosses a month boundary', () => {
  const end = new Date(2026, 10, 30, 10, 0); // Monday 30 Nov
  assert.equal(describeDue(at(2026, 11, 1), end, w).line, 'Midnight · tonight');
  assert.equal(describeDue(at(2026, 11, 2), end, w).line, 'Midnight · tomorrow night');
});
