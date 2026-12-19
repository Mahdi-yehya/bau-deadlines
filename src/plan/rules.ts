// What you can take, what's locked and why. Pure logic, so it can be unit-tested.
// The AI never decides this: it only gets to explain what these rules worked out.

import type { BlockKind, Group, GroupId, Major, PlanCourse, PlanState } from './types';

/** open: can be taken next semester, as long as you pass what you're taking now. */
export type Status = 'passed' | 'taking' | 'open' | 'locked';

export const courseOf = (major: Major, code: string) => major.courses.find((c) => c.code === code);

/** Prerequisites you haven't passed and aren't taking now. */
export function missingPre(state: PlanState, course: PlanCourse): string[] {
  return (course.pre ?? []).filter((p) => !state.passed.includes(p) && !state.taking.includes(p));
}

/** Courses you're taking now that this one depends on. */
export function ifYouPass(state: PlanState, course: PlanCourse): string[] {
  return (course.pre ?? []).filter((p) => !state.passed.includes(p) && state.taking.includes(p));
}

export function statusOf(major: Major, state: PlanState, course: PlanCourse): Status {
  if (state.passed.includes(course.code)) return 'passed';
  if (state.taking.includes(course.code)) return 'taking';
  if (missingPre(state, course).length) return 'locked';
  // A lab is locked while the course it goes with is.
  for (const code of course.co ?? []) {
    const other = courseOf(major, code);
    if (other && statusOf(major, state, other) === 'locked') return 'locked';
  }
  return 'open';
}

/** Courses that ask for this one directly. */
export const unlocks = (major: Major, code: string): PlanCourse[] => major.courses.filter((c) => c.pre?.includes(code));

/** Every required course that can't be taken until this one is passed, directly or further down. */
export function blockedWithout(major: Major, code: string): PlanCourse[] {
  const found = new Set<string>();
  const walk = (from: string) => {
    for (const c of unlocks(major, from)) {
      if (found.has(c.code)) continue;
      found.add(c.code);
      walk(c.code);
    }
  };
  walk(code);
  return major.courses.filter((c) => c.semester !== undefined && found.has(c.code));
}

// --- Credits ---------------------------------------------------------------------------------

const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const total = (courses: PlanCourse[]) => sum(courses.map((c) => c.credits));

/** required: BAU gives it a semester. The others are yours to choose. */
export const kindOf = (major: Major, c: PlanCourse): BlockKind | 'required' =>
  c.semester !== undefined ? 'required' : (major.groups.find((g) => g.id === c.group)?.kind ?? 'elective');

export const blockTotal = (major: Major, kind: BlockKind) => sum(major.blocks.filter((b) => b.kind === kind).map((b) => b.credits));

/** The major with the credits you filled in, where BAU's list has none. Use this one everywhere else. */
export function withYourCredits(major: Major, state: PlanState): Major {
  if (!Object.keys(state.credits).length) return major;
  return { ...major, courses: major.courses.map((c) => (c.credits === 0 && state.credits[c.code] ? { ...c, credits: state.credits[c.code] } : c)) };
}

export function setCredits(state: PlanState, code: string, credits: number): PlanState {
  return { ...state, credits: { ...state.credits, [code]: credits } };
}

export type Count = { passed: number; taking: number; total: number };

/** Credits that count, up to `cap`: more than BAU asks for in one list doesn't help another. */
function count(state: PlanState, courses: PlanCourse[], cap: number): Count {
  const passed = Math.min(cap, total(courses.filter((c) => state.passed.includes(c.code))));
  const taking = Math.min(cap - passed, total(courses.filter((c) => state.taking.includes(c.code))));
  return { passed, taking, total: cap };
}

/** Courses you can choose from in one list. A required course isn't a choice. */
export const groupCourses = (major: Major, id: string) => major.courses.filter((c) => c.group === id && c.semester === undefined);
/** The major's own electives, outside any list. */
export const electives = (major: Major) => major.courses.filter((c) => !c.group && c.semester === undefined);

/** How far you are with one list, e.g. 2 of 4 credits of social sciences. */
export function groupCount(major: Major, state: PlanState, id: string): Count {
  const cap = major.groups.find((g) => g.id === id)?.credits ?? 0;
  const n = count(state, groupCourses(major, id), cap);
  const passed = Math.min(cap, n.passed + (state.counted[id] ?? 0)); // what you counted yourself
  return { passed, taking: Math.min(cap - passed, n.taking), total: cap };
}

