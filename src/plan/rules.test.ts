import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computerScience as cs } from './majors/computerScience.ts';
import {
  blockedWithout,
  blockTotal,
  courseOf,
  describePlan,
  finish,
  finishedCourses,
  ifYouPass,
  mark,
  matchCourse,
  missingPre,
  nextSemester,
  progress,
  setNextExtra,
  statusOf,
  suggestNext,
  syncWithMoodle,
  toggleNext,
} from './rules.ts';
import { emptyPlan, type PlanState } from './types.ts';

const start: PlanState = { ...emptyPlan, major: cs.id };
const sem = (...n: number[]) => cs.courses.filter((c) => c.semester && n.includes(c.semester)).map((c) => c.code);
const status = (s: PlanState, code: string) => statusOf(cs, s, courseOf(cs, code)!);

test('data: credits add up to what BAU says, per part and in total', () => {
  const core = cs.courses.filter((c) => c.semester).reduce((n, c) => n + c.credits, 0);
  assert.equal(core, 17 + 53); // faculty core + major core
  assert.deepEqual([blockTotal(cs, 'university'), blockTotal(cs, 'elective'), blockTotal(cs, 'science')], [16, 9, 5]);
  assert.equal(core + 16 + 9 + 5, cs.credits);
});

test('data: codes are unique, every prerequisite exists, and comes in an earlier semester', () => {
  assert.equal(new Set(cs.courses.map((c) => c.code)).size, cs.courses.length);
  for (const c of cs.courses) {
    for (const p of [...(c.pre ?? []), ...(c.co ?? [])]) {
      const pre = courseOf(cs, p);
      assert.ok(pre, `${c.code} asks for ${p}, which isn't in the plan`);
      if (c.semester && c.pre?.includes(p)) assert.ok(pre.semester! < c.semester, `${c.code} comes before ${p}`);
    }
  }
});

test('data: following BAU semester by semester never hits a locked course or the credit limit', () => {
  let s = start;
  for (let n = 1; n <= cs.semesters; n++) {
    for (const code of sem(n)) assert.equal(status(s, code), 'open', `${code} in semester ${n}`);
    const credits = [...cs.courses.filter((c) => c.semester === n), ...cs.blocks.filter((b) => b.semester === n)].reduce((a, b) => a + b.credits, 0);
    assert.ok(credits <= cs.maxCredits && credits >= cs.minCredits, `semester ${n}: ${credits}`);
    s = mark(s, sem(n), 'passed');
  }
});

test('status: needs every prerequisite, and counts what you take now as a condition', () => {
  assert.equal(status(start, 'CMPS 242'), 'locked');
  const taking = mark(start, ['CMPS 241'], 'taking');
  assert.equal(status(taking, 'CMPS 242'), 'open');
  assert.deepEqual(ifYouPass(taking, courseOf(cs, 'CMPS 242')!), ['CMPS 241']);
  assert.equal(status(taking, 'CMPS 347'), 'locked'); // two steps away

  // Algorithms asks for both Data Structures and Discrete Structures II.
  const half = mark(start, ['CMPS 347'], 'passed');
  assert.deepEqual(missingPre(half, courseOf(cs, 'CMPS 441')!), ['CMPS 345']);
  assert.equal(status(half, 'CMPS 441'), 'locked');
  assert.equal(status(mark(half, ['CMPS 345'], 'passed'), 'CMPS 441'), 'open');
});

test('failing a course: everything that waits for it, however far', () => {
  const codes = blockedWithout(cs, 'CMPS 242').map((c) => c.code);
  for (const c of ['CMPS 342', 'CMPS 347', 'CMPS 344', 'CMPS 447', 'CMPS 441', 'CMPS 445', 'CMPS 455', 'CMPS 442']) assert.ok(codes.includes(c), c);
  assert.ok(!codes.includes('CMPS 246'));
  assert.deepEqual(blockedWithout(cs, 'CHEM 241'), []);
});

test("suggestion: a first-semester student gets BAU's second semester", () => {
  const s = { ...mark(start, sem(1), 'taking'), extra: { university: 2, science: 0 } };
  const n = suggestNext(cs, s);
  assert.deepEqual([...n.codes].sort(), sem(2).sort());
  assert.deepEqual(n.codes[0], 'CMPS 242'); // holds up the most
  assert.equal(n.extra.university, 6);
  assert.equal(nextSemester(cs, s).credits, 18);
});

test('suggestion: a failed course comes back first, with nothing that needs it', () => {
  const s = mark(start, sem(1).filter((c) => c !== 'CMPS 241'), 'passed');
  const n = nextSemester(cs, s);
  assert.equal(n.codes[0], 'CMPS 241');
  assert.ok(!n.codes.includes('CMPS 242') && !n.codes.includes('CMPS 248'));
});

test('suggestion: always allowed, inside the limit, and never years ahead', () => {
  // Every mix of finished semesters, with each single course missing.
  for (let done = 0; done <= cs.semesters; done++) {
    const finished = cs.courses.filter((c) => c.semester && c.semester <= done).map((c) => c.code);
    for (const missing of [null, ...finished]) {
      const s = mark(start, finished.filter((c) => c !== missing), 'passed');
      const n = nextSemester(cs, s);
      assert.ok(n.credits + n.electiveRoom <= cs.maxCredits, `${done} semesters, missing ${missing}: ${n.credits}`);
      for (const code of n.codes) assert.equal(status(s, code), 'open');
    }
  }
  assert.ok(!suggestNext(cs, mark(start, sem(1), 'passed')).codes.includes('CMPS 443')); // Senior Project I has no prerequisite
});

