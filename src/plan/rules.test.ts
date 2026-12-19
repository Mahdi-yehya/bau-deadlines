import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computerScience as cs } from './majors/computerScience.ts';
import { MAJORS, majorById } from './majors/index.ts';
import {
  blockedWithout,
  blockTotal,
  courseOf,
  describePlan,
  electives,
  finish,
  finishedCourses,
  ifYouPass,
  mark,
  matchCourse,
  missingPre,
  nextSemester,
  groupCount,
  groupCourses,
  guessPassed,
  leaveMajor,
  semesterUnknown,
  tellTerm,
  isSummer,
  KINDS,
  limits,
  planned,
  progress,
  setCredits,
  statusOf,
  suggestNext,
  syncWithMoodle,
  toggleNext,
  withYourCredits,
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
  for (const kind of ['university', 'science'] as const) {
    assert.equal(cs.groups.filter((g) => g.kind === kind).reduce((n, g) => n + g.credits, 0), blockTotal(cs, kind));
  }
  assert.equal(cs.courses.filter((c) => c.group === 'mandatory').reduce((n, c) => n + c.credits, 0), 5); // all three are needed
  // Only BAU's social science and humanities lists leave credits out.
  for (const c of cs.courses) assert.ok(c.credits > 0 || c.group === 'social' || c.group === 'humanities', c.code);
});

const everyMajor = MAJORS.map((m) => majorById(m.id)!);
const PAGE = /^[A-Z]{3,5} \d{3}L?$/;

test('data: every major adds up to the credits BAU says', () => {
  for (const m of everyMajor) {
    const required = m.courses.filter((c) => c.semester !== undefined);
    const own = required.reduce((n, c) => n + c.credits, 0);
    assert.equal(own + m.blocks.reduce((n, b) => n + b.credits, 0), m.credits, m.id);
    for (const c of m.courses) {
      assert.match(c.code, PAGE, `${m.id}: ${c.code}`);
      assert.ok(c.title.length > 2, `${m.id}: ${c.code} has no title`);
      assert.ok(c.credits > 0 || c.group, `${m.id}: ${c.code} has no credits`);
      assert.ok(!c.semester || c.semester <= m.semesters, `${m.id}: ${c.code}`);
      assert.ok(!c.group || m.groups.some((g) => g.id === c.group), `${m.id}: ${c.code} is in ${c.group}`);
    }
    assert.equal(new Set(m.groups.map((g) => g.id)).size, m.groups.length, m.id);
    for (const kind of KINDS) {
      const lists = m.groups.filter((g) => g.kind === kind).reduce((n, g) => n + g.credits, 0);
      const open = blockTotal(m, kind) - lists;
      if (kind !== 'elective') assert.equal(open, 0, `${m.id}: ${kind}`);
      else assert.ok(open >= 0 && electives(m).reduce((n, c) => n + c.credits, 0) >= open, `${m.id}: not enough electives`);
    }
    // Every list has enough to choose from, or is counted by hand.
    for (const g of m.groups) {
      const enough = groupCourses(m, g.id).reduce((n, c) => n + (c.credits || 1), 0) >= g.credits; // 0: BAU doesn't say
      assert.ok(g.byHand || enough, `${m.id}: ${g.id} is too short`);
      assert.ok(!g.byHand || g.credits > 0, m.id);
    }
  }
});

test('data: codes are unique, every prerequisite exists, and comes in an earlier semester', () => {
  for (const m of everyMajor) {
    assert.equal(new Set(m.courses.map((c) => c.code)).size, m.courses.length, m.id);
    for (const c of m.courses) {
      for (const p of [...(c.pre ?? []), ...(c.co ?? [])]) {
        const pre = courseOf(m, p);
        assert.ok(pre, `${m.id}: ${c.code} asks for ${p}, which isn't in the plan`);
        assert.ok(p !== c.code, `${m.id}: ${c.code} asks for itself`);
        if (!c.semester) continue;
        assert.ok(pre.semester !== undefined, `${m.id}: ${c.code} is required but ${p} isn't`);
        if (c.pre?.includes(p)) assert.ok(pre.semester < c.semester, `${m.id}: ${c.code} comes before ${p}`);
        else assert.ok(pre.semester <= c.semester, `${m.id}: ${c.code} comes before ${p}`);
      }
    }
  }
});

test('data: following BAU semester by semester never hits a locked course', () => {
  for (const m of everyMajor) {
    let s: PlanState = { ...emptyPlan, major: m.id };
    for (let n = 1; n <= m.semesters; n++) {
      const codes = m.courses.filter((c) => c.semester === n).map((c) => c.code);
      for (const code of codes) assert.equal(statusOf(m, s, courseOf(m, code)!), 'open', `${m.id}: ${code} in term ${n}`);
      const credits = planned(m, n);
      assert.ok(credits > 0 && credits <= (isSummer(m, n) ? 9 : 22), `${m.id} term ${n}: ${credits}`);
      s = mark(s, codes, 'passed');
    }
  }
});