export const electiveCount = (major: Major, state: PlanState): Count =>
  count(state, electives(major), blockTotal(major, 'elective') - sum(major.groups.filter((g) => g.kind === 'elective').map((g) => g.credits)));

/** Count one credit more or less in a list BAU doesn't publish. */
export function countByHand(major: Major, state: PlanState, id: string, by: 1 | -1): PlanState {
  const { total } = groupCount(major, state, id);
  const n = Math.min(total, Math.max(0, (state.counted[id] ?? 0) + by));
  return n === (state.counted[id] ?? 0) ? state : { ...state, counted: { ...state.counted, [id]: n } };
}

/** One kind of credits over all its lists, with what was counted by hand before. */
function kindCount(major: Major, state: PlanState, kind: BlockKind): Count {
  const groups = major.groups.filter((g) => g.kind === kind).map((g) => groupCount(major, state, g.id));
  if (kind === 'elective') groups.push(electiveCount(major, state));
  const before = kind === 'university' || kind === 'science' ? state.extra[kind] : 0;
  const cap = blockTotal(major, kind);
  const passed = Math.min(cap, sum(groups.map((g) => g.passed)) + before);
  return { passed, taking: Math.min(cap - passed, sum(groups.map((g) => g.taking))), total: cap };
}

export const KINDS: BlockKind[] = ['university', 'faculty', 'science', 'elective'];
const noRoom = (): Room => ({ university: 0, faculty: 0, science: 0, elective: 0 });

/** Credits that count towards the degree. */
export function progress(major: Major, state: PlanState): Count {
  const required = major.courses.filter((c) => c.semester !== undefined);
  const parts = [count(state, required, total(required)), ...KINDS.map((k) => kindCount(major, state, k))];
  return { passed: sum(parts.map((p) => p.passed)), taking: sum(parts.map((p) => p.taking)), total: major.credits };
}

// --- Next semester ---------------------------------------------------------------------------

/** Credits BAU's plan expects around now, for you to pick courses for. */
export type Room = Record<BlockKind, number>;
export type Next = { codes: string[]; room: Room };

/** Suggestions stop at a semester's end once there are this many credits: a normal, full load. */
const FULL = 15;
/** Never suggest something BAU puts this far ahead of where you are. */
const LOOK_AHEAD = 1;
/** BAU's limit for a summer semester, the same in every faculty. */
export const SUMMER_MAX = 9;

export const isSummer = (major: Major, term: number) => !!major.summers?.includes(term);

/** A term's number the way BAU counts: summers have their own. */
export function termNumber(major: Major, term: number): number {
  const summer = isSummer(major, term);
  let n = 0;
  for (let t = 1; t <= term; t++) if (isSummer(major, t) === summer) n++;
  return n;
}

/** Credits BAU itself puts in one term. */
export const planned = (major: Major, term: number) =>
  total(major.courses.filter((c) => c.semester === term)) + sum(major.blocks.filter((b) => b.semester === term).map((b) => b.credits));

/** The term you're in now or finished last, plus one: the one after the last term you did at least half of. */
function position(major: Major, state: PlanState): number {
  for (let t = major.semesters; t >= 1; t--) {
    const required = major.courses.filter((c) => c.semester === t);
    if (required.length && total(required.filter((c) => has(state, c.code))) * 2 >= total(required)) return t + 1;
  }
  return 1;
}

/** Something of BAU's plan up to this term that you still have to take and can. */
function leftIn(major: Major, state: PlanState, term: number): boolean {
  if (major.courses.some((c) => c.semester === term && statusOf(major, state, c) === 'open')) return true;
  return KINDS.some((k) => {
    if (!major.blocks.some((b) => b.kind === k && b.semester === term)) return false;
    const n = kindCount(major, state, k);
    return sum(major.blocks.filter((b) => b.kind === k && b.semester <= term).map((b) => b.credits)) > n.passed + n.taking;
  });
}

/** The term you'd register for next. A summer only while there's something in it and you didn't skip it. */
export function nextTerm(major: Major, state: PlanState): { term: number; summer: boolean; skipped: number | null } {
  let term = position(major, state);
  let skipped: number | null = null;
  while (isSummer(major, term)) {
    const left = leftIn(major, state, term);
    if (left && !state.skipped.includes(term)) return { term, summer: true, skipped: null };
    if (left) skipped = term;
    term++;
  }
  return { term: Math.min(term, major.semesters), summer: false, skipped };
}