test('suggestion: nothing left once everything is passed', () => {
  const s: PlanState = { ...mark(start, [...sem(1, 2, 3, 4, 5, 6), 'CMPS 352', 'CMPS 461', 'CMPS 463'], 'passed'), extra: { university: 16, science: 5 } };
  assert.equal(nextSemester(cs, s).credits, 0);
  assert.equal(nextSemester(cs, s).electiveRoom, 0);
  assert.deepEqual(progress(cs, s), { passed: 100, taking: 0, total: 100 });
});

test('progress: electives beyond 9 credits do not count', () => {
  const s = mark(start, ['CMPS 325', 'CMPS 326', 'CMPS 356', 'CMPS 327'], 'passed');
  assert.equal(progress(cs, s).passed, 9);
});

test('next semester: add, remove, and labs follow their course', () => {
  let s: PlanState = { ...start, next: { codes: [], extra: { university: 0, science: 0 } } };
  s = toggleNext(cs, s, 'CHEM 241L');
  assert.deepEqual(nextSemester(cs, s).codes, ['CHEM 241', 'CHEM 241L']);
  s = toggleNext(cs, s, 'CHEM 241');
  assert.deepEqual(nextSemester(cs, s).codes, []);
  assert.equal(toggleNext(cs, s, 'CMPS 347'), s); // locked: refused
  s = setNextExtra(cs, s, 'university', 40);
  assert.equal(nextSemester(cs, s).extra.university, 16);
});

test('next semester: a choice drops out when its prerequisite is no longer met', () => {
  let s = mark(start, ['CMPS 241'], 'taking');
  s = toggleNext(cs, { ...s, next: { codes: [], extra: { university: 0, science: 0 } } }, 'CMPS 242');
  assert.deepEqual(nextSemester(cs, s).codes, ['CMPS 242']);
  assert.deepEqual(nextSemester(cs, finish(s, 'CMPS 241', false)).codes, []);
});

// The real names of one student's courses on BAU Moodle.
const MOODLE = [
  'CHEM241 - Beirut (15:00-18:00)',
  'Principles of Chemistry Lab.',
  'Introduction to Programming - Lecture - Beirut (1:00)',
  'General Physics Lab',
  'General Physics',
  'General English Advanced',
  'Calculus & Analytical geometry',
];

test("moodle: BAU's course names are recognised", () => {
  assert.deepEqual(MOODLE.map((n) => matchCourse(cs, n)), ['CHEM 241', 'CHEM 241L', 'CMPS 241', 'PHYS 243L', 'PHYS 243', null, 'MATH 241']);
  assert.equal(matchCourse(cs, 'CHEM241L - Beirut'), 'CHEM 241L');
  assert.equal(matchCourse(cs, 'BIOL 241 General Biology'), null);
  assert.equal(matchCourse(cs, 'Advanced General Physics'), null); // close is not enough
});

test('moodle: current courses are picked up once, and your own changes stay', () => {
  const s = syncWithMoodle(cs, start, MOODLE);
  assert.deepEqual([...s.taking].sort(), sem(1).sort());
  assert.equal(syncWithMoodle(cs, s, MOODLE), s);
  const dropped = mark(s, ['CHEM 241'], 'none');
  assert.equal(syncWithMoodle(cs, dropped, MOODLE), dropped);
  const passed = syncWithMoodle(cs, mark(start, ['PHYS 243'], 'passed'), MOODLE);
  assert.ok(!passed.taking.includes('PHYS 243'));
});

test('moodle: when a course disappears, noodle asks; a failed one can come back', () => {
  let s = syncWithMoodle(cs, start, MOODLE);
  assert.deepEqual(finishedCourses(cs, s, MOODLE), []);
  assert.deepEqual(finishedCourses(cs, s, []), []); // nothing loaded: no question
  const spring = ['CMPS242 - Beirut', 'Digital Circuits'];
  s = syncWithMoodle(cs, s, spring);
  assert.deepEqual(finishedCourses(cs, s, spring).map((c) => c.code).sort(), sem(1).sort());
  s = finish(s, 'MATH 241', true);
  s = finish(s, 'CHEM 241', false);
  assert.ok(s.passed.includes('MATH 241') && !s.taking.includes('CHEM 241'));
  assert.ok(syncWithMoodle(cs, s, [...spring, 'CHEM241 - Beirut']).taking.includes('CHEM 241'));
});

test('ask noodle: the plan in words carries conditions, locks and consequences', () => {
  const text = describePlan(cs, syncWithMoodle(cs, start, MOODLE));
  assert.match(text, /CMPS 242 Object Oriented Programming \(3 cr\), only if they pass CMPS 241/);
  assert.match(text, /CMPS 441 Fundamentals of Algorithms \(3 cr\), needs CMPS 347 and CMPS 345 first/);
  assert.match(text, /CMPS 241 Introduction to Programming \(3 cr\); if failed, these required courses wait: .*CMPS 242/);
  assert.match(text, /12 to 18 credits/);
  assert.ok(text.length < 8000, `${text.length} characters`);
});
