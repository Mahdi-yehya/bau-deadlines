import type { Major } from '../types';
import { scienceElectives } from './scienceElectives.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * B.Sc. in Computer Science, 100 credits.
 *
 * Copied on 19 Dec 2026 from BAU's live website, not the 2019 study plan PDF, which is out of date:
 * - semesters and credits: bau.edu.lb/Program/Science/Bachelor/Computer-Science
 * - prerequisites: the same page, compared with each course's own page (bau.edu.lb/Course/Science/…)
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree:
 * - CMPS 326: the program page lists no prerequisite, the course page asks for CMPS 242. The stricter one is used.
 * - CMPS 452: the course page says "Math 250" (a Biology course); the program page says MATH 242, used here.
 * - CMPS 342: the course page adds CBIO 301, which is for the Computational Biology track only.
 * - CMPS 444: 1 credit in the study plan, 3 in the core list. Only 1 adds up to 53 core credits.
 */
export const computerScience: Major = {
  id: 'computer-science',
  name: 'Computer Science',
  faculty: 'science',
  credits: 100,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Departmental electives', note: 'For a track, take all of them from that track.' },
  courses: [
    { code: 'CMPS 241', title: 'Introduction to Programming', credits: 3, semester: 1 },
    { code: 'MATH 241', title: 'Calculus and Analytical Geometry', credits: 3, semester: 1 },
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1 },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'PHYS 243', title: 'General Physics', credits: 3, semester: 1 },
    { code: 'PHYS 243L', title: 'General Physics Laboratory', credits: 1, semester: 1, co: ['PHYS 243'] },

    { code: 'CMPS 242', title: 'Object Oriented Programming', credits: 3, semester: 2, pre: ['CMPS 241'] },
    { code: 'CMPS 244', title: 'Digital Circuits', credits: 3, semester: 2 },
    { code: 'CMPS 248', title: 'Discrete Structures I', credits: 3, semester: 2, pre: ['CMPS 241'] },
    { code: 'MATH 242', title: 'Probability and Statistics', credits: 3, semester: 2 },

    { code: 'CMPS 246', title: 'Web Programming', credits: 3, semester: 3, pre: ['CMPS 241'] },
    { code: 'CMPS 342', title: 'Database Systems', credits: 3, semester: 3, pre: ['CMPS 242'] },
    { code: 'CMPS 345', title: 'Discrete Structures II', credits: 3, semester: 3, pre: ['CMPS 248'] },
    { code: 'CMPS 347', title: 'Data Structures', credits: 3, semester: 3, pre: ['CMPS 242'] },
    { code: 'MATH 341', title: 'Linear Algebra', credits: 3, semester: 3 },

    { code: 'CMPS 344', title: 'Software Engineering', credits: 3, semester: 4, pre: ['CMPS 242'] },
    { code: 'CMPS 346', title: 'Theory of Computation', credits: 3, semester: 4, pre: ['CMPS 248'] },
    { code: 'CMPS 447', title: 'Computer Networks', credits: 3, semester: 4, pre: ['CMPS 347'] },
    { code: 'MATH 348', title: 'Numerical Methods', credits: 3, semester: 4, pre: ['MATH 241'] },

    { code: 'CMPS 441', title: 'Fundamentals of Algorithms', credits: 3, semester: 5, pre: ['CMPS 347', 'CMPS 345'] },
    { code: 'CMPS 443', title: 'Senior Project I', credits: 1, semester: 5 },
    { code: 'CMPS 445', title: 'Concepts of Programming Languages', credits: 3, semester: 5, pre: ['CMPS 347'] },
    { code: 'CMPS 455', title: 'Computer Security', credits: 3, semester: 5, pre: ['CMPS 447'] },

    { code: 'CMPS 343', title: 'Computer Organization & Architecture', credits: 3, semester: 6, pre: ['CMPS 244'] },
    { code: 'CMPS 442', title: 'Operating Systems', credits: 3, semester: 6, pre: ['CMPS 347'] },
    { code: 'CMPS 444', title: 'Senior Project II', credits: 1, semester: 6, pre: ['CMPS 443'] },

    // Departmental electives: 9 credits, chosen freely or all from one track.
    { code: 'CMPS 326', title: 'Introduction to Human-Computer Interaction', credits: 3, pre: ['CMPS 242'], track: 'software' },
    { code: 'CMPS 352', title: 'Mobile App Development', credits: 3, pre: ['CMPS 342'], track: 'software' },
    { code: 'CMPS 461', title: 'Advanced Web Development', credits: 3, pre: ['CMPS 246', 'CMPS 342'], track: 'software' },
    { code: 'CMPS 462', title: 'Distributed Systems', credits: 3, pre: ['CMPS 447'], track: 'software' },
    { code: 'CMPS 463', title: 'Game Design and Development', credits: 3, pre: ['CMPS 347'], track: 'software' },
    { code: 'CMPS 464', title: 'Competitive Programming', credits: 3, pre: ['CMPS 441'], track: 'software' },

    { code: 'CMPS 325', title: 'Computer and Society', credits: 3, track: 'security' },
    { code: 'CMPS 354', title: 'Applied Machine Learning for Cybersecurity', credits: 3, pre: ['MATH 242', 'CMPS 347'], track: 'security' },
    { code: 'CMPS 465', title: 'Cloud and Edge Computing', credits: 3, pre: ['CMPS 447'], track: 'security' },
    { code: 'CMPS 466', title: 'Blockchain', credits: 3, pre: ['CMPS 455'], track: 'security' },
    { code: 'CMPS 467', title: 'Internet of Things', credits: 3, pre: ['CMPS 447'], track: 'security' },
    { code: 'CMPS 468', title: 'Malware Analysis and Reverse Engineering', credits: 3, pre: ['CMPS 343', 'CMPS 455'], track: 'security' },

    { code: 'CMPS 356', title: 'Introduction to Data Science', credits: 3, pre: ['MATH 242'], track: 'ai' },
    { code: 'CMPS 452', title: 'Introduction to Data Mining', credits: 3, pre: ['CMPS 342', 'MATH 242'], track: 'ai' },
    { code: 'CMPS 453', title: 'Artificial Intelligence', credits: 3, pre: ['CMPS 347', 'CMPS 345'], track: 'ai' },
    { code: 'CMPS 469', title: 'Big Data and Data Analytics', credits: 3, pre: ['MATH 242', 'CMPS 342'], track: 'ai' },
    { code: 'CMPS 470', title: 'Deep Learning', credits: 3, pre: ['CMPS 347'], track: 'ai' },
    { code: 'CMPS 472', title: 'Applied Artificial Intelligence', credits: 3, pre: ['CMPS 347', 'CMPS 342'], track: 'ai' },

    { code: 'CMPS 327', title: 'Image Processing', credits: 3, pre: ['CMPS 242'] },
    { code: 'CMPS 348', title: 'Compiler Construction', credits: 3, pre: ['CMPS 347'] },
    { code: 'CMPS 349', title: 'File Structures', credits: 3, pre: ['CMPS 347'] },
    { code: 'CMPS 450', title: 'Computer Graphics', credits: 3, pre: ['CMPS 347'] },
    { code: 'CMPS 451', title: 'Software Design and Quality', credits: 3, pre: ['CMPS 344'] },
    { code: 'CMPS 454', title: 'Logic and Automated Reasoning', credits: 3, pre: ['CMPS 445', 'CMPS 248'] },
    { code: 'CMPS 456', title: 'Topics in Computer Science', credits: 3 },

    ...universityRequirements,
    ...scienceElectives,
  ],
  blocks: [
    { kind: 'university', semester: 1, credits: 2 },
    { kind: 'university', semester: 2, credits: 6 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 4, credits: 2 },
    { kind: 'elective', semester: 4, credits: 3 },
    { kind: 'elective', semester: 5, credits: 3 },
    { kind: 'science', semester: 5, credits: 3 },
    { kind: 'university', semester: 6, credits: 4 },
    { kind: 'elective', semester: 6, credits: 3 },
    { kind: 'science', semester: 6, credits: 2 },
  ],
  // "5 credits from the University Mandatory courses list, 4 from social sciences, 4 from humanities
  // and 3 from other lists of the university elective courses" (the program page), and 5 of MATH, PHYS, CHEM.
  groups: [
    { id: 'mandatory', kind: 'university', credits: 5 },
    { id: 'social', kind: 'university', credits: 4 },
    { id: 'humanities', kind: 'university', credits: 4 },
    { id: 'other', kind: 'university', credits: 3 },
    { id: 'science', kind: 'science', credits: 5 },
  ],
};
