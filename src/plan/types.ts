// What a major's study plan looks like. The data is copied from BAU's own pages (see majors/).

export type Track = 'software' | 'security' | 'ai';

export type PlanCourse = {
  code: string; // "CMPS 242"
  title: string;
  credits: number;
  /** The semester BAU puts it in. Missing for departmental electives. */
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
};

/** Blocks counted by hand, because noodle has no list of their courses. */
export type Extra = { university: number; science: number };

/** What the student told noodle. Saved on the phone only. */
export type PlanState = {
  major: string | null;
  passed: string[];
  taking: string[];
  /** Codes already seen on Moodle, so a choice you changed isn't overwritten at the next check. */
  seen: string[];
  /** University and general science credits already passed. */
  extra: Extra;
  /** Your own choice for next semester. Null: use noodle's suggestion. */
  next: { codes: string[]; extra: Extra } | null;
};

export const emptyPlan: PlanState = {
  major: null,
  passed: [],
  taking: [],
  seen: [],
  extra: { university: 0, science: 0 },
  next: null,
};
