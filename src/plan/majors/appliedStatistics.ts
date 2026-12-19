import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Mathematics, Applied Statistics track, 97 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Science/Bachelor/Mathematics-Applied-Statistics-Track
 * - prerequisites: each course's own page, else the table on the program page
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. The mandatory ones it names fill the first of them.
 */
export const appliedStatistics = (): Major =>
  compose({
  id: 'applied-statistics',
  name: 'Mathematics, Applied Statistics track',
  faculty: 'science',
  credits: 97,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Statistics electives' },
  courses: [
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1, unsure: true },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'CMPS 241', title: 'Introduction to Programming', credits: 3, semester: 1, unsure: true },
    { code: 'MATH 241', title: 'Calculus and Analytical Geometry', credits: 3, semester: 1, unsure: true },
    { code: 'PHYS 243', title: 'General Physics', credits: 3, semester: 1, unsure: true },
    { code: 'PHYS 243L', title: 'General Physics Laboratory', credits: 1, semester: 1, co: ['PHYS 243'] },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'MATH 242', title: 'Probability and Statistics', credits: 3, semester: 2, unsure: true },
    { code: 'MATH 244', title: 'Ordinary Differential Equations', credits: 3, semester: 2, pre: ['MATH 241'] },
    { code: 'MATH 246', title: 'Real Analysis I', credits: 3, semester: 2, pre: ['MATH 241'] },
    { code: 'MATH 248', title: 'Multivariable Calculus', credits: 3, semester: 2, pre: ['MATH 241'] },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'MATH 341', title: 'Linear Algebra', credits: 3, semester: 3, unsure: true },
    { code: 'MATH 343', title: 'Special Functions', credits: 3, semester: 3, pre: ['MATH 244'] },
    { code: 'MATH 345', title: 'Discrete Mathematics', credits: 3, semester: 3, unsure: true },
    { code: 'STAT 301', title: 'Statistical Inference', credits: 3, semester: 3, pre: ['MATH 242'] },

    { code: 'MATH 342', title: 'Vector Calculus', credits: 3, semester: 4, pre: ['MATH 241'] },
    { code: 'MATH 344', title: 'Real Analysis II', credits: 3, semester: 4, pre: ['MATH 246'] },
    { code: 'MATH 346', title: 'Abstract Algebra I', credits: 3, semester: 4, pre: ['MATH 345'] },
    { code: 'MATH 348', title: 'Numerical Methods', credits: 3, semester: 4, pre: ['MATH 241'] },
    { code: 'MATH 454', title: 'Mathematical Computation', credits: 2, semester: 4, unsure: true },

    { code: 'MATH 441', title: 'Introduction to Complex Analysis', credits: 3, semester: 5, pre: ['MATH 241'] },
    { code: 'MATH 443', title: 'Topology', credits: 3, semester: 5, pre: ['MATH 246'] },
    { code: 'STAT 403', title: 'Mathematical Statistics', credits: 3, semester: 5, pre: ['MATH 241', 'MATH 242'] },

    { code: 'MATH 442', title: 'Abstract Algebra II', credits: 3, semester: 6, pre: ['MATH 346'] },
    { code: 'MATH 446', title: 'Fourier Series and Applications', credits: 3, semester: 6, pre: ['MATH 246'] },
    { code: 'STAT 404', title: 'Tools for Data Analysts', credits: 3, semester: 6, pre: ['STAT 301'] },
    { code: 'STAT 444', title: 'Senior Project and Internship', credits: 2, semester: 6, unsure: true },

    { code: 'STAT 302', title: 'Quantitative Approaches for Decision Making', credits: 3, unsure: true },
    { code: 'STAT 303', title: 'Applied Probability Models', credits: 3, unsure: true },
    { code: 'STAT 405', title: 'Optimization', credits: 3, unsure: true },
    { code: 'STAT 406', title: 'Non Parametric Methods', credits: 3, unsure: true },
    { code: 'STAT 407', title: 'Fundamentals of Mathematical Finance', credits: 3, unsure: true },
    { code: 'STAT 408', title: 'Analysis of Failure and Survival Data', credits: 3, unsure: true },
    { code: 'STAT 456', title: 'Topics in Statistics', credits: 3, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 2 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'elective', semester: 3, credits: 3 },
    { kind: 'university', semester: 4, credits: 3 },
    { kind: 'elective', semester: 5, credits: 3 },
    { kind: 'university', semester: 5, credits: 4 },
    { kind: 'elective', semester: 6, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11, note: 'At least one has to be a social science and one a humanities course.' },
  ],
});
