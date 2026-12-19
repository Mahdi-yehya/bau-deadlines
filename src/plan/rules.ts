// What you can take, what's locked and why. Pure logic, so it can be unit-tested.
// The AI never decides this: it only gets to explain what these rules worked out.

import type { BlockKind, GroupId, Major, PlanCourse, PlanState } from './types';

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

/** How far you are with one list, e.g. 2 of 4 credits of social sciences. */
export const groupCount = (major: Major, state: PlanState, id: GroupId): Count =>
  count(state, major.courses.filter((c) => c.group === id), major.groups.find((g) => g.id === id)?.credits ?? 0);

export const electiveCount = (major: Major, state: PlanState): Count =>
  count(state, major.courses.filter((c) => kindOf(major, c) === 'elective'), blockTotal(major, 'elective'));

/** One kind of credits over all its lists, with what was counted by hand before. */
function kindCount(major: Major, state: PlanState, kind: BlockKind): Count {
  if (kind === 'elective') return electiveCount(major, state);
  const groups = major.groups.filter((g) => g.kind === kind).map((g) => groupCount(major, state, g.id));
  const cap = blockTotal(major, kind);
  const passed = Math.min(cap, sum(groups.map((g) => g.passed)) + state.extra[kind]);
  return { passed, taking: Math.min(cap - passed, sum(groups.map((g) => g.taking))), total: cap };
}

const KINDS: BlockKind[] = ['university', 'science', 'elective'];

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

/**
 * noodle's suggestion: follow BAU's order, starting with whatever is still missing from earlier
 * semesters. Inside a semester, the courses that hold up the most others come first. Where you can
 * choose, it only says how many credits there's room for: picking is up to you.
 */
export function suggestNext(major: Major, state: PlanState): Next {
  const out: Next = { codes: [], room: { university: 0, science: 0, elective: 0 } };
  const open = major.courses.filter((c) => c.semester !== undefined && statusOf(major, state, c) === 'open');
  const mandatory = major.courses.filter((c) => c.group === 'mandatory' && statusOf(major, state, c) === 'open');
  const covered = Object.fromEntries(
    KINDS.map((k) => {
      const n = kindCount(major, state, k);
      return [k, n.passed + n.taking];
    }),
  ) as Room;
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
    if (credits >= FULL || s > start + LOOK_AHEAD) break;

    const left = () => major.maxCredits - credits;
    for (const c of courses) {
      if (c.credits > left()) continue;
      // A lab needs its course passed, under way, or in the same semester.
      if ((c.co ?? []).some((x) => !has(state, x) && !out.codes.includes(x))) continue;
      out.codes.push(c.code);
      credits += c.credits;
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
    for (const kind of ['university', 'science'] as const) {
      const n = Math.min(due(kind), left());
      out.room[kind] += n;
      covered[kind] += n;
      credits += n;
    }
  }
  return out;
}

const has = (state: PlanState, code: string) => state.passed.includes(code) || state.taking.includes(code);

/** Your choice if you made one, else noodle's suggestion. Drops anything you can't take (any more). */
export function nextSemester(major: Major, state: PlanState): Next & { credits: number; yours: boolean } {
  const suggested = suggestNext(major, state);
  let codes = (state.next?.codes ?? suggested.codes).filter((code) => {
    const c = courseOf(major, code);
    return c && statusOf(major, state, c) === 'open';
  });
  codes = codes.filter((code) => (courseOf(major, code)!.co ?? []).every((x) => has(state, x) || codes.includes(x)));
  const picked = codes.map((code) => courseOf(major, code)!);
  const credits = total(picked);

  // What you picked yourself fills the room the suggestion left.
  const room = { ...suggested.room };
  let left = Math.max(0, major.maxCredits - credits);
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
    codes = now.codes.filter((x) => x !== code && !courseOf(major, x)?.co?.includes(code));
  } else {
    if (statusOf(major, state, course) !== 'open' || course.credits === 0) return state; // no credits: ask for them first
    const together = (course.co ?? []).filter((x) => !has(state, x) && !now.codes.includes(x));
    codes = [...now.codes, ...together, code];
  }
  return { ...state, next: { codes } };
}

// --- What you tell noodle ----------------------------------------------------------------------

/** Mark courses as passed, being taken now, or neither. */
export function mark(state: PlanState, codes: string[], as: 'passed' | 'taking' | 'none'): PlanState {
  const without = (list: string[]) => list.filter((c) => !codes.includes(c));
  return {
    ...state,
    passed: as === 'passed' ? [...without(state.passed), ...codes] : without(state.passed),
    taking: as === 'taking' ? [...without(state.taking), ...codes] : without(state.taking),
  };
}

// --- Moodle ------------------------------------------------------------------------------------