test('data: every elective can be reached', () => {
  for (const m of everyMajor) {
    const all = m.courses.filter((c) => c.semester !== undefined).map((c) => c.code);
    let s = mark({ ...emptyPlan, major: m.id }, all, 'passed');
    for (let before = -1; before !== s.passed.length; ) {
      before = s.passed.length;
      s = mark(s, m.courses.filter((c) => statusOf(m, s, c) === 'open').map((c) => c.code), 'passed');
    }
    for (const c of m.courses) assert.ok(s.passed.includes(c.code), `${m.id}: ${c.code} can never be taken`);
  }
});

test('suggestion: in every major, always allowed, inside the limit, and it gets you to the end', () => {
  for (const m of everyMajor) {
    let s: PlanState = { ...emptyPlan, major: m.id };
    let terms = 0;
    for (; terms < m.semesters + 3; terms++) {
      const n = nextSemester(m, s);
      const { max } = limits(m, s);
      const room = KINDS.reduce((a, k) => a + n.room[k], 0);
      assert.ok(n.credits + room <= max, `${m.id}, after ${terms} terms: ${n.credits} + ${room} of ${max}`);
      for (const code of n.codes) assert.equal(statusOf(m, s, courseOf(m, code)!), 'open', `${m.id}: ${code}`);
      if (n.credits + room === 0) break;
      s = mark(s, n.codes, 'passed');
      // Fill the room: from the lists where there's enough, by hand where BAU has no list.
      for (const g of m.groups) s = { ...s, counted: { ...s.counted, [g.id]: g.credits } };
      for (const c of electives(m)) if (n.room.elective && statusOf(m, s, c) === 'open') s = mark(s, [c.code], 'passed');
    }
    const missing = m.courses.filter((c) => c.semester !== undefined && !s.passed.includes(c.code)).map((c) => c.code);
    assert.deepEqual(missing, [], `${m.id} after ${terms} terms`);
    assert.equal(progress(m, s).passed, m.credits, m.id);
  }
});

test('ask noodle: every plan in words fits in what the server takes', () => {
  for (const m of everyMajor) {
    for (const done of [0, 1, Math.floor(m.semesters / 2), m.semesters]) {
      const codes = m.courses.filter((c) => c.semester && c.semester <= done).map((c) => c.code);
      const text = describePlan(m, mark({ ...emptyPlan, major: m.id }, codes, 'passed'));
      assert.ok(text.length < 20_000, `${m.id} after ${done} terms: ${text.length} characters`);
      assert.ok(!/undefined|\[object|NaN/.test(text), m.id);
    }
  }
});

test('data: Computer Science stays inside the credit limit every semester', () => {
  for (let n = 1; n <= cs.semesters; n++) assert.ok(planned(cs, n) <= cs.maxCredits && planned(cs, n) >= cs.minCredits, `semester ${n}`);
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
  const s = mark(start, [...sem(1), 'ENGL 001'], 'taking');
  const n = suggestNext(cs, s);
  assert.deepEqual([...n.codes].sort(), [...sem(2), 'ARAB 001', 'BLAW 001'].sort());
  assert.deepEqual(n.codes[0], 'CMPS 242'); // holds up the most
  assert.deepEqual(n.room, { university: 3, faculty: 0, science: 0, elective: 0 });
  assert.equal(nextSemester(cs, s).credits, 15);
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
      assert.ok(n.credits + n.room.university + n.room.science + n.room.elective <= cs.maxCredits, `${done} semesters, missing ${missing}: ${n.credits}`);
      for (const code of n.codes) assert.equal(status(s, code), 'open');
    }
  }
  assert.ok(!suggestNext(cs, mark(start, sem(1), 'passed')).codes.includes('CMPS 443')); // Senior Project I has no prerequisite
});

// One way to fill every list: 5 + 4 + 4 + 3 university credits and 5 of science (3 + 3, one too many).
const FREE = ['ENGL 001', 'ARAB 001', 'BLAW 001', 'SOCI 001', 'PSYC 001', 'FREN 001', 'MCOM 003', 'ARCH 001', 'BLAW 008', 'MATH 248', 'MATH 345'];

test('suggestion: nothing left once everything is passed', () => {
  const s: PlanState = { ...mark({ ...start, credits: { 'PSYC 001': 2 } }, [...sem(1, 2, 3, 4, 5, 6), 'CMPS 352', 'CMPS 461', 'CMPS 463', ...FREE], 'passed') };
  const major = withYourCredits(cs, s);
  assert.equal(nextSemester(major, s).credits, 0);
  assert.deepEqual(nextSemester(major, s).room, { university: 0, faculty: 0, science: 0, elective: 0 });
  assert.deepEqual(progress(major, s), { passed: 100, taking: 0, total: 100 });
});

