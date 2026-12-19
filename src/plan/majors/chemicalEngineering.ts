import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Chemical Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, Chemical-Engineering-Program.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - elective MCHE 226 is already in the plan
 * - MCHE 225: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - MCHE 331: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - ENGL 300: the plan's table asks for ENGL 001, its own page for ENGL 211. The first is used
 * - MCHE 421: the plan's table asks for MATH 284 and MCHE 225, its own page for MATH 284 and MCHE 321. The first is used
 * - CHME 408: the plan's table asks for CHME 302, its own page for CHME 301 and CHME 302. The first is used
 * - CHME 501: the plan's table asks for ENGR 500, its own page for INME 221 and CHME 502 and CHME 501 and INME 221 and CHME 502 and CHME 501. The first is used
 * - CHME 402: the plan's table asks for CHME 301, its own page for CHME 302. The first is used
 * - CHME 502: the plan's table asks for CHME 501, its own page for CHEM 500. The first is used
 */
export const chemicalEngineering = (): Major =>
  compose({
  id: 'chemical-engineering',
  name: 'Chemical Engineering',
  faculty: 'engineering',
  credits: 150,
  semesters: 11,
  summers: [3, 6, 9],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Technical electives' },
  courses: [
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 1 },
    { code: 'CVLE 210', title: 'Statics', credits: 3, semester: 1 },
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3, semester: 1 },
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 1 },

    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 2 },
    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 2 },
    { code: 'PHYS 281', title: 'Electricity & Magnetism', credits: 3, semester: 2 },
    { code: 'CHME 202', title: 'Introduction to Chemical Engineering', credits: 3, semester: 2 },
    { code: 'CHEM 281', title: 'Principles of Chemistry I', credits: 3, semester: 2 },
    { code: 'ENGL 001', title: 'English Language', credits: 2, semester: 2 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },

    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 4, pre: ['MATH 281', 'MATH 282'] },
    { code: 'MCHE 225', title: 'Thermodynamics for Chemical Eng. I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'MCHE 331', title: 'Fluid Mechanics I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'CHEM 282', title: 'Principles of Chemistry II', credits: 3, semester: 4, pre: ['CHEM 281'] },
    { code: 'CHEM 282L', title: 'Principles of Chemistry II Laboratory', credits: 1, semester: 4, co: ['CHEM 282'] },
    { code: 'CHEM 331', title: 'Organic Chemistry', credits: 3, semester: 4, pre: ['CHEM 281'] },

    { code: 'MCHE 226', title: 'Applied Thermodynamics for Chemical Eng', credits: 3, semester: 5, pre: ['MCHE 225'] },
    { code: 'MCHE 338', title: 'Pumps and Piping Systems', credits: 3, semester: 5, pre: ['MCHE 331', 'CHME 202'] },
    { code: 'CHME 204', title: 'Mass Transfer Operations', credits: 3, semester: 5, pre: ['CHME 202'] },
    { code: 'CHEM 248', title: 'Physical Chemistry I', credits: 3, semester: 5, pre: ['CHEM 282'] },
    { code: 'CHEM 345', title: 'In-organic Chemistry I', credits: 3, semester: 5, pre: ['CHEM 282'] },
    { code: 'MATH 284', title: 'Numerical Analysis and Techniques', credits: 3, semester: 5, pre: ['MATH 283'] },

    { code: 'ENGL 300', title: 'Speech Communication', credits: 2, semester: 6, pre: ['ENGL 001'] },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },

    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },
    { code: 'CHME 301', title: 'Separation Processes', credits: 3, semester: 7, pre: ['CHME 204'] },
    { code: 'CHME 302', title: 'Chemical Reactions Engineering', credits: 3, semester: 7, pre: ['MCHE 226'] },
    { code: 'CHME 305', title: 'Catalysis and Catalytic Processes', credits: 3, semester: 7, pre: ['CHEM 345'] },
    { code: 'MCHE 421', title: 'Heat Transfer', credits: 3, semester: 7, pre: ['MATH 284', 'MCHE 225'] },

    { code: 'MATH 381', title: 'Probability & Statistics', credits: 3, semester: 8, pre: ['MATH 282'] },
    { code: 'CHME 340', title: 'Process Simulation', credits: 3, semester: 8, pre: ['CHME 301'] },
    { code: 'CHME 403', title: 'Process Control', credits: 3, semester: 8, pre: ['CHME 301'] },
    { code: 'CHME 405', title: 'Reactor Design', credits: 3, semester: 8, pre: ['CHME 302'] },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 8 },

    { code: 'CHME 499', title: 'Internship (Approved Experience / Independent Study)', credits: 1, semester: 9 },

    { code: 'CHME 409', title: 'Transportation of Hydrocarbons', credits: 3, semester: 10, pre: ['MCHE 338'] },
    { code: 'CHME 516', title: 'Biochemistry', credits: 2, semester: 10, pre: ['CHEM 331'] },
    { code: 'CHME 413', title: 'Colloids and Interfaces', credits: 3, semester: 10, pre: ['CHEM 248'] },
    { code: 'CHME 408', title: 'Chemical Process Design', credits: 3, semester: 10, pre: ['CHME 302'] },
    { code: 'CHME 501', title: 'Final Year Project 1', credits: 1, semester: 10, pre: ['ENGR 500'] },
    { code: 'CHME 511', title: 'Polymer Engineering', credits: 3, semester: 10, pre: ['CHEM 248'] },

    { code: 'CHME 402', title: 'Unit Operations', credits: 3, semester: 11, pre: ['CHME 301'] },
    { code: 'CHME 515', title: 'Instrumental Analysis', credits: 2, semester: 11, pre: ['CHEM 282'] },
    { code: 'CHME 517', title: 'Legislations for Chemical Engineering', credits: 2, semester: 11, pre: ['BLAW 001'] },
    { code: 'CHME 502', title: 'Final Year Project 2', credits: 3, semester: 11, pre: ['CHME 501'] },
    { code: 'CHME 507', title: 'Process Optimization', credits: 3, semester: 11, pre: ['CHME 403'] },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 11, asks: '90 credits passed' },

    { code: 'CHME 304', title: 'Membrane Science', credits: 3, pre: ['CHME 301'] },
    { code: 'CHEM 355', title: 'Petro-chemistry', credits: 3 },
    { code: 'PTRE 419', title: 'Petroleum Economics and Management', credits: 3, pre: ['MATH 381'] },
    { code: 'PTRE 503', title: 'Crude Oil Processing', credits: 3, pre: ['CHEM 331'] },
    { code: 'PTRE 511', title: 'Petroleum Refining Operations', credits: 3, pre: ['CHEM 331'] },
    { code: 'PTRE 514', title: 'Hydrogen Energy', credits: 3, pre: ['CHME 202'] },
    { code: 'CHME 510', title: 'Modern Industrial Technologies', credits: 3 },
    { code: 'CHME 503', title: 'Biomass Engineering', credits: 3 },
    { code: 'CHME 512', title: 'Chemical Product Design', credits: 3, pre: ['CHME 403'] },
    { code: 'CHME 513', title: 'Water and Waste Management', credits: 3 },
    { code: 'CHME 514', title: 'Air Pollution Problems & Control', credits: 3 },
    { code: 'CHME 518', title: 'Environment and Safety', credits: 3, pre: ['CHME 202'] },
    { code: 'CHME 520', title: 'Environmental Technologies', credits: 3, pre: ['CHME 202'] },
    { code: 'INME 482', title: 'Engineering Project Management', credits: 3, pre: ['ENGL 300'] },
    { code: 'MCHE 525', title: 'Renewable Energy Technologies', credits: 3, pre: ['MCHE 225'] },
    { code: 'COMP 424', title: 'Artificial Intelligence and Robotics for Engineers', credits: 3, pre: ['COMP 208'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 6, credits: 1 },
    { kind: 'elective', semester: 7, credits: 3 },
    { kind: 'elective', semester: 8, credits: 3 },
    { kind: 'elective', semester: 10, credits: 3 },
    { kind: 'elective', semester: 11, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
