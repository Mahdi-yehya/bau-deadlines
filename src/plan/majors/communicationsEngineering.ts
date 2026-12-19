import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Communications and Electronics Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, Communications-and-Electronics-Engineering-Program.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - COME 221: the plan's table asks for POWE 212 and ENGR 002, its own page for POWE 212. The first is used
 * - COMP 426: the plan's table asks for COMP 321, its own page for COMP 325 or COMP 328. The first is used
 * - COME 592: the plan's table asks for COME 380, its own page for COME 485. The first is used
 * - COME 501: the plan's table asks for ENGR 500, its own page for nothing. The first is used
 * - COME 502: the plan's table asks for COME 501, its own page for nothing. The first is used
 */
export const communicationsEngineering = (): Major =>
  compose({
  id: 'communications-engineering',
  name: 'Communications and Electronics Engineering',
  faculty: 'engineering',
  credits: 150,
  semesters: 11,
  summers: [3, 6, 9],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Technical electives', note: 'The first four (COME 413, 577, 589 and 594) are the Artificial Intelligence and Telecommunication Networks track. Without a track, mix any of them, with at most 6 credits from outside the program.' },
  courses: [
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 1 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 1 },
    { code: 'PHYS 281', title: 'Electricity and Magnetism', credits: 3, semester: 1 },
    { code: 'ENGR 002', title: 'Introduction to Engineering', credits: 2, semester: 1 },
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 1 },

    { code: 'COMP 225', title: 'Digital Systems I', credits: 3, semester: 2 },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 2, pre: ['MATH 281', 'MATH 282'] },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 2 },
    { code: 'COMP 215', title: 'Programming for Engineers', credits: 3, semester: 2, pre: ['COMP 208'] },
    { code: 'POWE 212', title: 'Electric Circuits I', credits: 3, semester: 2 },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },

    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },
    { code: 'CHEM 241L', title: 'Principles of Chemistry LAB', credits: 1, semester: 3, co: ['CHEM 241'] },

    { code: 'MATH 380', title: 'Discrete Mathematics', credits: 3, semester: 4, pre: ['MATH 282'] },
    { code: 'COME 221', title: 'Electronic Circuits I', credits: 3, semester: 4, pre: ['POWE 212', 'ENGR 002'] },
    { code: 'COME 214', title: 'Electric Circuits II', credits: 3, semester: 4, pre: ['POWE 212'] },
    { code: 'COME 212L', title: 'Electric Circuits LAB', credits: 1, semester: 4, co: ['COME 214'] },
    { code: 'POWE 271', title: 'Electromagnetic Fundamentals', credits: 3, semester: 4, pre: ['PHYS 281'] },
    { code: 'COMP 321', title: 'Introduction to Microcomputers', credits: 3, semester: 4, pre: ['COMP 225'] },

    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 5, pre: ['MATH 282'] },
    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 5, pre: ['MATH 283'] },
    { code: 'COME 216', title: 'Fundamentals of Artificial Intelligence', credits: 3, semester: 5, pre: ['MATH 380', 'COMP 215'] },
    { code: 'COME 222', title: 'Electronic Circuits II', credits: 3, semester: 5, pre: ['COME 221'] },
    { code: 'COME 222L', title: 'Electronic Circuits LAB', credits: 1, semester: 5, co: ['COME 222'] },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 5 },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 5, pre: ['ENGL 211'] },

    { code: 'CHEM 405', title: 'Solid State Chemistry', credits: 2, semester: 6 },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 6, asks: '90 credits passed' },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },

    { code: 'COME 322', title: 'Introduction to IoT', credits: 3, semester: 7, pre: ['COME 221'] },
    { code: 'COMP 426', title: 'Microprocessor Interfacing', credits: 3, semester: 7, pre: ['COMP 321'] },
    { code: 'COME 372', title: 'Propagation and Antennas I', credits: 4, semester: 7, pre: ['POWE 271'] },
    { code: 'COME 381', title: 'Signals and Systems', credits: 3, semester: 7 },
    { code: 'COME 484', title: 'Telecommunication Networks', credits: 3, semester: 7, pre: ['COMP 225'] },
    { code: 'COME 484L', title: 'Telecommunication Networks LAB', credits: 1, semester: 7, co: ['COME 484'] },

    { code: 'COME 473', title: 'Propagation and Antennas II', credits: 3, semester: 8, pre: ['COME 372'] },
    { code: 'COME 473L', title: 'Propagation and Antennas Laboratory', credits: 1, semester: 8, co: ['COME 473'] },
    { code: 'COME 380', title: 'Communication Theory and Systems I', credits: 3, semester: 8, pre: ['COME 381', 'MATH 381'] },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 8, pre: ['ENGL 211'] },
    { code: 'COME 384', title: 'Digital Signal Processing', credits: 3, semester: 8, pre: ['COME 381'] },
    { code: 'COME 475', title: 'Special Topics in RF', credits: 1, semester: 8 },
    { code: 'COME 488', title: 'Cybersecurity Fundamentals', credits: 3, semester: 8, pre: ['COME 484', 'COME 484L'] },

    { code: 'COME 499', title: 'Internship (Approved Experience / Independent Study)', credits: 1, semester: 9 },

    { code: 'COME 485', title: 'Communication Theory and Systems II', credits: 3, semester: 10, pre: ['COME 380'] },
    { code: 'COME 485L', title: 'Communication LAB', credits: 1, semester: 10, co: ['COME 485'] },
    { code: 'COME 592', title: 'Wireless Communication Systems', credits: 3, semester: 10, pre: ['COME 380'] },
    { code: 'COME 592L', title: 'Wireless Communications LAB', credits: 1, semester: 10, co: ['COME 592'] },
    { code: 'POWE 425', title: 'Introduction to Electrical Power Systems', credits: 3, semester: 10, pre: ['POWE 271'] },
    { code: 'COME 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },

    { code: 'COME 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['COME 501'] },
    { code: 'COME 576', title: 'Optical Communications', credits: 3, semester: 11, pre: ['POWE 271'] },

    { code: 'COME 413', title: 'Datascience & Machine Learning', credits: 3, pre: ['COME 216'] },
    { code: 'COME 594', title: 'Introduction to Telco Cloud', credits: 3, pre: ['COME 592'] },
    { code: 'COME 577', title: 'Radio Frequency Components', credits: 3, pre: ['COME 473'] },
    { code: 'COME 589', title: 'Cellular Communications', credits: 3, pre: ['COME 380'] },
    { code: 'COME 423', title: 'Digital Integrated Circuits', credits: 3, pre: ['COME 221'] },
    { code: 'COME 470', title: 'Acoustics', credits: 3, pre: ['COME 372'] },
    { code: 'COME 528', title: 'Radio Frequency Communication Circuits', credits: 3, pre: ['COME 222', 'COME 473'] },
    { code: 'COME 535', title: 'Embedded Systems', credits: 3, pre: ['COMP 426'] },
    { code: 'COME 537', title: 'VLSI Design', credits: 3, pre: ['COME 221', 'COMP 225'] },
    { code: 'COME 564', title: 'Semiconductor Devices', credits: 3 },
    { code: 'INME 482', title: 'Engineering Project Management', credits: 3, pre: ['ENGL 300'] },
    { code: 'POWE 435', title: 'Electric Machinery I', credits: 3, pre: ['POWE 271'] },
    { code: 'POWE 433', title: 'Power Electronic Circuits I', credits: 3, pre: ['COME 221'] },
    { code: 'POWE 342', title: 'Control Systems I', credits: 3, pre: ['MATH 283', 'COME 214'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 6, credits: 3 },
    { kind: 'elective', semester: 10, credits: 3 },
    { kind: 'elective', semester: 11, credits: 9 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
