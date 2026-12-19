import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Management Information Systems, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Business-Administration/Bachelor/Management-Information-System
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page mixes up the names of its free credits ("Major Electives" for university courses, and the other way round).
 * The catalogue shows which is which: 5 + 11 university credits and 9 of major electives.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BMIS 303: BMIS 301 is asked for before it, but both are in term 3: taken together
 * - BMIS 405: the 2020-2021 catalogue asks for BMIS 303 and BMIS 301, its own page for BMIS 303. Its page is used
 * - BMIS 402: the 2020-2021 catalogue asks for BMIS 401, its own page for BMIS 401 and BMIS 403. Its page is used
 * - BMIS 402: BMIS 403 is asked for before it, but both are in term 6: taken together
 * - BMIS 415 asks for BMIS 407, not in the plan
 */
export const mis = (): Major =>
  compose({
  id: 'mis',
  name: 'Management Information Systems',
  faculty: 'business',
  credits: 100,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Major electives' },
  courses: [
    { code: 'BACC 201', title: 'Principles of Accounting I', credits: 3, semester: 1 },
    { code: 'BECO 201', title: 'Microeconomics', credits: 3, semester: 1 },
    { code: 'BMTH 201', title: 'Business Math', credits: 3, semester: 1 },
    { code: 'BUSN 201', title: 'Business Law', credits: 2, semester: 1 },
    { code: 'BUSN 203', title: 'Business Communications', credits: 2, semester: 1 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },

    { code: 'BACC 202', title: 'Principles of Accounting II', credits: 3, semester: 2, pre: ['BACC 201'] },
    { code: 'BECO 202', title: 'Macroeconomics', credits: 3, semester: 2, pre: ['BECO 201'] },
    { code: 'BMGT 202', title: 'Principles of Management', credits: 3, semester: 2 },
    { code: 'BMTH 202', title: 'Business Statistics', credits: 3, semester: 2 },
    { code: 'BUSN 204', title: 'Business Ethics', credits: 2, semester: 2 },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'BMGT 301', title: 'Organizational Behavior', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 301', title: 'Management Information Systems I', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 303', title: 'Introduction to Programming for Business Applications', credits: 3, semester: 3, co: ['BMIS 301'] },
    { code: 'BMKT 301', title: 'Principles of Marketing', credits: 3, semester: 3, pre: ['BMGT 202'] },

    { code: 'BFIN 302', title: 'Financial Management', credits: 3, semester: 4 },
    { code: 'BFSC 302', title: 'Taxation Systems', credits: 3, semester: 4 },
    { code: 'BMGT 302', title: 'Operations Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMGT 304', title: 'Strategic Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMIS 302', title: 'Management Information Systems II', credits: 3, semester: 4, pre: ['BMIS 301'] },

    { code: 'BMIS 401', title: 'Database Management Systems', credits: 3, semester: 5, pre: ['BMIS 302'] },
    { code: 'BMIS 405', title: 'Information Systems Analysis & Design', credits: 3, semester: 5, pre: ['BMIS 303'] },
    { code: 'BUSN 401', title: 'E-Business', credits: 3, semester: 5, pre: ['BMGT 202'] },

    { code: 'BMIS 402', title: 'E-Business Systems Development', credits: 3, semester: 6, pre: ['BMIS 401'], co: ['BMIS 403'] },
    { code: 'BMIS 403', title: 'Web Applications Design & Implementations', credits: 3, semester: 6, pre: ['BMIS 303'] },
    { code: 'BMIS 406', title: 'Introduction to Network & Security', credits: 3, semester: 6, pre: ['BMIS 301'] },
    { code: 'BMIS 410', title: 'Senior Project & Internship', credits: 3, semester: 6 },

    { code: 'BMGT 404', title: 'Entrepreneurship & Venture Management', credits: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 411', title: 'Enterprise Resource Planning Systems & Applications', credits: 3, pre: ['BMIS 401'] },
    { code: 'BMIS 412', title: 'Business Intelligence', credits: 3, pre: ['BMIS 405'] },
    { code: 'BMIS 413', title: 'IS Project Management', credits: 3, pre: ['BMIS 301'] },
    { code: 'BMIS 414', title: 'Object Oriented Programming for Business', credits: 3, pre: ['BMIS 301'] },
    { code: 'BMIS 415', title: 'Enterprise Data Warehouses', credits: 3, asks: 'BMIS 407' },
    { code: 'BMIS 416', title: 'Web Analytics', credits: 3, pre: ['BMIS 301'] },
    { code: 'BMIS 417', title: 'E-Government', credits: 3, pre: ['BMIS 401'] },
    { code: 'BMIS 418', title: 'Healthcare Information Systems', credits: 3, pre: ['BMIS 301'] },
    { code: 'BUSN 420', title: 'Corporate Social Responsibility', credits: 3, pre: ['BMGT 202'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 1, credits: 1 },
    { kind: 'university', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 2 },
    { kind: 'university', semester: 5, credits: 2 },
    { kind: 'elective', semester: 5, credits: 6 },
    { kind: 'university', semester: 6, credits: 2 },
    { kind: 'elective', semester: 6, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
  ],
});