/** BAU's limits for the next term. Where its own plan goes past the rule, the plan counts. */
export function limits(major: Major, state: PlanState): { min: number; max: number; summer: boolean; overRule: boolean } {
  const { term, summer } = nextTerm(major, state);
  const own = planned(major, term);
  if (summer) return { min: 0, max: Math.max(SUMMER_MAX, own), summer, overRule: own > SUMMER_MAX };
  return { min: Math.min(major.minCredits, own), max: Math.max(major.maxCredits, own), summer, overRule: own > major.maxCredits };
}

/**
 * noodle's suggestion: follow BAU's order, starting with whatever is still missing from earlier
 * semesters. Inside a semester, the courses that hold up the most others come first. Where you can
 * choose, it only says how many credits there's room for: picking is up to you.
 */
export function suggestNext(major: Major, state: PlanState): Next {
  const out: Next = { codes: [], room: noRoom() };
  const open = major.courses.filter((c) => c.semester !== undefined && statusOf(major, state, c) === 'open');
  const mandatory = groupCourses(major, 'mandatory').filter((c) => statusOf(major, state, c) === 'open');
  const covered = Object.fromEntries(
    KINDS.map((k) => {
      const n = kindCount(major, state, k);
      return [k, n.passed + n.taking];
    }),
  ) as Room;
  const { term, summer } = nextTerm(major, state);
  const { max } = limits(major, state);
  let credits = 0;
  let start = 0; // the first semester with something left to take

  for (let s = 1; s <= major.semesters; s++) {
    const courses = open
      .filter((c) => c.semester === s)
      .sort((a, b) => blockedWithout(major, b.code).length - blockedWithout(major, a.code).length);
    // Credits BAU expects by the end of this semester, minus what you have.
    const due = (kind: BlockKind) =>
      Math.max(0, sum(major.blocks.filter((b) => b.kind === kind && b.semester <= s).map((b) => b.credits)) - covered[kind]);
    if (!courses.length && !KINDS.some((k) => due(k) > 0)) continue;

    if (!start) start = s;
    // A summer is short: only what BAU put up to there. Otherwise, up to one regular semester ahead.
    const reach = Math.max(start, term);
    const ahead = Array.from({ length: Math.max(0, s - reach) }, (_, i) => reach + 1 + i).filter((t) => !isSummer(major, t)).length;
    if (summer ? s > term : credits >= FULL || ahead > LOOK_AHEAD) break;

    const left = () => max - credits;
    // A lab comes after the course it goes with, so the course is already in.
    for (const c of [...courses.filter((x) => !x.co), ...courses.filter((x) => x.co)]) {
      if (out.codes.includes(c.code)) continue;
      const group = together(major, state, c, out.codes);
      if (!group || total(group) > left()) continue;
      out.codes.push(...group.map((x) => x.code));
      credits += total(group);
    }
    const elective = due('elective');
    if (elective <= left()) {
      out.room.elective += elective;
      covered.elective += elective;
      credits += elective;
    }
    // Everyone takes the mandatory courses, so those can be suggested by name.
    for (const c of mandatory) {
      if (out.codes.includes(c.code) || c.credits > Math.min(due('university'), left())) continue;
      out.codes.push(c.code);
      covered.university += c.credits;
      credits += c.credits;
    }
    for (const kind of ['university', 'faculty', 'science'] as const) {
      const n = Math.min(due(kind), left());
      out.room[kind] += n;
      covered[kind] += n;
      credits += n;
    }
  }
  return out;
}

/** A course with everything that has to be taken with it and isn't there yet. Null: one of those is locked. */
function together(major: Major, state: PlanState, course: PlanCourse, chosen: string[]): PlanCourse[] | null {
  const group: PlanCourse[] = [];
  const add = (c: PlanCourse): boolean => {
    if (group.includes(c)) return true;
    if (statusOf(major, state, c) !== 'open') return false;
    group.push(c);
    return (c.co ?? []).every((code) => {
      if (has(state, code) || chosen.includes(code)) return true;
      const other = courseOf(major, code);
      return other ? add(other) : true;
    });
  };
  return add(course) ? group.reverse() : null;
}

const has = (state: PlanState, code: string) => state.passed.includes(code) || state.taking.includes(code);

