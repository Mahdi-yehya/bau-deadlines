import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Marketing, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Business-Administration/Bachelor/Marketing
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page mixes up the names of its free credits ("Major Electives" for university courses, and the other way round).
 * The catalogue shows which is which: 5 + 11 university credits and 9 of major electives.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BMKT 402: the 2020-2021 catalogue asks for BMKT 301 and BMGT 304, its own page for BMGT 304 and BMKT 405. Its page is used
 * - BMKT 406: the 2020-2021 catalogue asks for BMKT 301, its own page for BMKT 405. Its page is used
 */
export const marketing = (): Major =>
  compose({
  id: 'marketing',
  name: 'Marketing',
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
    { code: 'BMKT 301', title: 'Principles of Marketing', credits: 3, semester: 3, pre: ['BMGT 202'] },
    { code: 'BUSN 401', title: 'E-Business', credits: 3, semester: 3, pre: ['BMGT 202'] },

    { code: 'BFIN 302', title: 'Financial Management', credits: 3, semester: 4 },
    { code: 'BFSC 302', title: 'Taxation Systems', credits: 3, semester: 4 },
    { code: 'BMGT 302', title: 'Operations Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMGT 304', title: 'Strategic Management', credits: 3, semester: 4, pre: ['BMGT 202'] },
    { code: 'BMKT 302', title: 'Services Marketing', credits: 3, semester: 4, pre: ['BMKT 301'] },

    { code: 'BMKT 401', title: 'Marketing Research', credits: 3, semester: 5, pre: ['BMKT 301'] },
    { code: 'BMKT 403', title: 'International Marketing', credits: 3, semester: 5, pre: ['BMKT 301'] },
    { code: 'BMKT 405', title: 'Consumer Behavior', credits: 3, semester: 5, pre: ['BMKT 301'] },

    { code: 'BMKT 402', title: 'Strategic Marketing Management', credits: 3, semester: 6, pre: ['BMGT 304', 'BMKT 405'] },
    { code: 'BMKT 404', title: 'Brand Management', credits: 3, semester: 6, pre: ['BMKT 301'] },
    { code: 'BMKT 406', title: 'Advertising Marketing Communications', credits: 3, semester: 6, pre: ['BMKT 405'] },
    { code: 'BMKT 410', title: 'Senior Project & Internship', credits: 3, semester: 6 },

    { code: 'BACC 403', title: 'Cost Accounting', credits: 3, pre: ['BACC 202'] },
    { code: 'BMGT 306', title: 'Human Resource Management', credits: 3, pre: ['BMGT 202', 'BMGT 301'] },
    { code: 'BMGT 404', title: 'Entrepreneurship & Venture Management', credits: 3, pre: ['BMGT 202'] },
    { code: 'BMGT 413', title: 'Logistics & Supply Chain Management', credits: 3, pre: ['BMGT 202'] },
    { code: 'BMIS 302', title: 'Management Information Systems II', credits: 3, pre: ['BMIS 301'] },
    { code: 'BMKT 411', title: 'Social Marketing', credits: 3, pre: ['BMKT 301'] },
    { code: 'BMKT 412', title: 'Professional Selling', credits: 3, pre: ['BMKT 301'] },
    { code: 'BMKT 413', title: 'Retail Management', credits: 3, pre: ['BMKT 301'] },
    { code: 'BMKT 414', title: 'Public Relations', credits: 3, pre: ['BMKT 301'] },
    { code: 'BMKT 421', title: 'Digital Marketing Essentials', credits: 3, unsure: true },
    { code: 'BMKT 422', title: 'Social Media Marketing', credits: 3, unsure: true },
    { code: 'BMKT 423', title: 'Search Engine Marketing', credits: 3, unsure: true },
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
