import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Biology, 97 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Science/Bachelor/Biology
 * - prerequisites: each course's own page, else the table on the program page of its track, Biology-Computational-Biology-Track
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. The mandatory ones it names fill the first of them.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - BIOL 336L: the program page's own table asks for BIOL 233, its own page for nothing. Its page is used
 * - BIOL 433: the program page's own table asks for BIOL 233, its own page for BIOL 232. Its page is used
 * - BIOL 432: the program page's own table asks for BIOL 233, its own page for BIOL 232. Its page is used
 */
export const biology = (): Major =>
  compose({
  id: 'biology',
  name: 'Biology',
  faculty: 'science',
  credits: 97,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Departmental electives' },
  courses: [
    { code: 'BIOL 231', title: 'Biology I', credits: 3, semester: 1, unsure: true },
    { code: 'BIOL 231L', title: 'Biology I Laboratory', credits: 1, semester: 1, co: ['BIOL 231'] },
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1, unsure: true },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'MATH 241', title: 'Calculus and Analytical Geometry', credits: 3, semester: 1 },
    { code: 'PHYS 243', title: 'General Physics', credits: 3, semester: 1, unsure: true },
    { code: 'PHYS 243L', title: 'General Physics Laboratory', credits: 1, semester: 1, co: ['PHYS 243'] },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'BIOL 232', title: 'Biology II', credits: 3, semester: 2, pre: ['BIOL 231'] },
    { code: 'BIOL 232L', title: 'Biology II Laboratory', credits: 1, semester: 2, co: ['BIOL 232'] },
    { code: 'BIOL 238', title: 'Human Physiology', credits: 3, semester: 2, pre: ['BIOL 231'] },
    { code: 'CHEM 234', title: 'Organic Chemistry', credits: 3, semester: 2, unsure: true },
    { code: 'CHEM 234L', title: 'Organic Chemistry Laboratory', credits: 1, semester: 2, co: ['CHEM 234'] },
    { code: 'CMPS 241', title: 'Introduction to Programming', credits: 3, semester: 2, unsure: true },
    { code: 'MATH 250', title: 'Biostatistics', credits: 3, semester: 2 },

    { code: 'BCHM 331', title: 'Biochemistry', credits: 3, semester: 3, pre: ['CHEM 234'] },
    { code: 'BCHM 331L', title: 'Biochemistry Laboratory', credits: 1, semester: 3, co: ['BCHM 331'] },
    { code: 'BIOL 333', title: 'Microbiology', credits: 3, semester: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 333L', title: 'Microbiology Laboratory', credits: 1, semester: 3, co: ['BIOL 333'] },
    { code: 'BIOL 334', title: 'Cell and Molecular Biology', credits: 3, semester: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 334L', title: 'Cell and Molecular Biology Laboratory', credits: 1, semester: 3, co: ['BIOL 334'] },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },

    { code: 'BIOL 332', title: 'Immunology', credits: 2, semester: 4, pre: ['BIOL 231'] },
    { code: 'BIOL 336', title: 'Plant Physiology', credits: 3, semester: 4, pre: ['BIOL 232'] },
    { code: 'BIOL 336L', title: 'Plant Physiology Laboratory', credits: 1, semester: 4, co: ['BIOL 336'] },
    { code: 'BIOL 338', title: 'Genetics', credits: 3, semester: 4, pre: ['BIOL 231'] },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 4 },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 4 },

    { code: 'BCHM 437', title: 'Endocrinology', credits: 3, semester: 5, pre: ['BCHM 331'] },
    { code: 'BIOL 433', title: 'Developmental Biology', credits: 3, semester: 5, pre: ['BIOL 232'] },
    { code: 'BIOL 433L', title: 'Developmental Biology Laboratory', credits: 1, semester: 5, co: ['BIOL 433'] },
    { code: 'BIOL 435', title: 'Seminar in Biology', credits: 1, semester: 5, unsure: true },
    { code: 'BIOL 439', title: 'Biology Internship', credits: 2, semester: 5, unsure: true },

    { code: 'BCHM 434', title: 'Biotechnology', credits: 3, semester: 6, pre: ['BIOL 334'] },
    { code: 'BIOL 432', title: 'Ecology', credits: 3, semester: 6, pre: ['BIOL 232'] },
    { code: 'BIOL 432L', title: 'Ecology Laboratory', credits: 1, semester: 6, co: ['BIOL 432'] },
    { code: 'BIOL 444', title: 'Senior Project', credits: 2, semester: 6, unsure: true },

    { code: 'BCHM 446', title: 'Gene Therapy', credits: 3, pre: ['BIOL 334'] },
    { code: 'BCHM 447', title: 'Biochemical and Molecular Toxicology', credits: 3, pre: ['BCHM 331'] },
    { code: 'BCHM 448', title: 'Molecular Biology of Cancer', credits: 3, pre: ['BIOL 334'] },
    { code: 'BCHM 449', title: 'Nucleic Acid - Protein Interaction', credits: 3, pre: ['BIOL 334'] },
    { code: 'BIOL 342', title: 'Histology', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 344', title: 'Virology', credits: 3, pre: ['BIOL 333'] },
    { code: 'BIOL 441', title: 'Cell and Tissue Culture', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 442', title: 'Biology of Invertebrates', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 443', title: 'Food Microbiology', credits: 3, pre: ['BIOL 333'] },
    { code: 'BIOL 449', title: 'Comparative Vertebrate Anatomy', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 451', title: 'Bioinformatics', credits: 3, pre: ['BIOL 334'] },
    { code: 'BIOL 452', title: 'Medical Microbiology', credits: 3, pre: ['BIOL 333'] },
    { code: 'BIOL 453', title: 'Environmental Studies', credits: 3, pre: ['BIOL 231'] },
    { code: 'PHYS 352', title: 'Biophysics', credits: 3, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'elective', semester: 4, credits: 3 },
    { kind: 'elective', semester: 5, credits: 3 },
    { kind: 'university', semester: 5, credits: 4 },
    { kind: 'elective', semester: 6, credits: 3 },
    { kind: 'university', semester: 6, credits: 2 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 8, note: 'At least one has to be a social science and one a humanities course.' },
  ],
});
