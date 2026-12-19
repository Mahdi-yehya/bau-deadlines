import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Accounting, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Business-Administration/Bachelor/Accounting
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page mixes up the names of its free credits ("Major Electives" for university courses, and the other way round).
 * The catalogue shows which is which: 5 + 11 university credits and 9 of major electives.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BACC 413: the 2020-2021 catalogue asks for BACC 403, its own page for BACC 403 and BACC 404. Its page is used
 */
export const accounting = (): Major =>
  compose({
  id: 'accounting',
  name: 'Accounting',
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

    { code: 'BACC 301', title: 'Intermediate Accounting I', credits: 3, semester: 3, pre: ['BACC 202'] },
    { code: 'BMGT 301', title: 'Organizational Behavior', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 301', title: 'Management Information Systems I', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMKT 301', title: 'Principles of Marketing', credits: 3, semester: 3, pre: ['BMGT 202'] },

    { code: 'BACC 302', title: 'Intermediate Accounting II', credits: 3, semester: 4, pre: ['BACC 301'] },
    { code: 'BFIN 302', title: 'Financial Management', credits: 3, semester: 4 },
    { code: 'BFSC 302', title: 'Taxation Systems', credits: 3, semester: 4 },
    { code: 'BMGT 302', title: 'Operations Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMGT 304', title: 'Strategic Management', credits: 3, semester: 4, pre: ['BMGT 202'] },

    { code: 'BACC 401', title: 'Corporation & Partnership Accounting', credits: 3, semester: 5, pre: ['BACC 302'] },
    { code: 'BACC 403', title: 'Cost Accounting', credits: 3, semester: 5, pre: ['BACC 202'] },
    { code: 'BACC 405', title: 'Accounting Information Systems', credits: 3, semester: 5, pre: ['BACC 301'] },

    { code: 'BACC 402', title: 'Auditing', credits: 3, semester: 6, pre: ['BACC 401'] },
    { code: 'BACC 404', title: 'Managerial Accounting', credits: 3, semester: 6, pre: ['BACC 202'] },
    { code: 'BACC 406', title: 'Tax Accounting', credits: 3, semester: 6, pre: ['BACC 401'] },
    { code: 'BACC 410', title: 'Senior Project & Internship', credits: 3, semester: 6 },

    { code: 'BACC 411', title: 'Governmental Accounting', credits: 3, pre: ['BACC 302'] },
    { code: 'BACC 412', title: 'International Accounting', credits: 3, pre: ['BACC 302'] },
    { code: 'BACC 413', title: 'Advanced Cost & Managerial Accounting', credits: 3, pre: ['BACC 403', 'BACC 404'] },
    { code: 'BACC 414', title: 'Advanced Financial Accounting', credits: 3, pre: ['BACC 401'] },
    { code: 'BACC 415', title: 'Cost Accounting for Restaurants & Hotels', credits: 3, pre: ['BACC 202'] },
    { code: 'BACC 416', title: 'Hospitality Managerial Accounting', credits: 3, pre: ['BACC 202'] },
    { code: 'BACC 421', title: 'Artificial Intelligence in Accounting and Auditing', credits: 3, unsure: true },
    { code: 'BACC 422', title: 'Data Analytics for Accounting', credits: 3, unsure: true },
    { code: 'BACC 423', title: 'Foundation of Digital Accounting', credits: 3, unsure: true },
    { code: 'BECO 406', title: 'Managerial Economics', credits: 3 },
    { code: 'BMGT 404', title: 'Entrepreneurship & Venture Management', credits: 3, pre: ['BMGT 202'] },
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
