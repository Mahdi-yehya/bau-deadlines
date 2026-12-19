// What a major's study plan looks like. The data is copied from BAU's own pages (see majors/).

export type Track = 'software' | 'security' | 'ai';

/** BAU's faculties, in the order the major picker shows them. */
export const FACULTIES = ['science', 'engineering', 'business', 'health', 'human', 'medicine', 'pharmacy', 'dentistry', 'architecture'] as const;
export type Faculty = (typeof FACULTIES)[number];

/** Lists most majors share. Their names are in strings.ts; a major can have lists of its own too. */
export type GroupId = 'mandatory' | 'social' | 'humanities' | 'other' | 'science' | 'university' | 'faculty' | 'unnamed';
export type Area =
  | 'psychology' | 'sociology' | 'languages' | 'history' | 'media'
  | 'law' | 'business' | 'sciences' | 'technology' | 'arts' | 'health' | 'sports'
  | 'math' | 'phys' | 'chem';

export type PlanCourse = {
  code: string; // "CMPS 242"
  title: string;
  /** 0: BAU's list doesn't say. The student fills it in (PlanState.credits). */
  credits: number;
  /** The list it belongs to. Missing for the major's own courses and departmental electives. */
  group?: string;
  /** Part of that list, to make it easier to look through. */
  area?: Area;
  /** Other names it has on Moodle. */
  aka?: string[];
  /** BAU's page doesn't mention prerequisites at all, so there may be some. */
  unsure?: boolean;
  /** The term BAU puts it in, summers counted too (see Major.summers). Missing for everything you choose yourself. */
  semester?: number;
  /** Every one of these must be passed first. */
  pre?: string[];
  /** Must be taken before this one or together with it (labs). */
  co?: string[];
  /** What else BAU asks for that noodle can't check, e.g. a number of credits or a course outside the plan. */
  asks?: string;
  /** Electives that count towards a track. */
  track?: Track;
};

/** Credits without fixed courses: you choose what to take. */
export type BlockKind = 'university' | 'faculty' | 'science' | 'elective';
export type Block = { kind: BlockKind; semester: number; credits: number };
export type Group = {
  /** A GroupId, or the major's own. Courses point to it with `group`. */
  id: string;
  kind: BlockKind;
  credits: number;
  /** BAU's name for it, when it isn't one of the shared lists. */
  name?: string;
  /** What to know before choosing, when the shared text doesn't fit. */
  note?: string;
  /** BAU doesn't publish which courses count (or not all of them), so you count these credits yourself. */
  byHand?: boolean;
};

export type Major = {
  id: string;
  name: string;
  faculty: Faculty;
  credits: number;
  /** Terms in BAU's plan, summers included. */
  semesters: number;
  /** Which of those terms are summers. */
  summers?: number[];
  /** BAU's limits for one fall or spring semester. */
  minCredits: number;
  maxCredits: number;
  /** When the data was copied from BAU's website. */
  checked: string;
  /** Where the plan comes from, when it isn't the major's page on BAU's website. */
  source?: string;
  /** Something about BAU's plan worth knowing, shown above it. */
  note?: string;
  /** The major's own name for its electives, and what to know about them. */
  electives?: { name: string; note?: string };
  courses: PlanCourse[];
  blocks: Block[];
  groups: Group[];
};

/** Credits counted by hand, from before noodle had the lists. Can only be cleared now. */
export type Extra = { university: number; science: number };

/** What the major picker shows. */
export type MajorInfo = { id: string; name: string; faculty: Faculty; credits: number };

/** What the student told noodle. Saved on the phone only. */
export type PlanState = {
  major: string | null;
  passed: string[];
  /** The part of `passed` noodle worked out by itself and you haven't confirmed. */
  guessed: string[];
  /** Courses you said you haven't passed, so noodle never guesses them again. */
  notPassed: string[];
  /** You told noodle which semester you're in. */
  toldSemester: boolean;
  taking: string[];
  /** Codes already seen on Moodle, so a choice you changed isn't overwritten at the next check. */
  seen: string[];
  extra: Extra;
  /** Credits you filled in for courses where BAU's list has none. */
  credits: Record<string, number>;
  /** Credits from lists BAU doesn't publish, counted by you. By group id. */
  counted: Record<string, number>;
  /** Summer terms you said you're not taking. */
  skipped: number[];
  /** Your own choice for next semester. Null: use noodle's suggestion. */
  next: { codes: string[] } | null;
};

export const emptyPlan: PlanState = {
  major: null,
  passed: [],
  guessed: [],
  notPassed: [],
  toldSemester: false,
  taking: [],
  seen: [],
  extra: { university: 0, science: 0 },
  credits: {},
  counted: {},
  skipped: [],
  next: null,
};
