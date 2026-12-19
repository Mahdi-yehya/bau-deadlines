// What you can take, what's locked and why. Pure logic, so it can be unit-tested.
// The AI never decides this: it only gets to explain what these rules worked out.

import type { BlockKind, Extra, Major, PlanCourse, PlanState } from './types';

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

export const blockTotal = (major: Major, kind: BlockKind) => sum(major.blocks.filter((b) => b.kind === kind).map((b) => b.credits));

const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const creditsOf = (major: Major, codes: string[], elective: boolean) =>
  sum(major.courses.filter((c) => codes.includes(c.code) && (c.semester === undefined) === elective).map((c) => c.credits));

/** Credits that count towards the degree. Extra electives beyond the 9 don't. */
export function progress(major: Major, state: PlanState): { passed: number; taking: number; total: number } {
  const cap = blockTotal(major, 'elective');
  const electives = Math.min(cap, creditsOf(major, state.passed, true));
  const passed =
    creditsOf(major, state.passed, false) +
    electives +
    Math.min(state.extra.university, blockTotal(major, 'university')) +
    Math.min(state.extra.science, blockTotal(major, 'science'));
  const taking = creditsOf(major, state.taking, false) + Math.min(cap - electives, creditsOf(major, state.taking, true));
  return { passed, taking, total: major.credits };
}

// --- Next semester ---------------------------------------------------------------------------

export type Next = {
  codes: string[];
  extra: Extra;
  /** Elective credits BAU's plan expects around now and you haven't picked yet. */
  electiveRoom: number;
};

/** Suggestions stop at a semester's end once there are this many credits: a normal, full load. */
const FULL = 15;
/** Never suggest something BAU puts this far ahead of where you are. */
const LOOK_AHEAD = 1;

/**
 * noodle's suggestion: follow BAU's order, starting with whatever is still missing from earlier
 * semesters. Inside a semester, the courses that hold up the most others come first.
 */
export function suggestNext(major: Major, state: PlanState): Next {
  const out: Next = { codes: [], extra: { university: 0, science: 0 }, electiveRoom: 0 };
  const open = major.courses.filter((c) => c.semester !== undefined && statusOf(major, state, c) === 'open');
  const electivesHad = creditsOf(major, [...state.passed, ...state.taking], true);
  let credits = 0;
  let start = 0; // the first semester with something left to take

  for (let s = 1; s <= major.semesters; s++) {
    const courses = open
      .filter((c) => c.semester === s)
      .sort((a, b) => blockedWithout(major, b.code).length - blockedWithout(major, a.code).length);
    // Block credits BAU expects by the end of this semester, minus what you have.
    const due = (kind: BlockKind, had: number) =>
      Math.max(0, sum(major.blocks.filter((b) => b.kind === kind && b.semester <= s).map((b) => b.credits)) - had);
    const university = due('university', state.extra.university + out.extra.university);
    const science = due('science', state.extra.science + out.extra.science);
    const elective = due('elective', electivesHad + out.electiveRoom);
    if (!courses.length && !university && !science && !elective) continue;

    if (!start) start = s;
    if (credits >= FULL || s > start + LOOK_AHEAD) break;

    const room = () => major.maxCredits - credits;
    for (const c of courses) {
      if (c.credits > room()) continue;
      // A lab needs its course passed, under way, or in the same semester.
      if ((c.co ?? []).some((x) => !has(state, x) && !out.codes.includes(x))) continue;
      out.codes.push(c.code);
      credits += c.credits;
    }
    if (elective && elective <= room()) {
      out.electiveRoom += elective;
      credits += elective;
    }
    const u = Math.min(university, room());
    out.extra.university += u;
    credits += u;
    const g = Math.min(science, room());
    out.extra.science += g;
    credits += g;
  }
  return out;
}

const has = (state: PlanState, code: string) => state.passed.includes(code) || state.taking.includes(code);