/** Your choice if you made one, else noodle's suggestion. Drops anything you can't take (any more). */
export function nextSemester(major: Major, state: PlanState): Next & { credits: number; yours: boolean } {
  const suggested = suggestNext(major, state);
  let codes = (state.next?.codes ?? suggested.codes).filter((code) => {
    const c = courseOf(major, code);
    return c && statusOf(major, state, c) === 'open';
  });
  // Without the course it goes with, a lab drops out, and so does whatever goes with that lab.
  for (let before = -1; before !== codes.length; ) {
    before = codes.length;
    codes = codes.filter((code) => (courseOf(major, code)!.co ?? []).every((x) => has(state, x) || codes.includes(x)));
  }
  const picked = codes.map((code) => courseOf(major, code)!);
  const credits = total(picked);

  // What you picked yourself fills the room the suggestion left.
  const room = { ...suggested.room };
  let left = Math.max(0, limits(major, state).max - credits);
  for (const kind of KINDS) {
    const filled = total(picked.filter((c) => kindOf(major, c) === kind && !suggested.codes.includes(c.code)));
    room[kind] = Math.min(left, Math.max(0, room[kind] - filled));
    left -= room[kind];
  }
  return { codes, room, credits, yours: state.next !== null };
}

/** Adds a course (with the course a lab goes with) or removes it (with its lab). */
export function toggleNext(major: Major, state: PlanState, code: string): PlanState {
  const now = nextSemester(major, state);
  const course = courseOf(major, code);
  if (!course) return state;
  let codes: string[];
  if (now.codes.includes(code)) {
    const gone = new Set([code]);
    for (let size = 0; size !== gone.size; ) {
      size = gone.size;
      for (const x of now.codes) if (courseOf(major, x)?.co?.some((y) => gone.has(y))) gone.add(x);
    }
    codes = now.codes.filter((x) => !gone.has(x));
  } else {
    if (statusOf(major, state, course) !== 'open' || course.credits === 0) return state; // no credits: ask for them first
    const group = together(major, state, course, now.codes);
    if (!group) return state;
    codes = [...now.codes, ...group.map((x) => x.code)];
  }
  return { ...state, next: { codes } };
}

// --- What you tell noodle ----------------------------------------------------------------------

/** Mark courses as passed, being taken now, or neither. */
export function mark(state: PlanState, codes: string[], as: 'passed' | 'taking' | 'none'): PlanState {
  const without = (list: string[]) => list.filter((c) => !codes.includes(c));
  return {
    ...state,
    guessed: without(state.guessed), // your word replaces noodle's guess
    notPassed: as === 'none' ? [...without(state.notPassed), ...codes] : without(state.notPassed),
    passed: as === 'passed' ? [...without(state.passed), ...codes] : without(state.passed),
    taking: as === 'taking' ? [...without(state.taking), ...codes] : without(state.taking),
  };
}

// --- Moodle ------------------------------------------------------------------------------------

// Words BAU adds to a course's name that don't change which course it is.
const NOISE = new Set(['lecture', 'lec', 'section', 'sec', 'group', 'beirut', 'debbieh', 'tripoli', 'bekaa', 'campus', 'fall', 'spring', 'summer']);
const ROMAN = ['', 'i', 'ii', 'iii', 'iv', 'v'];
const words = (name: string) =>
  name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ') // "(15:00-18:00)"
    .replace(/&/g, ' and ')
    .replace(/\blab\b\.?/g, 'laboratory')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w && !NOISE.has(w) && !/^\d+$/.test(w))
    .join(' ');

/** Which course of the plan a Moodle course is, from the code or the exact title in its name. */
export function matchCourse(major: Major, moodleName: string): string | null {
  const m = /\b([A-Z]{3,5})\s?-?(\d{3})(L?)\b/.exec(moodleName);
  if (m) {
    const code = `${m[1]} ${m[2]}`;
    const lab = `${code}L`;
    if ((m[3] || /\blab/i.test(moodleName)) && courseOf(major, lab)) return lab;
    return !m[3] && courseOf(major, code) ? code : null;
  }
  const named = (name: string) => major.courses.filter((c) => [c.title, ...(c.aka ?? [])].some((t) => words(t) === name));
  const exact = named(words(moodleName));
  // "Oral Biology 1" is BAU's "Oral Biology I".
  const same = exact.length ? exact : named(words(moodleName.replace(/\b[1-5]\b/g, (n) => ROMAN[Number(n)])));
  // Two courses can share a title: your major's own comes first, and otherwise noodle doesn't guess.
  const own = same.filter((c) => !c.group);
  const best = own.length ? own : same;
  return best.length === 1 ? best[0].code : null;
}