// Words BAU adds to a course's name that don't change which course it is.
const NOISE = new Set(['lecture', 'lec', 'section', 'sec', 'group', 'beirut', 'debbieh', 'tripoli', 'bekaa', 'campus', 'fall', 'spring', 'summer']);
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
  const name = words(moodleName);
  const same = major.courses.filter((c) => [c.title, ...(c.aka ?? [])].some((t) => words(t) === name));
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
  const add = fresh.filter((c) => !has(state, c));
  return {
    ...state,
    seen: [...state.seen, ...fresh],
    taking: [...state.taking, ...add],
    // A new semester started: last semester's choice has done its job.
    next: add.length ? null : state.next,
  };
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
};

/** The plan in words, for the AI. Everything in it was worked out by the rules above. */
export function describePlan(major: Major, state: PlanState): string {
  const p = progress(major, state);
  const next = nextSemester(major, state);
  const label = (c: PlanCourse) => `${c.code} ${c.title} (${creditText(c)})`;
  const by = (s: Status, kind: 'required' | 'elective') =>
    major.courses.filter((c) => kindOf(major, c) === kind && statusOf(major, state, c) === s);
  const all = (s: Status) => major.courses.filter((c) => statusOf(major, state, c) === s);
  const lines = (title: string, courses: PlanCourse[], extra: (c: PlanCourse) => string) => [
    '',
    `${title}:`,
    ...(courses.length ? courses.map((c) => `- ${label(c)}${extra(c)}`) : ['- none']),
  ];
  const condition = (c: PlanCourse) => {
    const now = ifYouPass(state, c);
    return now.length ? `, only if they pass ${list(now)}` : '';
  };
  const needs = (c: PlanCourse) => {
    const missing = missingPre(state, c);
    return missing.length ? `, needs ${list(missing)} first` : `, goes with ${list(c.co ?? [])}`;
  };
  const left = (n: Count) => n.total - n.passed - n.taking;
  // Long lists, so one line each and only while there are credits left to take from them.
  const choices = major.groups.flatMap((g) => {
    const n = groupCount(major, state, g.id);
    const courses = major.courses.filter((c) => c.group === g.id);
    const open = courses.filter((c) => statusOf(major, state, c) === 'open');
    const locked = courses.filter((c) => statusOf(major, state, c) === 'locked');
    if (left(n) <= 0) return ['', `${GROUP_NAMES[g.id]}: all ${n.total} credits passed or being taken.`];
    return [
      '',
      `${GROUP_NAMES[g.id]}, ${left(n)} of ${n.total} credits still to choose. They can take: ${open.map((c) => `${label(c)}${condition(c)}${c.unsure ? ' [prerequisites not listed]' : ''}`).join('; ') || 'nothing now'}.`,
      ...(locked.length ? [`Locked: ${locked.map((c) => `${c.code} ${c.title}${needs(c)}`).join('; ')}.`] : []),
    ];
  });
  const room = [
    next.room.university && `${next.room.university} cr of university requirements`,
    next.room.science && `${next.room.science} cr of general science electives`,
    next.room.elective && `${next.room.elective} cr of departmental electives`,
  ].filter(Boolean);

  return [
    `Semester plan, ${major.name} at BAU (from BAU's website, ${major.checked}; the app checked every prerequisite):`,
    `Credits: ${p.passed} of ${p.total} passed, ${p.taking} more from this semester's courses in the plan.`,
    `Still to take, after this semester: ${left(kindCount(major, state, 'university'))} university requirement credits, ${left(kindCount(major, state, 'science'))} general science elective credits (MATH, PHYS or CHEM), ${left(electiveCount(major, state))} departmental elective credits.`,
    `BAU's limits: ${major.minCredits} to ${major.maxCredits} credits a semester, 9 in summer. 21 is possible only with approval (CGPA 3.33 or more and 34 credits earned, or the graduation year).`,
    ...lines('Passed', all('passed'), () => ''),
    ...(state.extra.university || state.extra.science
      ? [`- also counted by hand, without course names: ${state.extra.university} university and ${state.extra.science} science credits`]
      : []),
    ...lines('Taking now', all('taking'), (c) => {
      const blocked = blockedWithout(major, c.code);
      return blocked.length ? `; if failed, these required courses wait: ${blocked.map((b) => b.code).join(', ')}` : '; no required course waits for it';
    }),
    '',
    `Planned for next semester (${next.yours ? "the student's own choice" : "noodle's suggestion"}, ${next.credits} credits):`,
    ...next.codes.map((code) => `- ${label(courseOf(major, code)!)}${condition(courseOf(major, code)!)}`),
    ...(next.credits ? [] : ['- nothing']),
    ...(room.length ? [`Room left to choose, not counted above: ${room.join(', ')}. The lists are below.`] : []),
    ...lines('Required courses they can take next semester', by('open', 'required'), (c) => `, BAU puts it in semester ${c.semester}${condition(c)}`),
    ...lines('Required courses still locked', by('locked', 'required'), needs),
    ...lines('Departmental electives they can take', by('open', 'elective'), condition),
    ...lines('Departmental electives still locked', by('locked', 'elective'), needs),
    ...choices,
    '',
    "Where credits or prerequisites aren't listed, BAU's pages don't give them: say so and don't guess.",
  ].join('\n');
}
