import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strings } from '../data/en/strings.ts';
import { demoDoctors } from '../demo/data.ts';
import { emptyDoctors, linesOf, looksLikeStudentList, notesFor, planDoctorReminders, postsToRead, redact, reminderTimes, saveReading, setStatus, tidy, toRequest, weekdayClash, withoutNoted, type DoctorsState, type FullPost } from './doctors.ts';

const DAY = 86400_000;
const now = new Date(2026, 11, 28, 12).getTime(); // Monday
const post = (over: Partial<FullPost> = {}): FullPost => ({
  id: 7, courseId: 1, courseName: 'General Physics', title: 'Quiz 3',
  html: '<p>Dear students,</p><p>The quiz is on Tuesday 5/1 at 10:00. Bring a calculator.</p>', postedAt: now - DAY, ...over,
});
const quiz = { line: 2, kind: 'quiz', title: 'Quiz 3', details: null, date: '2027-01-05', time: '10:00' };
const on: DoctorsState = { ...emptyDoctors, on: true };
const readOf = (s: DoctorsState, p: FullPost) => postsToRead(s, [p], now)[0];
const words = strings.doctors.notification;

test('off by default', () => assert.equal(emptyDoctors.on, false));

test('lines: title first, one sentence each, never too long', () => {
  assert.deepEqual(linesOf('Quiz 3', post().html), ['Quiz 3', 'Dear students,', 'The quiz is on Tuesday 5/1 at 10:00.', 'Bring a calculator.']);
  const long = linesOf('T', `<p>${'x'.repeat(900)}</p>${'<p>a b</p>'.repeat(90)}`);
  assert.ok(long.length <= 40 && long.every((l) => l.length <= 300));
});

test('never sent: grades, student lists, old posts, posts already read', () => {
  assert.equal(postsToRead(on, [post({ title: 'Midterm grades' })], now).length, 0);
  assert.equal(postsToRead(on, [post({ html: '<p>202301234 pass</p><p>202301235 pass</p><p>202301236 fail</p>' })], now).length, 0);
  assert.equal(postsToRead(on, [post({ postedAt: now - 20 * DAY })], now).length, 0);
  const s = saveReading(on, readOf(on, post()), []);
  assert.equal(postsToRead(s, [post()], now).length, 0); // nothing found is remembered too
  assert.equal(postsToRead(s, [post({ html: '<p>Moved to Friday.</p>' })], now).length, 1); // edited
  assert.ok(looksLikeStudentList(['Group A', 'Rami Haddad', 'Lina Khoury', 'Omar Saad', 'Maya Nasr', 'Karim Aoun']));
  assert.ok(!looksLikeStudentList(linesOf('Quiz 3', post().html)));
});

test('private details are taken out, dates and times stay', () => {
  assert.equal(redact('Mail a.b@bau.edu.lb or call 03 123 456, see https://x.y/z?k=1'), 'Mail [email] or call [number], see [link]');
  assert.equal(redact('+961 70 123 456 / ID 202301234'), '[number] / ID [number]');
  for (const t of ['Quiz on 5/1/2027 at 10:00', 'Quiz on 05-01-2027', 'Pages 120-135, room 204', 'On 2027-01-05']) assert.equal(redact(t), t);
  const sent = toRequest([readOf(on, post({ html: '<p>Ask 70123456</p>' }))]);
  assert.doesNotMatch(JSON.stringify(sent), /70123456/);
});

test('the quote is the original line, not what the AI wrote', () => {
  const s = saveReading(on, readOf(on, post()), [{ ...quiz, quote: 'made up' }, { ...quiz, line: 99 }, { ...quiz, kind: 'party' }, null]);
  assert.deepEqual(s.posts[7].items.map((i) => i.quote), ['The quiz is on Tuesday 5/1 at 10:00.']);
  assert.equal(s.posts[7].items[0].status, 'new');
});

test('a date on another weekday than the quote is marked unsure', () => {
  assert.equal(weekdayClash('Quiz on Tuesday', '2027-01-05'), false);
  assert.equal(weekdayClash('Quiz on Wednesday', '2027-01-05'), true);
  assert.equal(weekdayClash('الامتحان يوم الثلاثاء', '2027-01-05'), false);
  assert.equal(weekdayClash('Quiz on 5/1', '2027-01-05'), false);
});