/**
 * Picks up your current courses from Moodle. Only courses not seen before are marked "taking now",
 * so anything you changed by hand stays. Returns the same object when nothing changed.
 */
export function syncWithMoodle(major: Major, state: PlanState, moodleNames: string[]): PlanState {
  const found = [...new Set(moodleNames.map((n) => matchCourse(major, n)).filter((c): c is string => c !== null))];
  const fresh = found.filter((c) => !state.seen.includes(c));
  if (!fresh.length) return state;
  // A course noodle guessed you passed but you're in now: the guess was wrong.
  const wrong = fresh.filter((c) => state.guessed.includes(c));
  const add = fresh.filter((c) => wrong.includes(c) || !has(state, c));
  return {
    ...state,
    passed: state.passed.filter((c) => !wrong.includes(c)),
    guessed: state.guessed.filter((c) => !wrong.includes(c)),
    seen: [...state.seen, ...fresh],
    taking: [...state.taking, ...add],
    // A new semester started: last semester's choice has done its job.
    next: add.length ? null : state.next,
  };
}

/** The term of BAU's plan most of these courses are in. Null when there's too little to go on. */
function termOf(major: Major, codes: string[]): number | null {
  let best: { term: number; credits: number } | null = null;
  for (let term = 1; term <= major.semesters; term++) {
    const here = major.courses.filter((c) => c.semester === term && codes.includes(c.code));
    // One course could be a repeat or taken early. On a tie the earlier term wins: it assumes less.
    if (here.length >= 2 && total(here) > (best?.credits ?? 0)) best = { term, credits: total(here) };
  }
  return best?.term ?? null;
}

/** The term you're in now, from your courses on Moodle. */
export const currentTerm = (major: Major, state: PlanState) => termOf(major, state.taking.filter((c) => state.seen.includes(c)));

/** noodle can't tell how far you are, and you haven't said. */
export const semesterUnknown = (major: Major, state: PlanState) =>
  !state.toldSemester && !state.passed.length && currentTerm(major, state) === null;

const requiredBefore = (major: Major, term: number) =>
  major.courses.filter((c) => c.semester !== undefined && c.semester < term).map((c) => c.code);

/**
 * Works out what you passed before, so you don't have to enter it: what your current courses ask for,
 * courses of earlier semesters still on your Moodle, and the required courses of the terms before
 * this one. Never touches what you marked yourself. Returns the same object when nothing changed.
 */
export function guessPassed(major: Major, state: PlanState, moodleNames: string[], endedNames: string[]): PlanState {
  const match = (names: string[]) => names.map((n) => matchCourse(major, n)).filter((c): c is string => c !== null);
  const now = match(moodleNames).filter((c) => state.taking.includes(c));
  const guess = new Set(match(endedNames));
  const term = termOf(major, now);
  if (term !== null) requiredBefore(major, term).forEach((c) => guess.add(c));
  const visited = new Set<string>();
  const before = (code: string) => {
    if (visited.has(code)) return;
    visited.add(code);
    for (const p of courseOf(major, code)?.pre ?? []) {
      if (courseOf(major, p)) guess.add(p);
      before(p);
    }
  };
  [...now, ...guess].forEach(before);
  const fresh = [...guess].filter((c) => !has(state, c) && !state.notPassed.includes(c));
  if (!fresh.length) return state;
  return { ...state, passed: [...state.passed, ...fresh], guessed: [...state.guessed, ...fresh], next: null };
}

/** You said which term you're in: everything required before it counts as passed, the guesses after it don't. */
export function tellTerm(major: Major, state: PlanState, term: number): PlanState {
  const before = requiredBefore(major, term).filter((c) => !state.taking.includes(c));
  const wrong = state.guessed.filter((c) => !before.includes(c));
  return { ...mark(mark(state, wrong, 'none'), before, 'passed'), toldSemester: true, next: null };
}

/** Forget what only made sense for this major. What you marked yourself stays. */
export function leaveMajor(state: PlanState): PlanState {
  return { ...state, major: null, next: null, skipped: [], toldSemester: false, passed: state.passed.filter((c) => !state.guessed.includes(c)), guessed: [] };
}

