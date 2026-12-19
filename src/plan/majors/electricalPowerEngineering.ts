import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Electrical Power and Machines Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, Electrical-Power-and-Machines-Engineering-Program.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - COME 221: the plan's table asks for POWE 212 and ENGR 002, its own page for POWE 212. The first is used
 * - POWE 324: the plan's table asks for POWE 271 and POWE 212, its own page for POWE 271. The first is used
 * - POWE 543: the plan's table asks for POWE 436 and POWE 344, its own page for COMP 208 and POWE 344. The first is used
 * - POWE 444 asks for POWE 445, not in the plan
 * - POWE 528: the plan's table asks for POWE 436 and POWE 423, its own page for POWE 436. The first is used
 * - POWE 524 asks for POWE 445, not in the plan
 */
export const electricalPowerEngineering = (): Major =>
  compose({
  id: 'electrical-power-engineering',
  name: 'Electrical Power and Machines Engineering',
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
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1 },
    { code: 'CHEM 241L', title: 'Principles of Chemistry LAB', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'ENGR 002', title: 'Introduction to Engineering', credits: 2, semester: 1 },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'POWE 212', title: 'Electric Circuits I', credits: 3, semester: 2 },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 2, pre: ['MATH 281', 'MATH 282'] },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 2 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 2 },
    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 2, pre: ['MATH 282'] },
    { code: 'CHEM 405', title: 'Fundamentals of Solid-State Chemistry', credits: 2, semester: 2 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },

    { code: 'COME 214', title: 'Electric Circuits II', credits: 3, semester: 4, pre: ['POWE 212'] },
    { code: 'COME 212L', title: 'Electric Circuits Laboratory', credits: 1, semester: 4, co: ['COME 214'] },
    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 4, pre: ['MATH 283'] },
    { code: 'POWE 271', title: 'Electromagnetic Fundamentals', credits: 3, semester: 4, pre: ['PHYS 281'] },
    { code: 'COME 221', title: 'Electronic Circuits I', credits: 3, semester: 4, pre: ['POWE 212', 'ENGR 002'] },
    { code: 'COMP 225', title: 'Digital Systems I', credits: 3, semester: 4 },

    { code: 'POWE 342', title: 'Control Systems I', credits: 3, semester: 5, pre: ['MATH 283', 'COME 214'] },
    { code: 'POWE 342L', title: 'Control Systems Laboratory', credits: 1, semester: 5, co: ['POWE 342'] },
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 5 },
    { code: 'MATH 380', title: 'Discrete Mathematics', credits: 3, semester: 5, pre: ['MATH 282'] },
    { code: 'POWE 324', title: 'Electrical Power Systems', credits: 3, semester: 5, pre: ['POWE 271', 'POWE 212'] },
    { code: 'POWE 324L', title: 'Electrical Power Systems Laboratory', credits: 1, semester: 5, co: ['POWE 324'] },
    { code: 'POWE 344', title: 'Instrumentation and Measurement', credits: 3, semester: 5, pre: ['MATH 381', 'COME 221'] },

    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 6, asks: '90 credits passed' },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 6 },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },
    { code: 'ENGL 300', title: 'Speech Communication', credits: 2, semester: 6, pre: ['ENGL 211'] },

    { code: 'POWE 435', title: 'Electric Machinery I', credits: 3, semester: 7, pre: ['POWE 271'] },
    { code: 'POWE 435L', title: 'Electric Machinery I Laboratory', credits: 1, semester: 7, co: ['POWE 435'] },
    { code: 'POWE 423', title: 'Electrical Power System Analysis', credits: 3, semester: 7, pre: ['MATH 284', 'POWE 324'] },
    { code: 'POWE 433', title: 'Power Electronic Circuits I', credits: 3, semester: 7, pre: ['COME 221'] },
    { code: 'POWE 433L', title: 'Power Electronic Circuits Laboratory', credits: 1, semester: 7, co: ['POWE 433'] },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 7 },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },

    { code: 'POWE 436', title: 'Electric Machinery II', credits: 3, semester: 8, pre: ['POWE 435'] },
    { code: 'POWE 436L', title: 'Electric Machinery II Laboratory', credits: 1, semester: 8, co: ['POWE 436'] },
    { code: 'POWE 420', title: 'Electrical Power System Protection', credits: 3, semester: 8, pre: ['POWE 423'] },
    { code: 'POWE 420L', title: 'Electrical Power System Protection Laboratory', credits: 1, semester: 8, co: ['POWE 420'] },
    { code: 'POWE 434', title: 'Power Electronic Circuits II', credits: 3, semester: 8, pre: ['POWE 433'] },
    { code: 'POWE 438', title: 'Electrical Installation Design', credits: 3, semester: 8, pre: ['POWE 324'] },
    { code: 'COMP 345', title: 'Intro. to Microprocessor', credits: 3, semester: 8, pre: ['COMP 225', 'COMP 208'] },
    { code: 'COMP 345L', title: 'Intro. to Microprocessor Laboratory', credits: 1, semester: 8, co: ['COMP 345'] },

    { code: 'POWE 499', title: 'Internship', credits: 1, semester: 9 },

    { code: 'POWE 525', title: 'Introduction to Renewable Energy', credits: 3, semester: 10, pre: ['POWE 434'] },
    { code: 'POWE 480', title: 'Introduction to AI in Power Systems', credits: 3, semester: 10, pre: ['MATH 380', 'POWE 420'] },
    { code: 'POWE 543', title: 'Industrial Automation', credits: 3, semester: 10, pre: ['POWE 436', 'POWE 344'] },
    { code: 'POWE 543L', title: 'Industrial Automation Laboratory', credits: 1, semester: 10, co: ['POWE 543'] },
    { code: 'POWE 531', title: 'Electric Drives', credits: 3, semester: 10, pre: ['POWE 434', 'POWE 436'] },
    { code: 'POWE 531L', title: 'Electric Drives Laboratory', credits: 1, semester: 10, co: ['POWE 531'] },
    { code: 'POWE 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },

    { code: 'POWE 427', title: 'Electric Vehicle and its Control', credits: 3, semester: 11, pre: ['POWE 342', 'POWE 436'] },
    { code: 'POWE 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['POWE 501'] },
    { code: 'POWE 525L', title: 'Introduction to Renewable Energy Laboratory', credits: 1, semester: 11, pre: ['POWE 525'] },

    { code: 'INME 482', title: 'Engineering Project Management', credits: 3, pre: ['ENGL 300'] },
    { code: 'POWE 444', title: 'Digital Control', credits: 3, asks: 'POWE 445' },
    { code: 'POWE 528', title: 'Electrical Power Generation', credits: 3, pre: ['POWE 436', 'POWE 423'] },
    { code: 'POWE 522', title: 'High Voltage Engineering', credits: 3, pre: ['POWE 420'] },
    { code: 'POWE 523', title: 'Power System Planning', credits: 3, pre: ['POWE 423'] },
    { code: 'POWE 524', title: 'Power System Control and Operation', credits: 3, pre: ['POWE 423'], asks: 'POWE 445' },
    { code: 'POWE 527', title: 'Advanced Photovoltaic Systems', credits: 3, pre: ['POWE 525'] },
    { code: 'POWE 529', title: 'Wind Energy Systems', credits: 3, pre: ['POWE 434', 'POWE 436'] },
    { code: 'POWE 530', title: 'Electric Vehicle and its Control', credits: 3, pre: ['POWE 433', 'POWE 436'] },
    { code: 'POWE 533', title: 'Specialized Modes of Machine Operation', credits: 3, pre: ['POWE 436'] },
    { code: 'POWE 536', title: 'Solid-State Drives', credits: 3, pre: ['POWE 434'] },
    { code: 'COMP 215', title: 'Programming for Engineers', credits: 3, pre: ['COMP 208'] },
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3 },
    { code: 'POWE 551', title: 'EV Charging Stations and Grid Interaction', credits: 3, pre: ['POWE 434'] },
    { code: 'POWE 535', title: 'Introduction to Micro-Grids and Smart Grids', credits: 3, pre: ['POWE 420'] },
    { code: 'COMP 425', title: 'Artificial Intelligence and Robotics for Engineers', credits: 3, pre: ['COMP 208'] },
    { code: 'POWE 552', title: 'Electric, Hybrid, and Fuel Cell Electric Vehicles', credits: 3, pre: ['POWE 434', 'POWE 436'] },
    { code: 'POWE 553', title: 'Energy Storage and Fuel Cells in Transportation', credits: 3, pre: ['POWE 342', 'POWE 344'] },
    { code: 'POWE 554', title: 'EV and Electric Aircraft Dynamics and Aerodynamics', credits: 3, pre: ['POWE 342', 'POWE 525'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 4, credits: 1 },
    { kind: 'elective', semester: 10, credits: 3 },
    { kind: 'elective', semester: 11, credits: 9 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
