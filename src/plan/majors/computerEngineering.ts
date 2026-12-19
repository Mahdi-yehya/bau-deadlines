import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Computer Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, Computer-Engineering-Program.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * - up to 6 of the technical elective credits can come from the Communications and Electronics program (not listed here)
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - COME 223: the plan's table asks for POWE 212 and ENGR 002, its own page for POWE 212. The first is used
 * - COMP 232: the plan's table asks for COMP 210 and MATH 380, its own page for COMP 210 and COMP 231. The first is used
 * - COMP 364: the plan's table asks for COMP 215 and MATH 380, its own page for COMP 215. The first is used
 * - COMP 453: the plan's table asks for MATH 380, its own page for COMP 231. The first is used
 * - COMP 501: the plan's table asks for ENGR 500, its own page for nothing. The first is used
 * - COMP 502: the plan's table asks for COMP 501, its own page for nothing. The first is used
 * - COMP 477: any of COMP 325, COMP 232. COMP 325 is used
 */
export const computerEngineering = (): Major =>
  compose({
  id: 'computer-engineering',
  name: 'Computer Engineering',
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
    { code: 'PHYS 281', title: 'Electricity and Magnetism', credits: 3, semester: 1 },
    { code: 'ENGR 002', title: 'Introduction to Engineering', credits: 2, semester: 1 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 1 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },

    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 2 },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 2, pre: ['MATH 281', 'MATH 282'] },
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 2 },
    { code: 'COMP 225', title: 'Digital Systems I', credits: 3, semester: 2 },
    { code: 'POWE 212', title: 'Electric Circuits I', credits: 3, semester: 2 },
    { code: 'ENGL 001', title: 'English Language', credits: 2, semester: 2 },

    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 3 },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 3, co: ['CHEM 241'] },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 3 },

    { code: 'COMP 210', title: 'Programming II', credits: 3, semester: 4, pre: ['COMP 208'] },
    { code: 'COMP 215', title: 'Programming for Engineers', credits: 3, semester: 4, pre: ['COMP 208'] },
    { code: 'COME 223', title: 'Digital Electronics', credits: 3, semester: 4, pre: ['POWE 212', 'ENGR 002'] },
    { code: 'COMP 226', title: 'Digital Systems II', credits: 3, semester: 4, pre: ['COMP 225'] },
    { code: 'MATH 380', title: 'Discrete Mathematics', credits: 3, semester: 4, pre: ['MATH 282'] },
    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 4, pre: ['MATH 282'] },

    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 5, pre: ['MATH 283'] },
    { code: 'COMP 232', title: 'Data Structures', credits: 3, semester: 5, pre: ['COMP 210', 'MATH 380'] },
    { code: 'COMP 311', title: 'Object Oriented Programming', credits: 3, semester: 5, pre: ['COMP 210'] },
    { code: 'COMP 325', title: 'Microprocessor Organization and Design', credits: 3, semester: 5, pre: ['COMP 226'] },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 5, pre: ['ENGL 211'] },
    { code: 'COMP 364', title: 'Introduction to Artificial Intelligence and Machine Learning', credits: 3, semester: 5, pre: ['COMP 215', 'MATH 380'] },

    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 6, asks: '90 credits passed' },
    { code: 'CHEM 405', title: 'Solid State Chemistry', credits: 2, semester: 6 },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },

    { code: 'COMP 337', title: 'Analysis and Design of Algorithms', credits: 3, semester: 7, pre: ['COMP 232'] },
    { code: 'COMP 454', title: 'Computer Networks', credits: 3, semester: 7, pre: ['COMP 225'] },
    { code: 'COMP 454L', title: 'Computer Networks Laboratory', credits: 1, semester: 7, co: ['COMP 454'] },
    { code: 'COMP 453', title: 'Transmission and Processing of Digital Signals', credits: 3, semester: 7, pre: ['MATH 380'] },
    { code: 'COMP 423', title: 'Computer Architecture', credits: 3, semester: 7, pre: ['COMP 325'] },
    { code: 'COMP 551', title: 'Machine Learning', credits: 3, semester: 7, pre: ['COMP 364'] },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },

    { code: 'COMP 505', title: 'Cybersecurity I', credits: 3, semester: 8, pre: ['COMP 454', 'COMP 454L'] },
    { code: 'COMP 428', title: 'Digital Systems Design', credits: 3, semester: 8, pre: ['COMP 226'] },
    { code: 'COMP 442', title: 'Software Engineering', credits: 3, semester: 8, pre: ['COMP 311'] },
    { code: 'COMP 361', title: 'Control Systems for Computer Engineers', credits: 3, semester: 8, pre: ['MATH 283', 'POWE 212'] },
    { code: 'COMP 344', title: 'Database Systems', credits: 3, semester: 8, pre: ['COMP 232'] },

    { code: 'COMP 499', title: 'Internship (Approved Experience / Independent Study)', credits: 1, semester: 9 },

    { code: 'COMP 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },
    { code: 'COMP 543', title: 'Cryptography and Information Security', credits: 3, semester: 10, pre: ['COMP 232'] },
    { code: 'COMP 543L', title: 'Cryptography and Information Security Laboratory', credits: 1, semester: 10, co: ['COMP 543'] },
    { code: 'COMP 443', title: 'Operating Systems', credits: 3, semester: 10, pre: ['COMP 423'] },

    { code: 'COMP 452', title: 'Compilers', credits: 3, semester: 11, pre: ['COMP 311'] },
    { code: 'COMP 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['COMP 501'] },
    { code: 'COMP 525', title: 'Embedded and Microprocessor Systems', credits: 3, semester: 11, pre: ['COMP 325'] },

    { code: 'COMP 431', title: 'Queuing and Modeling', credits: 3, pre: ['MATH 381'] },
    { code: 'COMP 438', title: 'Performance Evaluation', credits: 3, pre: ['COMP 325', 'MATH 283'] },
    { code: 'COMP 444', title: 'System Programming', credits: 3, pre: ['COMP 443'] },
    { code: 'COMP 455', title: 'Mobile Computing', credits: 3, pre: ['COMP 210'] },
    { code: 'COMP 464', title: 'Operations Research for Computer Engineering', credits: 3, pre: ['MATH 380'] },
    { code: 'COMP 477', title: 'Emerging Trends in Computer Engineering', credits: 3, pre: ['COMP 325'] },
    { code: 'COMP 510', title: 'Internet Engineering', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 512', title: 'Web Programming', credits: 3, pre: ['COMP 344'] },
    { code: 'COMP 529', title: 'Hardware Security', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 530', title: 'Hardware/Software Co-Design', credits: 3, pre: ['COMP 225'] },
    { code: 'COMP 532', title: 'Information Theory & Coding', credits: 3, pre: ['COMP 337', 'MATH 381'] },
    { code: 'COMP 533', title: 'Computer Graphics', credits: 3, pre: ['COMP 311'] },
    { code: 'COMP 534', title: 'Pattern Recognition', credits: 3, pre: ['MATH 380'] },
    { code: 'COMP 535', title: 'Digital Image Processing', credits: 3, pre: ['COMP 453'] },
    { code: 'COMP 541', title: 'Software Development', credits: 3, pre: ['COMP 442'] },
    { code: 'COMP 554', title: 'IoT Platform Design and Implementation', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 555', title: 'Wireless Security', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 556', title: 'Sensor Networks', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 559', title: 'Internet Security', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 560', title: 'Deep Learning', credits: 3, pre: ['COMP 364'] },
    { code: 'COMP 561', title: 'Digital Control', credits: 3, pre: ['COMP 361'] },
    { code: 'COMP 564', title: 'Natural Language Processing', credits: 3, pre: ['COMP 364'] },
    { code: 'COMP 565', title: 'Computer Vision', credits: 3, pre: ['COMP 364'] },
    { code: 'COMP 567', title: 'Blockchain Network Programming', credits: 3, pre: ['COMP 454'] },
    { code: 'COMP 568', title: 'Soft Computing', credits: 3, pre: ['COMP 232'] },
    { code: 'ENGR 003', title: 'Engineering Project Management', credits: 3, pre: ['ENGL 300'] },
    { code: 'COME 221', title: 'Electronic Circuits I', credits: 3, pre: ['POWE 212'] },
    { code: 'COMP 474', title: 'Introduction to Robotics', credits: 3, pre: ['COMP 325'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 6, credits: 1 },
    { kind: 'elective', semester: 8, credits: 3 },
    { kind: 'elective', semester: 10, credits: 6 },
    { kind: 'university', semester: 10, credits: 2 },
    { kind: 'elective', semester: 11, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