/** Courses you were taking that are gone from Moodle: noodle asks whether you passed them. */
export function finishedCourses(major: Major, state: PlanState, moodleNames: string[]): PlanCourse[] {
  if (!moodleNames.length) return []; // Moodle not loaded, or empty between semesters: don't guess
  const now = new Set(moodleNames.map((n) => matchCourse(major, n)));
  return major.courses.filter((c) => state.taking.includes(c.code) && state.seen.includes(c.code) && !now.has(c.code));
}

/** The answer to "did you pass it?". A course not passed can be picked up from Moodle again later. */
export function finish(state: PlanState, code: string, passed: boolean): PlanState {
  const next = mark(state, [code], passed ? 'passed' : 'none');
  return passed ? next : { ...next, seen: next.seen.filter((c) => c !== code) };
}

// --- For Ask noodle -----------------------------------------------------------------------------

const list = (codes: string[]) => codes.join(' and ');
const creditText = (c: PlanCourse) => (c.credits ? `${c.credits} cr` : 'credits not listed by BAU');

const GROUP_NAMES: Record<GroupId, string> = {
  mandatory: 'University mandatory courses',
  social: 'Social sciences',
  humanities: 'Humanities',
  other: 'Other university electives',
  science: 'General science electives (MATH, PHYS, CHEM)',
  university: 'University electives',
  faculty: 'Faculty electives',
  unnamed: "Credits BAU doesn't name",
};
const groupName = (g: Group) => g.name ?? (GROUP_NAMES as Record<string, string | undefined>)[g.id] ?? g.id;
const KIND_NAMES: Record<BlockKind, string> = {
  university: 'university requirement credits',
  faculty: 'faculty elective credits',
  science: 'general science elective credits (MATH, PHYS or CHEM)',
  elective: 'departmental elective credits',
};
/** Lists for the AI stop here: the whole question has to fit in what the server takes. */
const CHOICES_SHOWN = 40;

/** A term in words: "semester 3" or "summer 1". */
const termName = (major: Major, term: number) => `${isSummer(major, term) ? 'summer' : 'semester'} ${termNumber(major, term)}`;