/** Your choice if you made one, else noodle's suggestion. Drops anything you can't take (any more). */
export function nextSemester(major: Major, state: PlanState): Next & { credits: number; yours: boolean } {
  const base: Next = state.next ? { ...state.next, electiveRoom: 0 } : suggestNext(major, state);
  let codes = base.codes.filter((code) => {
    const c = courseOf(major, code);
    return c && statusOf(major, state, c) === 'open';
  });
  codes = codes.filter((code) => (courseOf(major, code)!.co ?? []).every((x) => has(state, x) || codes.includes(x)));
  const credits = sum(codes.map((code) => courseOf(major, code)!.credits)) + base.extra.university + base.extra.science;
  return { ...base, codes, credits, yours: state.next !== null };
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
    if (statusOf(major, state, course) !== 'open') return state;
    const together = (course.co ?? []).filter((x) => !has(state, x) && !now.codes.includes(x));
    codes = [...now.codes, ...together, code];
  }
  return { ...state, next: { codes, extra: now.extra } };
}

export function setNextExtra(major: Major, state: PlanState, kind: keyof Extra, credits: number): PlanState {
  const now = nextSemester(major, state);
  const left = blockTotal(major, kind) - state.extra[kind];
  return { ...state, next: { codes: now.codes, extra: { ...now.extra, [kind]: clamp(credits, 0, left) } } };
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(Math.max(min, max), n));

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

export function setExtra(major: Major, state: PlanState, kind: keyof Extra, credits: number): PlanState {
  return { ...state, extra: { ...state.extra, [kind]: clamp(credits, 0, blockTotal(major, kind)) } };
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
  return major.courses.find((c) => words(c.title) === name)?.code ?? null;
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

/** The plan in words, for the AI. Everything in it was worked out by the rules above. */
export function describePlan(major: Major, state: PlanState): string {
  const p = progress(major, state);
  const next = nextSemester(major, state);
  const label = (c: PlanCourse) => `${c.code} ${c.title} (${c.credits} cr)`;
  const by = (s: Status, elective: boolean) =>
    major.courses.filter((c) => (c.semester === undefined) === elective && statusOf(major, state, c) === s);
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
  const left = (kind: keyof Extra) => Math.max(0, blockTotal(major, kind) - state.extra[kind]);
  const electivesHad = creditsOf(major, [...state.passed, ...state.taking], true);

  return [
    `Semester plan, ${major.name} at BAU (from BAU's website, ${major.checked}; the app checked every prerequisite):`,
    `Credits: ${p.passed} of ${p.total} passed, ${p.taking} more from this semester's courses in the plan.`,
    `Still to take: ${left('university')} university requirement credits, ${left('science')} general science elective credits (MATH, PHYS or CHEM), ${Math.max(0, blockTotal(major, 'elective') - electivesHad)} departmental elective credits.`,
    `BAU's limits: ${major.minCredits} to ${major.maxCredits} credits a semester, 9 in summer. 21 is possible only with approval (CGPA 3.33 or more and 34 credits earned, or the graduation year).`,
    ...lines('Passed', [...by('passed', false), ...by('passed', true)], () => ''),
    ...lines('Taking now', [...by('taking', false), ...by('taking', true)], (c) => {
      const blocked = blockedWithout(major, c.code);
      return blocked.length ? `; if failed, these required courses wait: ${blocked.map((b) => b.code).join(', ')}` : '; no required course waits for it';
    }),
    '',
    `Planned for next semester (${next.yours ? "the student's own choice" : "noodle's suggestion"}, ${next.credits} credits):`,
    ...next.codes.map((code) => `- ${label(courseOf(major, code)!)}${condition(courseOf(major, code)!)}`),
    ...(next.extra.university ? [`- University requirements (${next.extra.university} cr)`] : []),
    ...(next.extra.science ? [`- General science elective (${next.extra.science} cr)`] : []),
    ...(next.electiveRoom ? [`- Room for a departmental elective (${next.electiveRoom} cr, not counted above)`] : []),
    ...(next.credits ? [] : ['- nothing']),
    ...lines('Required courses they can take next semester', by('open', false), (c) => `, BAU puts it in semester ${c.semester}${condition(c)}`),
    ...lines('Required courses still locked', by('locked', false), needs),
    ...lines('Departmental electives they can take', by('open', true), condition),
    ...lines('Departmental electives still locked', by('locked', true), needs),
  ].join('\n');
}
