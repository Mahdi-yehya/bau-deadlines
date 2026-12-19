import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Sociology, 99 credits. Copied from BAU on 19 Dec 2026.
 * - courses: bau.edu.lb/Program/Human-Sciences/Bachelor/Sociology
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * - free credits of each semester: catalogue 2020-2021
 * 
 * The page has 6 credits of courses in semester 1, the catalogue 12 (some under older codes). The other 6 are ticked by hand.
 */
export const sociology = (): Major =>
  compose({
  id: 'sociology',
  name: 'Sociology',
  faculty: 'human',
  credits: 99,
  semesters: 6,
  minCredits: 9,
  maxCredits: 18,
  checked: '19 Dec 2026',
  note: "BAU's site lists the courses but not the free credits of each semester. Those come from the 2020–2021 catalogue.",
  courses: [
    { code: 'HUMN 250', title: 'Ethics and Principles of Scientific Research', credits: 2, semester: 1, unsure: true },
    { code: 'PSYC 001', title: 'Introduction to Sociology and Philosophy', credits: 2, semester: 1, unsure: true },
    { code: 'PSYC 251', title: 'Introduction to Psychology', credits: 2, semester: 1, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },

    { code: 'SOCI 232', title: 'History of Sociological Thought', credits: 3, semester: 2, unsure: true },
    { code: 'SOCI 234', title: 'Urban and Rural Sociology', credits: 3, semester: 2, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'SOCI 321', title: 'Sociology of Organization', credits: 3, semester: 3, unsure: true },
    { code: 'SOCI 323', title: 'Family Sociology', credits: 3, semester: 3, unsure: true },
    { code: 'SOCI 325', title: 'Society and Political Issues', credits: 3, semester: 3, unsure: true },

    { code: 'SOCI 322', title: 'Sociological Theory', credits: 3, semester: 4, unsure: true },
    { code: 'SOCI 324', title: 'Sociological Problems and Deviance', credits: 3, semester: 4, unsure: true },

    { code: 'SOCI 421', title: 'Methods of Sociological Research', credits: 3, semester: 5, unsure: true },
    { code: 'SOCI 423', title: 'Sociology of New Communities', credits: 3, semester: 5, unsure: true },
    { code: 'SOCI 425', title: 'Environment and Society', credits: 3, semester: 5, unsure: true },

    { code: 'SOCI 422', title: 'Economic Sociology', credits: 3, semester: 6, unsure: true },
    { code: 'SOCI 424', title: 'Sociology of Development', credits: 3, semester: 6, unsure: true },
    { code: 'SOCI 426', title: 'Research Project', credits: 3, semester: 6, unsure: true },

    { code: 'SOCI 236', title: 'Sociology and Knowledge', credits: 2, unsure: true },
    { code: 'SOCI 238', title: 'Sociology of Literature', credits: 2, unsure: true },
    { code: 'SOCI 240', title: 'Culture and Personality', credits: 2, unsure: true },
    { code: 'SOCI 326', title: 'Criminal Sociology', credits: 2, unsure: true },
    { code: 'SOCI 327', title: 'Administration of Social Institutions', credits: 2, unsure: true },
    { code: 'SOCI 328', title: 'Industrial Sociology', credits: 2, unsure: true },
    { code: 'SOCI 329', title: 'Educational Sociology', credits: 2, unsure: true },
    { code: 'SOCI 340', title: 'Sociology of Sport', credits: 2, unsure: true },
    { code: 'SOCI 341', title: 'Medical Sociology', credits: 2, unsure: true },
    { code: 'SOCI 342', title: 'Crisis Management', credits: 2, unsure: true },
    { code: 'SOCI 344', title: 'Sociological Studies of Lebanese Society', credits: 2, unsure: true },
    { code: 'SOCI 345', title: 'Legal Sociology', credits: 2, unsure: true },
    { code: 'SOCI 347', title: 'Sociology of Religion', credits: 2, unsure: true },
    { code: 'SOCI 348', title: 'Demography and Society', credits: 2, unsure: true },
    { code: 'SOCI 427', title: 'Sociology of Women', credits: 2, unsure: true },
    { code: 'SOCI 428', title: 'Political Sociology', credits: 2, unsure: true },
    { code: 'SOCI 429', title: 'Social Legislations', credits: 2, unsure: true },
    { code: 'SOCI 430', title: 'Social Statistics', credits: 2, unsure: true },
    { code: 'SOCI 432', title: 'Sociology of Childhood', credits: 2, unsure: true },
    { code: 'SOCI 433', title: 'Sociology of International Relations', credits: 2, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 1, credits: 4 },
    { kind: 'elective', semester: 1, credits: 6 },
    { kind: 'university', semester: 2, credits: 2 },
    { kind: 'faculty', semester: 2, credits: 2 },
    { kind: 'elective', semester: 2, credits: 4 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'faculty', semester: 3, credits: 2 },
    { kind: 'elective', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 3 },
    { kind: 'faculty', semester: 4, credits: 4 },
    { kind: 'elective', semester: 4, credits: 4 },
    { kind: 'faculty', semester: 5, credits: 2 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'faculty', semester: 6, credits: 2 },
    { kind: 'elective', semester: 6, credits: 4 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
    { id: 'faculty', kind: 'faculty', credits: 12, note: 'Courses from the other departments of the faculty. BAU gives no list.', byHand: true },
    { id: 'unnamed', kind: 'elective', credits: 6, note: "First-semester courses of the faculty. BAU's page leaves them out.", byHand: true },
  ],
});