/** The plan in words, for the AI. Everything in it was worked out by the rules above. */
export function describePlan(major: Major, state: PlanState): string {
  const p = progress(major, state);
  const next = nextSemester(major, state);
  const limit = limits(major, state);
  const upcoming = nextTerm(major, state);
  const label = (c: PlanCourse) => `${c.code} ${c.title} (${creditText(c)})`;
  const by = (s: Status, courses: PlanCourse[]) => courses.filter((c) => statusOf(major, state, c) === s);
  const required = major.courses.filter((c) => c.semester !== undefined);
  const lines = (title: string, courses: PlanCourse[], extra: (c: PlanCourse) => string) => [
    '',
    `${title}:`,
    ...(courses.length ? courses.map((c) => `- ${label(c)}${extra(c)}`) : ['- none']),
  ];
  const condition = (c: PlanCourse) => {
    const now = ifYouPass(state, c);
    return `${now.length ? `, only if they pass ${list(now)}` : ''}${c.asks ? `, BAU also asks: ${c.asks}` : ''}`;
  };
  const needs = (c: PlanCourse) => {
    const missing = missingPre(state, c);
    return missing.length ? `, needs ${list(missing)} first` : `, goes with ${list(c.co ?? [])}`;
  };
  const left = (n: Count) => n.total - n.passed - n.taking;
  // Long lists, so one line each and only while there are credits left to take from them.
  const choices = major.groups.flatMap((g) => {
    const n = groupCount(major, state, g.id);
    const courses = groupCourses(major, g.id);
    const open = by('open', courses);
    const locked = by('locked', courses);
    if (left(n) <= 0) return ['', `${groupName(g)}: all ${n.total} credits passed or being taken.`];
    const more = (all: PlanCourse[]) => (all.length > CHOICES_SHOWN ? `; and ${all.length - CHOICES_SHOWN} more in the app` : '');
    if (!courses.length) return ['', `${groupName(g)}, ${left(n)} of ${n.total} credits still to choose. BAU doesn't publish the list.${g.note ? ` ${g.note}` : ''}`];
    return [
      '',
      `${groupName(g)}, ${left(n)} of ${n.total} credits still to choose. They can take: ${open.slice(0, CHOICES_SHOWN).map((c) => `${label(c)}${condition(c)}${c.unsure ? ' [prerequisites not listed]' : ''}`).join('; ') || 'nothing now'}${more(open)}.`,
      ...(g.note ? [g.note] : []),
      ...(locked.length ? [`Locked: ${locked.slice(0, CHOICES_SHOWN).map((c) => `${c.code} ${c.title}${needs(c)}`).join('; ')}${more(locked)}.`] : []),
    ];
  });
  const kinds = KINDS.filter((k) => blockTotal(major, k) > 0);
  const room = kinds.filter((k) => next.room[k]).map((k) => `${next.room[k]} cr of ${KIND_NAMES[k].replace(' credits', 's').replace(' (MATH, PHYS or CHEM)', '')}`);
  const own = electives(major);

  return [
    `Semester plan, ${major.name} at BAU (from ${major.source ?? "BAU's website"}, ${major.checked}; the app checked every prerequisite):`,
    ...(major.note ? [major.note] : []),
    `Credits: ${p.passed} of ${p.total} passed, ${p.taking} more from this semester's courses in the plan.`,
    `Still to take, after this semester: ${kinds.map((k) => `${left(kindCount(major, state, k))} ${KIND_NAMES[k]}`).join(', ')}.`,
    `BAU's limits: ${major.minCredits} to ${major.maxCredits} credits a semester, ${SUMMER_MAX} in summer. 21 is possible only with approval (CGPA 3.33 or more and 34 credits earned, or the graduation year).`,
    ...(limit.overRule ? [`BAU's own plan has ${limit.max} credits in ${termName(major, upcoming.term)}, more than that limit.`] : []),
    ...(semesterUnknown(major, state)
      ? ["noodle doesn't know which courses they already passed or which semester they're in. Before suggesting any courses, ask which semester they're in. Don't present the suggestion below as theirs until you know: it assumes they're new."]
      : []),
    ...lines('Passed', by('passed', major.courses), () => ''),
    ...(state.guessed.length
      ? [
          `The student never confirmed these: ${state.guessed.join(', ')}. noodle worked them out from their courses on Moodle and BAU's plan. Treat them as passed and never suggest them. When you suggest a semester, say in one short sentence that you assumed they passed their earlier courses, and that they can correct it in My plan. If they tell you they didn't pass one, believe them.`,
          "noodle can't see which university courses or electives they took in earlier semesters. If you mention one, say it's only if they haven't taken it already.",
        ]
      : []),
    ...(state.extra.university || state.extra.science
      ? [`- also counted by hand, without course names: ${state.extra.university} university and ${state.extra.science} science credits`]
      : []),
    ...lines('Taking now', by('taking', major.courses), (c) => {
      const blocked = blockedWithout(major, c.code);
      return blocked.length ? `; if failed, these required courses wait: ${blocked.map((b) => b.code).join(', ')}` : '; no required course waits for it';
    }),
    '',
    `Planned for next semester${limit.summer ? `, which is a summer semester in BAU's plan (${limit.max} credits at most)` : ''} (${next.yours ? "the student's own choice" : "noodle's suggestion"}, ${next.credits} credits):`,
    ...next.codes.map((code) => `- ${label(courseOf(major, code)!)}${condition(courseOf(major, code)!)}`),
    ...(next.credits ? [] : ['- nothing']),
    ...(room.length ? [`Room left to choose, not counted above: ${room.join(', ')}. The lists are below.`] : []),
    "If a course here is clearly one of their courses this semester on Moodle under another name, they're already taking it: don't suggest it.",
    ...lines('Required courses they can take next semester', by('open', required), (c) => `, BAU puts it in ${termName(major, c.semester!)}${condition(c)}`),
    ...lines('Required courses still locked', by('locked', required), needs),
    ...(own.length
      ? [
          ...lines(`${major.electives?.name ?? 'Departmental electives'} they can take`, by('open', own).slice(0, CHOICES_SHOWN), condition),
          ...lines(`${major.electives?.name ?? 'Departmental electives'} still locked`, by('locked', own).slice(0, CHOICES_SHOWN), needs),
        ]
      : []),
    ...choices,
    '',
    "Where credits or prerequisites aren't listed, BAU's pages don't give them: say so and don't guess.",
  ].join('\n');
}
