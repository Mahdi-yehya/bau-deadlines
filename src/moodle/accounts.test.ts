import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyMaterial, courseCards, mergeSnapshot, type CourseModule } from '../material/inbox.ts';
import { mapLimit } from '../utils/pool.ts';
import { courseNameOf, toCourseRef, worthChecking } from './courseList.ts';
import { isLoginGone, signInProblem } from './errors.ts';

// Accounts unlike the one noodle was built with.

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 19);
const sec = (ms: number) => Math.floor(ms / 1000);
const none = new Map<number, number>();
const mod = (cmid: number, courseId: number): CourseModule => ({ cmid, courseId, courseName: `C${courseId}`, name: `Item ${cmid}`, modname: 'url', url: '' });

test('course names: HTML, spaces and empty names are handled', () => {
  assert.equal(courseNameOf({ id: 1, fullname: '<span lang="en" class="multilang">Anatomy &amp; Physiology</span>' }), 'Anatomy & Physiology');
  assert.equal(courseNameOf({ id: 1, fullname: '  Law   101 ' }), 'Law 101');
  assert.equal(courseNameOf({ id: 1, fullname: ' ', shortname: 'PHAR 374' }), 'PHAR 374');
  assert.equal(courseNameOf({ id: 9 }), 'Course 9');
  assert.equal(courseNameOf({ id: 1, fullname: 'القانون المدني' }), 'القانون المدني');
});

test('earlier semesters: only a date well past counts, and no date never does', () => {
  assert.equal(toCourseRef({ id: 1, fullname: 'A' }, NOW).ended, undefined);
  assert.equal(toCourseRef({ id: 1, fullname: 'A', enddate: 0 }, NOW).ended, undefined);
  assert.equal(toCourseRef({ id: 1, fullname: 'A', enddate: sec(NOW - 5 * DAY) }, NOW).ended, undefined);
  assert.equal(toCourseRef({ id: 1, fullname: 'A', enddate: sec(NOW - 20 * DAY) }, NOW).ended, true);
  assert.equal(worthChecking({ id: 1, enddate: sec(NOW - 20 * DAY) }, NOW), true);
  assert.equal(worthChecking({ id: 1, enddate: sec(NOW - 200 * DAY) }, NOW), false);
});

test('a locked course does not log the student out; a dead login does', () => {
  assert.equal(isLoginGone('core_course_get_contents', 'accessexception'), false);
  assert.equal(isLoginGone('core_webservice_get_site_info', 'accessexception'), true);
  assert.equal(isLoginGone('core_course_get_contents', 'invalidtoken'), true);
  assert.equal(isLoginGone('core_course_get_contents', undefined), false);
});

test('sign-in problems are told apart', () => {
  assert.equal(signInProblem({ errorcode: 'forcepasswordchangenotice' }), 'finishSetup');
  assert.equal(signInProblem({ errorcode: 'accessexception' }), 'notAllowed');
  assert.equal(signInProblem(new TypeError('Network request failed')), 'offline');
  assert.equal(signInProblem(new Error('x')), 'generic');
  assert.equal(signInProblem(null), 'generic');
});

test('a course that could not be read keeps its updates', () => {
  const courses = [{ id: 1, name: 'C1' }, { id: 2, name: 'C2' }];
  const s1 = mergeSnapshot(emptyMaterial, [mod(1, 1), mod(2, 2)], none, NOW, courses).state;
  const s2 = mergeSnapshot(s1, [mod(1, 1), mod(2, 2), mod(3, 2)], none, NOW + DAY, courses).state;
  const s3 = mergeSnapshot(s2, [mod(1, 1)], none, NOW + 2 * DAY, courses, undefined, new Set([2])).state;
  assert.deepEqual(s3.items.map((i) => i.cmid), [3]);
});

test('a course that failed on the first check does not flood the student later', () => {
  const courses = [{ id: 1, name: 'C1' }, { id: 2, name: 'C2' }];
  const s1 = mergeSnapshot(emptyMaterial, [mod(1, 1)], none, NOW, courses, undefined, new Set([2])).state;
  assert.equal(s1.courses.length, 2); // still listed
  const r = mergeSnapshot(s1, [mod(1, 1), mod(2, 2), mod(3, 2)], none, NOW + DAY, courses);
  assert.equal(r.added.length, 0);
  assert.equal(mergeSnapshot(r.state, [mod(1, 1), mod(2, 2), mod(3, 2), mod(4, 2)], none, NOW + 2 * DAY, courses).added.length, 1);
});

test('no courses at all is a normal state', () => {
  const { state, added } = mergeSnapshot(emptyMaterial, [], none, NOW, []);
  assert.deepEqual([state.checkedAt, state.courses.length, added.length], [NOW, 0, 0]);
});

test('earlier courses come after current ones, unless something new is in them', () => {
  const s = { ...emptyMaterial, courses: [{ id: 1, name: 'Old', ended: true as const }, { id: 2, name: 'Zoology' }] };
  assert.deepEqual(courseCards(s).map((c) => c.name), ['Zoology', 'Old']);
});

test('mapLimit: keeps order and never runs more than the limit', async () => {
  let running = 0;
  let most = 0;
  const out = await mapLimit([...Array(20).keys()], 4, async (n) => {
    most = Math.max(most, ++running);
    await new Promise((r) => setTimeout(r, 1));
    running--;
    return n * 2;
  });
  assert.deepEqual(out, [...Array(20).keys()].map((n) => n * 2));
  assert.equal(most, 4);
  assert.deepEqual(await mapLimit([], 4, async (x) => x), []);
});
