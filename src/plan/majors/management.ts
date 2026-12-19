import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Management, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Business-Administration/Bachelor/Management
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page mixes up the names of its free credits ("Major Electives" for university courses, and the other way round).
 * The catalogue shows which is which: 5 + 11 university credits and 9 of major electives.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BMGT 411: the 2020-2021 catalogue asks for BMGT 306, its own page for BMGT 301. Its page is used
 * - BMGT 412: the 2020-2021 catalogue asks for BMGT 302, its own page for BMGT 302 and BMGT 303. Its page is used
 */
export const management = (): Major =>
  compose({
  id: 'management',
  name: 'Management',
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
    { code: 'BMGT 303', title: 'International Business', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 301', title: 'Management Information Systems I', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BMKT 301', title: 'Principles of Marketing', credits: 3, semester: 3, pre: ['BMGT 202'] },

    { code: 'BFIN 302', title: 'Financial Management', credits: 3, semester: 4 },
    { code: 'BFSC 302', title: 'Taxation Systems', credits: 3, semester: 4 },
    { code: 'BMGT 302', title: 'Operations Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMGT 304', title: 'Strategic Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMGT 306', title: 'Human Resource Management', credits: 3, semester: 4, pre: ['BMGT 202', 'BMGT 301'] },

    { code: 'BMGT 401', title: 'Leadership', credits: 3, semester: 5, pre: ['BMGT 202', 'BMGT 301'] },
    { code: 'BMKT 401', title: 'Marketing Research', credits: 3, semester: 5, pre: ['BMKT 301'] },
    { code: 'BUSN 401', title: 'E-Business', credits: 3, semester: 5, pre: ['BMGT 202'] },

    { code: 'BACC 404', title: 'Managerial Accounting', credits: 3, semester: 6, pre: ['BACC 202'] },
    { code: 'BMGT 402', title: 'Organizational Analysis & Design', credits: 3, semester: 6, pre: ['BMGT 202'] },
    { code: 'BMGT 404', title: 'Entrepreneurship & Venture Management', credits: 3, semester: 6, pre: ['BMGT 202'] },
    { code: 'BMGT 410', title: 'Senior Project & Internship', credits: 3, semester: 6 },

    { code: 'BACC 403', title: 'Cost Accounting', credits: 3, pre: ['BACC 202'] },
    { code: 'BECO 406', title: 'Managerial Economics', credits: 3 },
    { code: 'BFIN 314', title: 'Investments', credits: 3, pre: ['BFIN 302'] },
    { code: 'BFIN 412', title: 'Financial Institutions & Capital Markets', credits: 3, pre: ['BFIN 302'] },
    { code: 'BHOT 301', title: 'Introduction to Hospitality Management', credits: 3, pre: ['BMGT 202'] },
    { code: 'BMGT 411', title: 'Human Resource Planning & Development', credits: 3, pre: ['BMGT 301'] },
    { code: 'BMGT 412', title: 'Quantitative Techniques for Management', credits: 3, pre: ['BMGT 302', 'BMGT 303'] },
    { code: 'BMGT 413', title: 'Logistics & Supply Chain Management', credits: 3, pre: ['BMGT 202'] },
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
