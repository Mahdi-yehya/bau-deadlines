import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Mass Communication, 99 credits. Copied from BAU on 19 Dec 2026.
 * - courses: bau.edu.lb/Program/Human-Sciences/Bachelor/Mass-Communication
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page's semesters add up to 90 of 99: 4 mandatory university credits and 5 others are missing from semesters 1 and 2.
 * The catalogue 2020-2021 has 16 and 17 credits there, which is where the missing ones are put.
 */
export const massCommunication = (): Major =>
  compose({
  id: 'mass-communication',
  name: 'Mass Communication',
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

    { code: 'MCOM 222', title: 'News Reporting and the Art of News', credits: 3, semester: 2, unsure: true },
    { code: 'MCOM 224', title: 'Practical Training (Press and Radio)', credits: 3, semester: 2, unsure: true },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'MCOM 321', title: 'Mass Communication Theory', credits: 3, semester: 3, unsure: true },
    { code: 'MCOM 323', title: 'International Media', credits: 3, semester: 3, unsure: true },
    { code: 'MCOM 325', title: 'Practical Training (TV and E-Journalism)', credits: 3, semester: 3, unsure: true },

    { code: 'MCOM 322', title: 'Methodology of Media Research', credits: 3, semester: 4, unsure: true },
    { code: 'MCOM 324', title: 'Public Relations', credits: 3, semester: 4, unsure: true },
    { code: 'MCOM 326', title: 'Practical Training (Radio and Television)', credits: 3, semester: 4, unsure: true },

    { code: 'MCOM 421', title: 'Measuring Public Opinion', credits: 3, semester: 5, unsure: true },
    { code: 'MCOM 423', title: 'Propaganda and Advertisement', credits: 3, semester: 5, unsure: true },
    { code: 'MCOM 425', title: 'Practical Training (TV and Press)', credits: 3, semester: 5, unsure: true },

    { code: 'MCOM 422', title: 'Graduation Project', credits: 3, semester: 6, unsure: true },
    { code: 'MCOM 424', title: 'Practical Training (TV Production/press Production)', credits: 3, semester: 6, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'elective', semester: 1, credits: 6 },
    { kind: 'university', semester: 2, credits: 4 },
    { kind: 'elective', semester: 2, credits: 6 },
    { kind: 'university', semester: 3, credits: 4 },
    { kind: 'faculty', semester: 3, credits: 2 },
    { kind: 'elective', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 3 },
    { kind: 'faculty', semester: 4, credits: 2 },
    { kind: 'elective', semester: 4, credits: 4 },
    { kind: 'faculty', semester: 5, credits: 4 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'faculty', semester: 6, credits: 4 },
    { kind: 'elective', semester: 6, credits: 2 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
    { id: 'faculty', kind: 'faculty', credits: 12, note: 'Courses from the other departments of the faculty. BAU gives no list.', byHand: true },
    { id: 'department', kind: 'elective', credits: 21, name: 'Departmental electives', note: "BAU's page gives no list. Your department has it.", byHand: true },
    { id: 'unnamed', kind: 'elective', credits: 5, note: "BAU's page leaves them out of the first two semesters.", byHand: true },
  ],
});
