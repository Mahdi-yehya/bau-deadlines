import type { Major } from '../types';
import { compose } from './compose.ts';
import { scienceFacultyElectives } from './scienceFacultyElectives.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Physics, 97 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Science/Bachelor/Physics
 * - prerequisites: each course's own page, else the table on the program page of its track, Physics-Applied-Computational-Physics-Track
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. The mandatory ones it names fill the first of them.
 */
export const physics = (): Major =>
  compose({
  id: 'physics',
  name: 'Physics',
  faculty: 'science',
  credits: 97,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Departmental electives' },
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
    { code: 'PHYS 242', title: 'Thermal Physics', credits: 2, semester: 2, unsure: true },
    { code: 'PHYS 242L', title: 'Thermal Physics Laboratory', credits: 1, semester: 2, co: ['PHYS 242'] },
    { code: 'PHYS 244', title: 'Physical Optics', credits: 2, semester: 2, unsure: true },
    { code: 'PHYS 244L', title: 'Physical Optics Laboratory', credits: 1, semester: 2, co: ['PHYS 244'] },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'PHYS 341', title: 'Classical Mechanics and Waves', credits: 3, semester: 3, unsure: true },
    { code: 'PHYS 341L', title: 'Classical Mechanics and Waves Laboratory', credits: 1, semester: 3, co: ['PHYS 341'] },
    { code: 'PHYS 345', title: 'Mathematical Methods for Physics', credits: 3, semester: 3, pre: ['MATH 241'] },
    { code: 'PHYS 347', title: 'Modern Physics', credits: 2, semester: 3, unsure: true },
    { code: 'PHYS 347L', title: 'Modern Physics Laboratory', credits: 1, semester: 3, co: ['PHYS 347'] },
    { code: 'PHYS 349', title: 'Theoretical Methods for Physicists', credits: 2, semester: 3, unsure: true },

    { code: 'PHYS 342', title: 'Quantum Mechanics I', credits: 3, semester: 4, pre: ['PHYS 347'] },
    { code: 'PHYS 346', title: 'Electromagnetic Theory', credits: 3, semester: 4, pre: ['PHYS 243'] },
    { code: 'PHYS 346L', title: 'Electromagnetic Theory Laboratory', credits: 1, semester: 4, co: ['PHYS 346'] },

    { code: 'PHYS 441', title: 'Electrodynamics', credits: 3, semester: 5, pre: ['PHYS 346'] },
    { code: 'PHYS 443', title: 'Quantum Mechanics II', credits: 3, semester: 5, pre: ['PHYS 342'] },
    { code: 'PHYS 445', title: 'Relativity', credits: 3, semester: 5, pre: ['PHYS 346'] },

    { code: 'PHYS 440', title: 'Electronics', credits: 2, semester: 6, unsure: true },
    { code: 'PHYS 440L', title: 'Electronics Laboratory', credits: 1, semester: 6, co: ['PHYS 440'] },
    { code: 'PHYS 442', title: 'Solid State Physics', credits: 3, semester: 6, pre: ['PHYS 342'] },
    { code: 'PHYS 442L', title: 'Solid State Physics Laboratory', credits: 1, semester: 6, co: ['PHYS 442'] },
    { code: 'PHYS 444', title: 'Senior Project', credits: 2, semester: 6, unsure: true },
    { code: 'PHYS 446', title: 'Statistical Physics', credits: 3, semester: 6, pre: ['PHYS 242'] },

    { code: 'PHYS 350', title: 'Accelerators', credits: 3, unsure: true },
    { code: 'PHYS 351', title: 'Advanced Atomic Physics', credits: 3, unsure: true },
    { code: 'PHYS 352', title: 'Biophysics', credits: 3, unsure: true },
    { code: 'PHYS 353', title: 'Laser and its Applications', credits: 3, unsure: true },
    { code: 'PHYS 356', title: 'Astrophysics', credits: 3, unsure: true },
    { code: 'PHYS 358', title: 'Circuit Analysis', credits: 3, unsure: true },
    { code: 'PHYS 450', title: 'Materials Science', credits: 3, unsure: true },
    { code: 'PHYS 451', title: 'Elementary Particle Physics', credits: 3, unsure: true },
    { code: 'PHYS 453', title: 'Nuclear Physics', credits: 3, unsure: true },
    { code: 'PHYS 454', title: 'Molecular Physics', credits: 3, unsure: true },
    { code: 'PHYS 455', title: 'Computational Physics', credits: 3, unsure: true },
    ...scienceFacultyElectives,
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 2 },
    { kind: 'university', semester: 3, credits: 5 },
    { kind: 'elective', semester: 4, credits: 3 },
    { kind: 'faculty', semester: 4, credits: 3 },
    { kind: 'university', semester: 4, credits: 4 },
    { kind: 'faculty', semester: 5, credits: 3 },
    { kind: 'elective', semester: 5, credits: 3 },
    { kind: 'elective', semester: 6, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11, note: 'At least one has to be a social science and one a humanities course.' },
    { id: 'faculty', kind: 'faculty', credits: 6 },
  ],
});
