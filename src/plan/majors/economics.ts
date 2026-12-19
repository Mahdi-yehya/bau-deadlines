import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Economics, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Business-Administration/Bachelor/Economics
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page mixes up the names of its free credits ("Major Electives" for university courses, and the other way round).
 * The catalogue shows which is which: 5 + 11 university credits and 9 of major electives.
 * The page's semesters add up to 95: it leaves out 1 university credit in semester 1 and 4 in semester 3, which the other five majors have.
 */
export const economics = (): Major =>
  compose({
  id: 'economics',
  name: 'Economics',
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

    { code: 'BECO 301', title: 'Intermediate Microeconomics', credits: 3, semester: 3, pre: ['BECO 201'] },
    { code: 'BMGT 301', title: 'Organizational Behavior', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 301', title: 'Management Information Systems I', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMKT 301', title: 'Principles of Marketing', credits: 3, semester: 3, pre: ['BMGT 202'] },

    { code: 'BECO 302', title: 'Intermediate Macroeconomics', credits: 3, semester: 4, pre: ['BECO 202'] },
    { code: 'BFIN 302', title: 'Financial Management', credits: 3, semester: 4 },
    { code: 'BFSC 302', title: 'Taxation Systems', credits: 3, semester: 4 },
    { code: 'BMGT 302', title: 'Operations Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMGT 304', title: 'Strategic Management', credits: 3, semester: 4, pre: ['BMGT 202'] },

    { code: 'BECO 401', title: 'Economic Statistics', credits: 3, semester: 5 },
    { code: 'BECO 403', title: 'International Economics', credits: 3, semester: 5, pre: ['BECO 301', 'BECO 302'] },
    { code: 'BECO 405', title: 'Public Finance & Fiscal Policy', credits: 3, semester: 5, pre: ['BECO 202'] },

    { code: 'BECO 402', title: 'Money & Banking', credits: 3, semester: 6, pre: ['BECO 202'] },
    { code: 'BECO 404', title: 'Economics of Risk & Uncertainty', credits: 3, semester: 6, pre: ['BMTH 202', 'BECO 301'] },
    { code: 'BECO 406', title: 'Managerial Economics', credits: 3, semester: 6 },
    { code: 'BECO 410', title: 'Senior Project & Internship', credits: 3, semester: 6 },

    { code: 'BECO 411', title: 'Environmental Economics', credits: 3 },
    { code: 'BECO 412', title: 'Health Economics', credits: 3 },
    { code: 'BECO 413', title: 'Labor Economics', credits: 3 },
    { code: 'BECO 414', title: 'Introduction to Econometrics', credits: 3, pre: ['BECO 401'] },
    { code: 'BECO 415', title: 'Islamic Economics', credits: 3 },
    { code: 'BECO 416', title: 'Economic Development', credits: 3 },
    { code: 'BECO 421', title: 'Financial Technology (Lab)', credits: 3, unsure: true },
    { code: 'BECO 422', title: 'Fundamentals of Financial Technology', credits: 3, unsure: true },
    { code: 'BECO 423', title: 'Trading Using Technical Analysis', credits: 3, unsure: true },
    { code: 'BECO 424', title: 'Future and Issues of the Digital Economy', credits: 3, unsure: true },
    { code: 'BFIN 412', title: 'Financial Institutions & Capital Markets', credits: 3, pre: ['BFIN 302'] },
    { code: 'BMGT 306', title: 'Human Resource Management', credits: 3, pre: ['BMGT 202', 'BMGT 301'] },
    { code: 'BMIS 302', title: 'Management Information Systems II', credits: 3, pre: ['BMIS 301'] },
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
