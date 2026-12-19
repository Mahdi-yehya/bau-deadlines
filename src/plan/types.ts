// What a major's study plan looks like. The data is copied from BAU's own pages (see majors/).

export type Track = 'software' | 'security' | 'ai';

/** Lists you choose from, each with its own number of credits. */
export type GroupId = 'mandatory' | 'social' | 'humanities' | 'other' | 'science';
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
  group?: GroupId;
  /** Part of that list, to make it easier to look through. */
  area?: Area;
  /** Other names it has on Moodle. */
  aka?: string[];
  /** BAU's page doesn't mention prerequisites at all, so there may be some. */
  unsure?: boolean;
  /** The semester BAU puts it in. Missing for everything you choose yourself. */
  semester?: number;
  /** Every one of these must be passed first. */
  pre?: string[];
  /** Must be taken before this one or together with it (labs). */
  co?: string[];
  /** Electives that count towards a track. */
  track?: Track;
};

/** Credits without fixed courses: you choose what to take. */
export type BlockKind = 'university' | 'science' | 'elective';
export type Block = { kind: BlockKind; semester: number; credits: number };
export type Group = { id: GroupId; kind: 'university' | 'science'; credits: number };

export type Major = {
  id: string;
  name: string;
  credits: number;
  semesters: number;
  /** BAU's limits for one fall or spring semester. */
  minCredits: number;
  maxCredits: number;
  /** When the data was copied from BAU's website. */
  checked: string;
  courses: PlanCourse[];
  blocks: Block[];
  groups: Group[];
};

/** Credits counted by hand, from before noodle had the lists. Can only be cleared now. */
export type Extra = { university: number; science: number };

/** What the student told noodle. Saved on the phone only. */
export type PlanState = {
  major: string | null;
  passed: string[];
  taking: string[];
  /** Codes already seen on Moodle, so a choice you changed isn't overwritten at the next check. */
  seen: string[];
  extra: Extra;
  /** Credits you filled in for courses where BAU's list has none. */
  credits: Record<string, number>;
  /** Your own choice for next semester. Null: use noodle's suggestion. */
  next: { codes: string[] } | null;
};

export const emptyPlan: PlanState = {
  major: null,
  passed: [],
  taking: [],
  seen: [],
  extra: { university: 0, science: 0 },
  credits: {},
  next: null,
};
