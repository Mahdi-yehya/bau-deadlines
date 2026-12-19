import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Psychology, 99 credits. Copied from BAU on 19 Dec 2026.
 * - courses: bau.edu.lb/Program/Human-Sciences/Bachelor/Psychology
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page's semesters add up to 93 of 99. The catalogue 2020-2021 has three more 2-credit courses in semester 1 (under older codes): the missing 6.
 */
export const psychology = (): Major =>
  compose({
  id: 'psychology',
  name: 'Psychology',
  faculty: 'human',
  credits: 99,
  semesters: 6,
  minCredits: 9,
  maxCredits: 18,
  checked: '19 Dec 2026',
  courses: [
    { code: 'HUMN 250', title: 'Ethics and Principles of Scientific Research', credits: 2, semester: 1, unsure: true },
    { code: 'PSYC 001', title: 'Introduction to Sociology and Philosophy', credits: 2, semester: 1, unsure: true },
    { code: 'PSYC 251', title: 'Introduction to Psychology', credits: 2, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },

    { code: 'PSYC 222', title: 'Developmental Psychology', credits: 3, semester: 2, unsure: true },
    { code: 'PSYC 224', title: 'Cognitive Psychology', credits: 3, semester: 2, unsure: true },

    { code: 'PSYC 321', title: 'Physiological Psychology', credits: 3, semester: 3, unsure: true },
    { code: 'PSYC 323', title: 'Criminal Psychology', credits: 3, semester: 3, unsure: true },
    { code: 'PSYC 325', title: 'Psychology of Learning', credits: 3, semester: 3, unsure: true },

    { code: 'PSYC 322', title: 'Vocational Psychology', credits: 3, semester: 4, unsure: true },
    { code: 'PSYC 324', title: 'Psychology of Personality', credits: 3, semester: 4, unsure: true },

    { code: 'PSYC 421', title: 'Methods of Research in Psychology', credits: 3, semester: 5, unsure: true },
    { code: 'PSYC 423', title: 'Psychometrics', credits: 3, semester: 5, unsure: true },
    { code: 'PSYC 425', title: 'Health Psychology', credits: 3, semester: 5, unsure: true },

    { code: 'PSYC 422', title: 'Clinical Psychology', credits: 3, semester: 6, unsure: true },
    { code: 'PSYC 424', title: 'Positive Psychology', credits: 3, semester: 6, unsure: true },
    { code: 'PSYC 426', title: 'Counseling and Psychotherapy', credits: 3, semester: 6, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'elective', semester: 1, credits: 6 },
    { kind: 'university', semester: 2, credits: 4 },
    { kind: 'faculty', semester: 2, credits: 2 },
    { kind: 'elective', semester: 2, credits: 4 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'faculty', semester: 3, credits: 2 },
    { kind: 'elective', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 3 },
    { kind: 'faculty', semester: 4, credits: 4 },
    { kind: 'elective', semester: 4, credits: 4 },
    { kind: 'university', semester: 5, credits: 2 },
    { kind: 'faculty', semester: 5, credits: 2 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'faculty', semester: 6, credits: 2 },
    { kind: 'elective', semester: 6, credits: 4 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
    { id: 'faculty', kind: 'faculty', credits: 12, note: 'Courses from the other departments of the faculty. BAU gives no list.', byHand: true },
    { id: 'department', kind: 'elective', credits: 20, name: 'Departmental electives', note: "BAU's page gives no list. Your department has it.", byHand: true },
    { id: 'unnamed', kind: 'elective', credits: 6, note: "First-semester courses of the faculty. BAU's page leaves them out.", byHand: true },
  ],
});
