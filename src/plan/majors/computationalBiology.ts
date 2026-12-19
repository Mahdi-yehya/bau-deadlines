import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Biology, Computational Biology track, 97 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Science/Bachelor/Biology-Computational-Biology-Track
 * - prerequisites: each course's own page, else the table on the program page
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. The mandatory ones it names fill the first of them.
 * BIOL 336, 432 and 433: their own pages ask for BIOL 232, which this track does not have. Its table asks for the first Biology course.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BIOL 336L: the program page's own table asks for BIOL 233, its own page for nothing. Its page is used
 * - BIOL 433: the program page's own table asks for BIOL 233, its own page for BIOL 232. Its page is used
 * - CMPS 342: CBIO 301 is asked for before it, but both are in term 5: taken together
 * - BIOL 432: the program page's own table asks for BIOL 233, its own page for BIOL 232. Its page is used
 */
export const computationalBiology = (): Major =>
  compose({
  id: 'computational-biology',
  name: 'Biology, Computational Biology track',
  faculty: 'science',
  credits: 97,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  courses: [
    { code: 'BIOL 231', title: 'Biology I', credits: 3, semester: 1, unsure: true },
    { code: 'BIOL 231L', title: 'Biology I Laboratory', credits: 1, semester: 1, co: ['BIOL 231'] },
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1, unsure: true },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'MATH 241', title: 'Calculus and Analytical Geometry', credits: 3, semester: 1 },
    { code: 'PHYS 243', title: 'General Physics', credits: 3, semester: 1, unsure: true },
    { code: 'PHYS 243L', title: 'General Physics Laboratory', credits: 1, semester: 1, co: ['PHYS 243'] },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'BIOL 238', title: 'Human Physiology', credits: 3, semester: 2, pre: ['BIOL 231'] },
    { code: 'CHEM 234', title: 'Organic Chemistry', credits: 3, semester: 2, unsure: true },
    { code: 'CHEM 234L', title: 'Organic Chemistry Laboratory', credits: 1, semester: 2, co: ['CHEM 234'] },
    { code: 'CMPS 241', title: 'Introduction to Programming', credits: 3, semester: 2, unsure: true },
    { code: 'MATH 250', title: 'Biostatistics', credits: 3, semester: 2 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'BCHM 331', title: 'Biochemistry', credits: 3, semester: 3, pre: ['CHEM 234'] },
    { code: 'BCHM 331L', title: 'Biochemistry Laboratory', credits: 1, semester: 3, co: ['BCHM 331'] },
    { code: 'BIOL 333', title: 'Microbiology', credits: 3, semester: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 333L', title: 'Microbiology Laboratory', credits: 1, semester: 3, co: ['BIOL 333'] },
    { code: 'BIOL 334', title: 'Cell and Molecular Biology', credits: 3, semester: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 334L', title: 'Cell and Molecular Biology Laboratory', credits: 1, semester: 3, co: ['BIOL 334'] },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 3 },

    { code: 'BIOL 332', title: 'Immunology', credits: 2, semester: 4, pre: ['BIOL 231'] },
    { code: 'BIOL 336', title: 'Plant Physiology', credits: 3, semester: 4, pre: ['BIOL 231'] },
    { code: 'BIOL 336L', title: 'Plant Physiology Laboratory', credits: 1, semester: 4, co: ['BIOL 336'] },
    { code: 'BIOL 338', title: 'Genetics', credits: 3, semester: 4, pre: ['BIOL 231'] },
    { code: 'CMPS 242', title: 'Object Oriented Programming', credits: 3, semester: 4, pre: ['CMPS 241'] },
    { code: 'MATH 348', title: 'Numerical Methods', credits: 3, semester: 4, pre: ['MATH 241'] },

    { code: 'BCHM 437', title: 'Endocrinology', credits: 3, semester: 5, pre: ['BCHM 331'] },
    { code: 'BIOL 433', title: 'Developmental Biology', credits: 3, semester: 5, pre: ['BIOL 231'] },
    { code: 'BIOL 433L', title: 'Developmental Biology Laboratory', credits: 1, semester: 5, co: ['BIOL 433'] },
    { code: 'CBIO 301', title: 'Applied Bioinformatics', credits: 3, semester: 5, unsure: true },
    { code: 'CMPS 342', title: 'Database Systems', credits: 3, semester: 5, pre: ['CMPS 242'], co: ['CBIO 301'] },

    { code: 'BCHM 434', title: 'Biotechnology', credits: 3, semester: 6, pre: ['BIOL 334'] },
    { code: 'BIOL 432', title: 'Ecology', credits: 3, semester: 6, pre: ['BIOL 231'] },
    { code: 'BIOL 432L', title: 'Ecology Laboratory', credits: 1, semester: 6, co: ['BIOL 432'] },
    { code: 'BIOL 435', title: 'Seminar in Biology', credits: 1, semester: 6, unsure: true },
    { code: 'CBIO 444', title: 'Internship', credits: 2, semester: 6, unsure: true },
    { code: 'CMPS 452', title: 'Introduction to Data Mining', credits: 3, semester: 6, pre: ['CMPS 342', 'MATH 250'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 2 },
    { kind: 'university', semester: 4, credits: 2 },
    { kind: 'university', semester: 5, credits: 2 },
    { kind: 'university', semester: 6, credits: 2 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 8, note: 'At least one has to be a social science and one a humanities course.' },
  ],
});
