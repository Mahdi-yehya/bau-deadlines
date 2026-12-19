import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Banking and Finance, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Business-Administration/Bachelor/Banking-and-Finance
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page mixes up the names of its free credits ("Major Electives" for university courses, and the other way round).
 * The catalogue shows which is which: 5 + 11 university credits and 9 of major electives.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BFIN 405: the 2020-2021 catalogue asks for BMTH 201, its own page for BFIN 302. Its page is used
 */
export const bankingFinance = (): Major =>
  compose({
  id: 'banking-finance',
  name: 'Banking and Finance',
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

    { code: 'BFIN 401', title: 'Security Analysis', credits: 3, semester: 5, pre: ['BFIN 302'] },
    { code: 'BFIN 403', title: 'Portfolio Management', credits: 3, semester: 5, pre: ['BFIN 302'] },
    { code: 'BFIN 405', title: 'Principles of Insurance', credits: 3, semester: 5, pre: ['BFIN 302'] },

    { code: 'BFIN 402', title: 'Islamic Banking', credits: 3, semester: 6, pre: ['BFIN 302'] },
    { code: 'BFIN 404', title: 'Bank Management', credits: 3, semester: 6, pre: ['BFIN 302'] },
    { code: 'BFIN 406', title: 'Fundamentals of Risk Management', credits: 3, semester: 6, pre: ['BFIN 302'] },
    { code: 'BFIN 410', title: 'Senior Project & Internship', credits: 3, semester: 6 },

    { code: 'BECO 402', title: 'Money & Banking', credits: 3, pre: ['BECO 202'] },
    { code: 'BECO 405', title: 'Public Finance & Fiscal Policy', credits: 3, pre: ['BECO 202'] },
    { code: 'BECO 417', title: 'Applied Econometrics', credits: 3, pre: ['BMTH 202'] },
    { code: 'BFIN 411', title: 'Real Estate Finance', credits: 3, pre: ['BECO 202'] },
    { code: 'BFIN 412', title: 'Financial Institutions & Capital Markets', credits: 3, pre: ['BFIN 302'] },
    { code: 'BFIN 413', title: 'Derivatives', credits: 3, pre: ['BECO 202'] },
    { code: 'BFIN 414', title: 'International Finance', credits: 3, pre: ['BECO 202'] },
    { code: 'BFIN 415', title: 'Credit & Risk Analysis', credits: 3, pre: ['BECO 202'] },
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