test('lists: each one counts up to its own limit, and one never fills another', () => {
  const s = mark(start, ['FREN 001', 'FREN 002', 'MCOM 003'], 'passed'); // 6 credits of humanities
  assert.deepEqual(groupCount(cs, s, 'humanities'), { passed: 4, taking: 0, total: 4 });
  assert.equal(progress(cs, s).passed, 4);
  // Credits counted by hand in an older version still count, but never past BAU's 16.
  assert.equal(progress(cs, { ...s, extra: { university: 6, science: 0 } }).passed, 10);
  assert.equal(progress(cs, { ...s, extra: { university: 16, science: 0 } }).passed, 16);
});

test("lists: a course without credits can't be added until you fill them in", () => {
  let s: PlanState = { ...start, next: { codes: [] } };
  assert.equal(toggleNext(cs, s, 'PSYC 002'), s);
  s = setCredits(s, 'PSYC 002', 2);
  const major = withYourCredits(cs, s);
  assert.equal(nextSemester(major, toggleNext(major, s, 'PSYC 002')).credits, 2);
  assert.equal(withYourCredits(cs, setCredits(s, 'MATH 241', 1)).courses.find((c) => c.code === 'MATH 241')!.credits, 3); // BAU's own number stays
});

test('next semester: what you pick fills the room that was left for it', () => {
  let s = mark(start, [...sem(1), 'ENGL 001'], 'taking');
  s = toggleNext(cs, s, 'SOCI 001');
  const n = nextSemester(cs, s);
  assert.equal(n.credits, 17);
  assert.equal(n.room.university, 1);
  assert.ok(n.codes.includes('ARAB 001')); // the suggestion stays, with your course added
});

test('progress: electives beyond 9 credits do not count', () => {
  const s = mark(start, ['CMPS 325', 'CMPS 326', 'CMPS 356', 'CMPS 327'], 'passed');
  assert.equal(progress(cs, s).passed, 9);
});

test('next semester: add, remove, and labs follow their course', () => {
  let s: PlanState = { ...start, next: { codes: [] } };
  s = toggleNext(cs, s, 'CHEM 241L');
  assert.deepEqual(nextSemester(cs, s).codes, ['CHEM 241', 'CHEM 241L']);
  s = toggleNext(cs, s, 'CHEM 241');
  assert.deepEqual(nextSemester(cs, s).codes, []);
  assert.equal(toggleNext(cs, s, 'CMPS 347'), s); // locked: refused
});

test('next semester: a choice drops out when its prerequisite is no longer met', () => {
  let s = mark(start, ['CMPS 241'], 'taking');
  s = toggleNext(cs, { ...s, next: { codes: [] } }, 'CMPS 242');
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
  assert.deepEqual(MOODLE.map((n) => matchCourse(cs, n)), ['CHEM 241', 'CHEM 241L', 'CMPS 241', 'PHYS 243L', 'PHYS 243', 'ENGL 001', 'MATH 241']);
  assert.equal(matchCourse(cs, 'CHEM241L - Beirut'), 'CHEM 241L');
  assert.equal(matchCourse(cs, 'BIOL 241 General Biology'), null);
  assert.equal(matchCourse(cs, 'Advanced General Physics'), null); // close is not enough
  assert.equal(matchCourse(cs, 'Introduction to Data Science'), 'CMPS 356'); // not the elective CMPS 004
  assert.equal(matchCourse(cs, 'CMPS004 Introduction to Data Science'), 'CMPS 004');
  assert.equal(matchCourse(cs, 'Materials Science'), null); // PHYS 450 or CHEM 453
});

test('moodle: current courses are picked up once, and your own changes stay', () => {
  const s = syncWithMoodle(cs, start, MOODLE);
  assert.deepEqual([...s.taking].sort(), [...sem(1), 'ENGL 001'].sort());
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
  assert.deepEqual(finishedCourses(cs, s, spring).map((c) => c.code).sort(), [...sem(1), 'ENGL 001'].sort());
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
  assert.match(text, /Social sciences, 4 of 4 credits still to choose.*SOCI 001 [^;]*\(2 cr\).*SOCI 003 Medical Sociology \(credits not listed by BAU\)/);
  assert.match(text, /MATH 248 Multivariable Calculus \(3 cr\), only if they pass MATH 241/);
  assert.ok(text.length < 17_000, `${text.length} characters`); // the server takes 24,000 with everything else
});