test('reminders: only what was added, 8 PM before and 3 hours before', () => {
  const s = saveReading(on, readOf(on, post()), [quiz]);
  const id = s.posts[7].items[0].id;
  assert.equal(planDoctorReminders(s, now, words).length, 0);
  const plan = planDoctorReminders(setStatus(s, id, 'added'), now, words);
  assert.deepEqual(plan.map((p) => [p.fireAt, p.title]), [
    [new Date(2027, 0, 4, 20).getTime(), 'Tomorrow: Quiz 3'],
    [new Date(2027, 0, 5, 7).getTime(), 'Today: Quiz 3'],
  ]);
  assert.equal(plan[0].body, '10:00 AM · General Physics');
  assert.deepEqual(reminderTimes({ date: '2027-01-05', time: '14:00' }, now)[1], new Date(2027, 0, 5, 11).getTime());
  assert.deepEqual(reminderTimes({ date: null, time: null }, now), []);
  assert.deepEqual(reminderTimes({ date: '2026-12-20', time: null }, now), []);
});

test('an edited post keeps the choice when it says the same, and flags it when it does not', () => {
  let s = saveReading(on, readOf(on, post()), [quiz]);
  s = setStatus(s, s.posts[7].items[0].id, 'added');
  const typo = post({ html: '<p>Hello,</p><p>Quiz on Tuesday 5/1 at 10:00.</p>' });
  const kept = saveReading(s, readOf(s, typo), [quiz]);
  assert.deepEqual(kept.posts[7].items.map((i) => [i.status, i.changed]), [['added', undefined]]);
  const moved = saveReading(s, readOf(s, typo), [{ ...quiz, date: '2027-01-07' }]);
  assert.deepEqual(moved.posts[7].items.map((i) => [i.date, i.status, i.changed]), [['2027-01-07', 'new', undefined], ['2027-01-05', 'added', true]]);
  assert.equal(new Set(moved.posts[7].items.map((i) => i.id)).size, 2);
});

test('Today: soonest first, no past or hidden ones, no hand-in Moodle already lists', () => {
  const items = [{ ...quiz, date: '2027-01-08' }, quiz, { ...quiz, kind: 'deadline', title: 'Report', date: '2026-12-30', time: null }, { ...quiz, kind: 'bring', title: 'Coat', date: null, time: null }];
  const s = saveReading(on, readOf(on, post()), items);
  assert.deepEqual(notesFor(s, [], now).map((n) => n.date), ['2026-12-30', '2027-01-05', '2027-01-08', null]);
  const midnight = { courseId: 1, dueAt: new Date(2026, 11, 31).getTime() / 1000 }; // the night of the 30th
  assert.ok(!notesFor(s, [midnight], now).some((n) => n.title === 'Report'));
  assert.ok(notesFor(s, [{ ...midnight, courseId: 2 }], now).some((n) => n.title === 'Report'));
  const hidden = setStatus(s, s.posts[7].items[1].id, 'hidden');
  assert.ok(!notesFor(hidden, [], now).some((n) => n.date === '2027-01-05'));
  assert.deepEqual(notesFor(s, [], now + 30 * DAY), []);
  assert.deepEqual(tidy(s, now + 60 * DAY).posts, {});
});

test('demo: samples with real quotes, and choices are kept', () => {
  const s = demoDoctors('list', null);
  const notes = notesFor(s, [], Date.now());
  assert.equal(notes.length, 3);
  const exam = notes.find((n) => n.kind === 'exam')!;
  const other = { courseId: exam.courseId, at: exam.at! + 3 * DAY };
  assert.deepEqual(withoutNoted([{ courseId: exam.courseId, at: exam.at! + 60_000 }, other], notes), [other]);
  assert.ok(notes.every((n) => !n.unsure && n.quote));
  const again = demoDoctors('list', setStatus(s, notes[0].id, 'added'));
  assert.equal(notesFor(again, [], Date.now()).find((n) => n.id === notes[0].id)?.status, 'added');
  assert.equal(demoDoctors('new', null).on, false);
  assert.deepEqual(notesFor(demoDoctors('list', { ...s, on: false }), [], Date.now()), []);
});
