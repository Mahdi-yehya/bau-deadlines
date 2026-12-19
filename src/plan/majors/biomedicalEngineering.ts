import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Biomedical Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, Biomedical-Engineering-Program.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * - ENGR 500 has 1 credit in this program's plan, but 2 in its course table and in every other program. Only 2 adds up to 150.
 * - 6 of the technical elective credits can come from other programs (not listed here)
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - COME 221: the plan's table asks for POWE 212 and ENGR 002, its own page for POWE 212. The first is used
 * - COME 222: the plan's table asks for COME 221 and COME 214, its own page for COME 221. The first is used
 * - BIME 413: the plan's table asks for COME 384, its own page for COME 381. The first is used
 * - BIME 421: the plan's table asks for BIME 350, its own page for BIME 336. The first is used
 * - BIME 432: the plan's table asks for HESC 201, its own page for BIOL 231. The first is used
 * - BIME 502: the plan's table asks for BIME 501, its own page for nothing. The first is used
 * - BIOL 451 asks for BIOL 334, not in the plan
 */
export const biomedicalEngineering = (): Major =>
  compose({
  id: 'biomedical-engineering',
  name: 'Biomedical Engineering',
  faculty: 'engineering',
  credits: 150,
  semesters: 11,
  summers: [3, 6, 9],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Technical electives' },
  courses: [
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 1 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 1 },
    { code: 'PHYS 281', title: 'Electricity and Magnetism', credits: 3, semester: 1 },
    { code: 'ENGR 002', title: 'Introduction to Engineering', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },

    { code: 'COMP 225', title: 'Digital Systems I', credits: 3, semester: 2 },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 2, pre: ['MATH 281', 'MATH 282'] },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 2 },
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 2 },
    { code: 'POWE 212', title: 'Electric Circuits I', credits: 3, semester: 2 },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },

    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },
    { code: 'BIOL 231', title: 'Biology I', credits: 3, semester: 3 },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 3, co: ['CHEM 241'] },

    { code: 'HESC 201', title: 'Human Anatomy and Physiology', credits: 3, semester: 4 },
    { code: 'COME 221', title: 'Electronic Circuits I', credits: 3, semester: 4, pre: ['POWE 212', 'ENGR 002'] },
    { code: 'COME 214', title: 'Electric Circuits II', credits: 3, semester: 4, pre: ['POWE 212'] },
    { code: 'COME 212L', title: 'Electric Circuits LAB', credits: 1, semester: 4, co: ['COME 214'] },
    { code: 'COMP 226', title: 'Digital Systems II', credits: 3, semester: 4, pre: ['COMP 225'] },
    { code: 'POWE 271', title: 'Electromagnetic Fundamentals', credits: 3, semester: 4, pre: ['PHYS 281'] },

    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 5, pre: ['MATH 282'] },
    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 5, pre: ['MATH 283'] },
    { code: 'COME 222', title: 'Electronic Circuits II', credits: 3, semester: 5, pre: ['COME 221', 'COME 214'] },
    { code: 'COME 222L', title: 'Electronic Circuits Laboratory', credits: 1, semester: 5, co: ['COME 222'] },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 5 },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 5, pre: ['ENGL 211'] },

    { code: 'CHEM 405', title: 'Solid State Chemistry', credits: 2, semester: 6 },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 6, asks: '90 credits passed' },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },

    { code: 'COME 381', title: 'Signals and Systems', credits: 3, semester: 7 },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },
    { code: 'BIME 350', title: 'Biophysics and Biomechanics', credits: 3, semester: 7, pre: ['PHYS 280'] },
    { code: 'BIME 441', title: 'Biomedical Sensors', credits: 3, semester: 7, pre: ['COME 222'] },
    { code: 'COMP 335', title: 'Microprocessors for Biomedical Engineering', credits: 3, semester: 7, pre: ['COMP 226'] },
    { code: 'BIME 336', title: 'Machine Learning for Medical Applications', credits: 3, semester: 7 },

    { code: 'BIME 305', title: 'Control Systems for Medical Applications', credits: 3, semester: 8, pre: ['COME 214', 'MATH 283'] },
    { code: 'BIME 351', title: 'Artificial Organs and Devices', credits: 3, semester: 8, pre: ['HESC 201'] },
    { code: 'BIME 314L', title: 'Hands on Biomedical Prototyping Laboratory', credits: 1, semester: 8, pre: ['COMP 335'] },
    { code: 'BIME 310', title: 'Biomedical Instrumentation I', credits: 3, semester: 8, pre: ['BIME 441'] },
    { code: 'COME 384', title: 'Digital Signal Processing', credits: 3, semester: 8, pre: ['COME 381'] },
    { code: 'BIME 312', title: 'Medical Device Maintenance and Repair', credits: 2, semester: 8, co: ['BIME 441'] },

    { code: 'BIME 499', title: 'Internship (Approved Experience / Independent Study)', credits: 1, semester: 9 },

    { code: 'BIME 413', title: 'Biomedical Image Processing', credits: 3, semester: 10, pre: ['COME 384'] },
    { code: 'BIME 411', title: 'Biomedical Instrumentation II', credits: 3, semester: 10, pre: ['BIME 310'] },
    { code: 'BIME 411L', title: 'Biomedical Instrumentation Laboratory', credits: 1, semester: 10, co: ['BIME 411'] },
    { code: 'BIME 421', title: 'Biomedical Imaging I', credits: 3, semester: 10, pre: ['BIME 350'] },
    { code: 'BIME 320', title: 'Biomedical Ethics and Human Safety', credits: 1, semester: 10, pre: ['ENGR 001'] },
    { code: 'BIME 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },

    { code: 'BIME 422', title: 'Biomedical Imaging II', credits: 3, semester: 11, pre: ['BIME 421'] },
    { code: 'BIME 422L', title: 'Biomedical Imaging Laboratory', credits: 1, semester: 11, co: ['BIME 422'] },
    { code: 'BIME 432', title: 'Biological Materials', credits: 3, semester: 11, pre: ['HESC 201'] },
    { code: 'BIME 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['BIME 501'] },

    { code: 'BIME 511', title: 'Cell and Tissue Engineering', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIME 541', title: 'Telemedicine', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIME 532', title: 'Introduction to Neuroscience for Engineers', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIME 524', title: 'Biomedical Photonics and Optical Imaging', credits: 3, pre: ['BIOL 231'] },
    { code: 'BIOL 451', title: 'Bioinformatics', credits: 3, asks: 'BIOL 334' },
    { code: 'INME 482', title: 'Engineering Project Management', credits: 3, pre: ['ENGL 300'] },
    { code: 'COMP 424', title: 'Artificial Intelligence and Robotics for Engineers', credits: 3, pre: ['COMP 208'] },
    { code: 'COMP 215', title: 'Python', credits: 3, pre: ['COMP 208'] },
    { code: 'POWE 435', title: 'Electric Machinery I', credits: 3, pre: ['POWE 271'] },
    { code: 'POWE 433', title: 'Power Electronic Circuits I', credits: 3, pre: ['COME 221'] },
    { code: 'COME 411', title: 'Instrumentation', credits: 3, pre: ['COME 221'] },
    { code: 'COME 576', title: 'Optical Communications', credits: 3, pre: ['POWE 271'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 6, credits: 3 },
    { kind: 'elective', semester: 8, credits: 3 },
    { kind: 'elective', semester: 10, credits: 3 },
    { kind: 'elective', semester: 11, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
