import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Industrial Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, INDUSTRIAL-ENGINEERING-AND-ENGINEERING-MANAGEMENT.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * The first summer says 8 credits but lists 5. With 5 the degree adds up to 150, so 8 is a typo.
 * INME 211 asks for PHYS 282, which this plan does not have. The other programs take PHYS 280 for it, used here.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - ENGL 300: the plan's table asks for nothing, its own page for ENGL 211. The first is used
 * - INME 422: the plan's table asks for INME 325 and INME 221, its own page for INME 325. The first is used
 * - INME 431: the plan's table asks for COMP 208, its own page for COMP 208 and INME 326. The first is used
 * - INME 501: the plan's table asks for ENGR 500, its own page for INME 221. The first is used
 * - COMP 428: the plan's table asks for COMP 208, its own page for COMP 226. The first is used
 */
export const industrialEngineering = (): Major =>
  compose({
  id: 'industrial-engineering',
  name: 'Industrial Engineering',
  faculty: 'engineering',
  credits: 150,
  semesters: 11,
  summers: [3, 6, 9],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Technical electives' },
  courses: [
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3, semester: 1 },
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 1 },
    { code: 'CHEM 241', title: 'Principle of Chemistry', credits: 3, semester: 1 },
    { code: 'CHEM 241L', title: 'Principle of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 1 },

    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 2 },
    { code: 'INME 206', title: 'Production Engineering', credits: 3, semester: 2 },
    { code: 'PHYS 281', title: 'Electricity & Magnetism', credits: 3, semester: 2 },
    { code: 'INME 204', title: 'Introduction to Industrial Engineering', credits: 2, semester: 2 },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 2 },
    { code: 'CVLE 210', title: 'Statics', credits: 3, semester: 2 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 001', title: 'English Language', credits: 2, semester: 3 },

    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 4, pre: ['MATH 282'] },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 4, pre: ['MATH 281', 'MATH 282'] },
    { code: 'INME 211', title: 'Engineering Materials and Technology', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'INME 321', title: 'Management Information Systems', credits: 3, semester: 4, pre: ['INME 204'] },
    { code: 'INME 321L', title: 'Management Information Systems Laboratory', credits: 1, semester: 4, co: ['INME 321'] },
    { code: 'INME 322', title: 'Organization Design', credits: 3, semester: 4, pre: ['INME 204'] },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 4, pre: ['ENGL 001'] },

    { code: 'INME 312', title: 'Computer Aided Design and Manufacturing', credits: 3, semester: 5, pre: ['MCHE 201'] },
    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 5, pre: ['MATH 283'] },
    { code: 'INME 222', title: 'Operations Research', credits: 3, semester: 5, pre: ['MATH 281'] },
    { code: 'INME 212', title: 'Metal Shaping', credits: 3, semester: 5, pre: ['INME 211', 'INME 206'] },
    { code: 'INME 214', title: 'Manufacturing Processes', credits: 3, semester: 5, pre: ['INME 211'] },
    { code: 'CHEM 405', title: 'Solid State Chemistry', credits: 2, semester: 5, pre: ['CHEM 241'] },

    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 6 },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 6 },

    { code: 'INME 325', title: 'Stochastic Operations Research', credits: 3, semester: 7, pre: ['MATH 381'] },
    { code: 'INME 335', title: 'Quantitative Methods for Decision Making', credits: 2, semester: 7, pre: ['MATH 381', 'INME 222'] },
    { code: 'INME 324', title: 'Production and Operation Management', credits: 3, semester: 7, pre: ['INME 222'] },
    { code: 'INME 341', title: 'Engineering Safety', credits: 2, semester: 7, pre: ['INME 212', 'INME 214'] },
    { code: 'INME 333', title: 'Facility Planning and Design', credits: 3, semester: 7, pre: ['INME 204'] },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },

    { code: 'INME 422', title: 'Engineering Logistics and Supply Chain', credits: 3, semester: 8, pre: ['INME 325', 'INME 221'] },
    { code: 'INME 434', title: 'Statistical Quality and Process Control', credits: 3, semester: 8, pre: ['MATH 381'] },
    { code: 'INME 332', title: 'Industrial Measurements and Inspection', credits: 3, semester: 8, pre: ['MATH 284'] },
    { code: 'INME 423', title: 'Project Planning and Management', credits: 3, semester: 8, pre: ['INME 324'] },
    { code: 'INME 442', title: 'Ergonomics', credits: 2, semester: 8, pre: ['CVLE 210'] },
    { code: 'CHME 342', title: 'Green Chemistry', credits: 3, semester: 8, pre: ['CHEM 241'] },

    { code: 'INME 499', title: 'Internship', credits: 1, semester: 9 },

    { code: 'INME 535', title: 'Advanced Engineering Statistics', credits: 3, semester: 10, pre: ['INME 335'] },
    { code: 'INME 433', title: 'Maintenance Planning and Technology', credits: 3, semester: 10, pre: ['INME 332'] },
    { code: 'INME 531', title: 'Production Systems and Automations', credits: 3, semester: 10, pre: ['INME 333'] },
    { code: 'INME 431', title: 'System Modeling and Simulation', credits: 3, semester: 10, pre: ['COMP 208'] },
    { code: 'INME 431L', title: 'System Modeling and Simulation Laboratory', credits: 1, semester: 10, co: ['INME 431'] },
    { code: 'INME 501', title: 'FYP 1', credits: 1, semester: 10, pre: ['ENGR 500'] },

    { code: 'INME 522', title: 'Management of Global Operations', credits: 3, semester: 11, pre: ['INME 422'] },
    { code: 'INME 521', title: 'Total Quality Management and Six Sigma', credits: 3, semester: 11, pre: ['INME 434'] },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 11, asks: '90 credits passed' },
    { code: 'INME 502', title: 'FYP 2', credits: 3, semester: 11, pre: ['INME 501'] },

    { code: 'INME 331', title: 'Engineering Design', credits: 3, pre: ['INME 212', 'INME 214'] },
    { code: 'INME 414', title: 'Industrial Scheduling', credits: 3, pre: ['INME 333'] },
    { code: 'INME 416', title: 'Industrial Packaging', credits: 3, pre: ['INME 214'] },
    { code: 'INME 418', title: 'Plastic Engineering', credits: 3, pre: ['INME 214'] },
    { code: 'INME 421', title: 'Reliability', credits: 3, pre: ['MATH 381'] },
    { code: 'COMP 428', title: 'Artificial Intelligence and Robotics for Engineers', credits: 3, pre: ['COMP 208'] },
    { code: 'INME 432', title: 'Failure Analysis', credits: 3, pre: ['INME 211'] },
    { code: 'INME 516', title: 'Advanced Manufacturing Processes', credits: 3, pre: ['INME 214'] },
    { code: 'INME 518', title: 'Strategic Manufacturing Planning', credits: 3, pre: ['INME 214', 'INME 333'] },
    { code: 'INME 539', title: 'Reverse Engineering and Prototyping', credits: 3, pre: ['INME 312'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 1 },
    { kind: 'university', semester: 6, credits: 2 },
    { kind: 'elective', semester: 7, credits: 3 },
    { kind: 'elective', semester: 10, credits: 3 },
    { kind: 'elective', semester: 11, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