const dent = majorById('dentistry')!;
const dentSem = (...n: number[]) => dent.courses.filter((c) => c.semester && n.includes(c.semester)).map((c) => c.code);
const dentNew: PlanState = { ...emptyPlan, major: dent.id };
const check = (s: PlanState, names: string[], ended: string[] = []) => guessPassed(dent, syncWithMoodle(dent, s, names), names, ended);
// What second-year dentistry could look like on Moodle: some names with codes, some without.
const DENT_3 = ['BIOM225 - Beirut', 'FPRO223 - Beirut', 'Applied Microbiology and Infection Control', 'Oral Biology 1', 'PATH 223', 'OPER223 - Beirut'];

test('earlier semesters: worked out from this semester, so nothing already taken is suggested', () => {
  const s = check(dentNew, DENT_3);
  for (const code of dentSem(1, 2)) assert.equal(statusOf(dent, s, courseOf(dent, code)!), 'passed', code);
  assert.deepEqual([...s.guessed].sort(), dentSem(1, 2).sort());
  const next = nextSemester(dent, s);
  assert.ok(next.codes.length > 0 && !next.codes.some((c) => dentSem(1, 2).includes(c)), next.codes.join());
  assert.ok(next.codes.includes('FPRO 224'));
  assert.equal(check(s, DENT_3), s); // nothing new: same object
  const text = describePlan(dent, s);
  assert.match(text, /never confirmed these: .*ANAT 221/);
  assert.doesNotMatch(text, /doesn't know which courses/);
});

test('earlier semesters: a first semester assumes nothing', () => {
  const s = check(dentNew, dentSem(1));
  assert.deepEqual([s.passed, s.guessed, semesterUnknown(dent, s)], [[], [], false]);
});

test('earlier semesters: what you say wins over the guess', () => {
  let s = check(dentNew, DENT_3);
  s = check(mark(s, ['PHBS 223'], 'none'), DENT_3);
  assert.ok(!s.passed.includes('PHBS 223') && !s.guessed.includes('PHBS 223'));
  // Back on Moodle: you're repeating it, whatever noodle guessed.
  s = check(s, [...DENT_3, 'BCHM221 - Beirut']);
  assert.ok(s.taking.includes('BCHM 221') && !s.passed.includes('BCHM 221') && !s.guessed.includes('BCHM 221'));
  // A failed course isn't assumed passed the semester after.
  s = finish(s, 'PATH 223', false);
  assert.ok(!check(s, DENT_3.filter((n) => n !== 'PATH 223')).passed.includes('PATH 223'));
});

test('earlier semesters: one course alone only proves its prerequisites; ended courses count', () => {
  assert.deepEqual(check(dentNew, ['FPRO223 - Beirut']).passed.sort(), ['DANT 221', 'OPER 222']);
  assert.deepEqual(check(dentNew, [], ['Gross Anatomy']).passed, ['ANAT 221']);
});

test('earlier semesters: when Moodle says too little, noodle asks, and so does the AI', () => {
  const s = check(dentNew, ['Some Course']);
  assert.ok(semesterUnknown(dent, s));
  assert.match(describePlan(dent, s), /ask which semester they're in/);
  const third = tellTerm(dent, s, 3);
  assert.deepEqual([...third.passed].sort(), dentSem(1, 2).sort());
  assert.ok(!semesterUnknown(dent, third) && !semesterUnknown(dent, tellTerm(dent, s, 1)));
  // Correcting a guess down: the semester after it isn't guessed again.
  const second = check(tellTerm(dent, check(dentNew, DENT_3), 2), DENT_3);
  assert.deepEqual([...second.passed].sort(), dentSem(1).sort());
});

test('earlier semesters: changing major drops the guesses and keeps your own marks', () => {
  const s = leaveMajor(mark(check(dentNew, DENT_3), ['ANAT 221'], 'passed'));
  assert.deepEqual([s.passed, s.guessed, s.major], [['ANAT 221'], [], null]);
});

test('earlier semesters: every major works from any semester, and nothing done is suggested', () => {
  for (const m of everyMajor) {
    for (let term = 2; term <= m.semesters; term++) {
      const codes = m.courses.filter((c) => c.semester === term).map((c) => c.code);
      if (codes.length < 2) continue;
      const s = guessPassed(m, syncWithMoodle(m, { ...emptyPlan, major: m.id }, codes), codes, []);
      const before = m.courses.filter((c) => c.semester && c.semester < term).map((c) => c.code);
      const next = nextSemester(m, s).codes;
      assert.ok(!next.some((c) => before.includes(c) || codes.includes(c)), `${m.id} ${term}: ${next.join()}`);
      assert.ok(describePlan(m, s).length < 21_000, `${m.id} ${term}: ${describePlan(m, s).length}`);
    }
  }
});
