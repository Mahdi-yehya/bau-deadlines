import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Mechanical Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, MECHANICAL-ENGINEERING-PROGRAM.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - INME 211: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - MCHE 321: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - MCHE 331: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - MCHE 214: the plan's table asks for POWE 211 and MATH 380, its own page for POWE 211. The first is used
 * - ENGL 300: the plan's table asks for ENGL 001, its own page for ENGL 211. The first is used
 * - MCHE 315: the plan's table asks for MATH 381 and MCHE 214 or POWE 282, its own page for MATH 381 and MCHE 214. The first is used
 * - MCHE 418: the plan's table asks for MATH 283, its own page for MATH 283 and MCHE 317. The first is used
 */
export const mechanicalEngineering = (): Major =>
  compose({
  id: 'mechanical-engineering',
  name: 'Mechanical Engineering',
  faculty: 'engineering',
  credits: 150,
  semesters: 11,
  summers: [3, 6, 9],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Technical electives' },
  courses: [
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1 },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3, semester: 1 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 1 },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 1 },

    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 2 },
    { code: 'CVLE 210', title: 'Statics', credits: 3, semester: 2 },
    { code: 'INME 211', title: 'Engineering Materials and Technology', credits: 3, semester: 2, pre: ['PHYS 280'] },
    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 2 },
    { code: 'MCHE 216', title: 'Dynamics of Machinery I', credits: 3, semester: 2, pre: ['MCHE 213'] },
    { code: 'PHYS 281', title: 'Electricity and Magnetism', credits: 3, semester: 2 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },

    { code: 'MATH 380', title: 'Discrete Mathematics', credits: 3, semester: 4, pre: ['MATH 282'] },
    { code: 'MCHE 311', title: 'Mechanics of Materials', credits: 3, semester: 4, pre: ['CVLE 210'] },
    { code: 'MCHE 317', title: 'Dynamics of Machinery II', credits: 3, semester: 4, pre: ['MCHE 216'] },
    { code: 'MCHE 321', title: 'Thermodynamics I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'MCHE 331', title: 'Fluid Mechanics I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'POWE 211', title: 'Electric Circuits (for Mechanical Engineering students)', credits: 3, semester: 4, pre: ['PHYS 281'] },

    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 5, pre: ['MATH 281', 'MATH 282'] },
    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 5, pre: ['MATH 282'] },
    { code: 'MCHE 214', title: 'Fundamentals of Mechatronics', credits: 2, semester: 5, pre: ['POWE 211', 'MATH 380'] },
    { code: 'MCHE 214L', title: 'Fundamentals of Mechatronics Laboratory', credits: 1, semester: 5, co: ['MCHE 214'] },
    { code: 'MCHE 312', title: 'Machine Design I', credits: 3, semester: 5, pre: ['MCHE 201', 'MCHE 311'] },
    { code: 'MCHE 322', title: 'Thermodynamics II', credits: 3, semester: 5, pre: ['MCHE 321'] },
    { code: 'MCHE 332', title: 'Fluid Mechanics II', credits: 3, semester: 5, pre: ['MCHE 331'] },

    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 6, pre: ['MATH 283'] },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 6, pre: ['ENGL 001'] },

    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },
    { code: 'CHEM 405', title: 'Solid State Chemistry', credits: 2, semester: 7 },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 7 },
    { code: 'MCHE 315', title: 'Instrumentation and Measurement', credits: 2, semester: 7, pre: ['MATH 381', 'MCHE 214'] },
    { code: 'MCHE 315L', title: 'Instrumentation and Measurement Laboratory', credits: 1, semester: 7, co: ['MCHE 315'] },
    { code: 'MCHE 411', title: 'Machine Design II', credits: 3, semester: 7, pre: ['MCHE 312', 'MCHE 317'] },
    { code: 'MCHE 421', title: 'Heat Transfer', credits: 3, semester: 7, pre: ['MATH 284', 'MCHE 321'] },
    { code: 'MCHE 429L', title: 'Thermo-fluids Laboratory', credits: 2, semester: 7 },

    { code: 'MCHE 416', title: 'Mechatronics System Design', credits: 2, semester: 8, pre: ['COMP 208', 'MCHE 315'] },
    { code: 'MCHE 416L', title: 'Mechatronics System Design Laboratory', credits: 1, semester: 8, co: ['MCHE 416'] },
    { code: 'MCHE 418', title: 'Dynamic Systems', credits: 3, semester: 8, pre: ['MATH 283'] },
    { code: 'MCHE 422', title: 'Refrigeration and Air Conditioning', credits: 3, semester: 8, pre: ['MCHE 421'] },
    { code: 'POWE 335', title: 'Electric Drives (for Mechanical Engineering)', credits: 2, semester: 8, pre: ['MCHE 214'] },

    { code: 'MCHE 499', title: 'Internship', credits: 1, semester: 9 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 9 },

    { code: 'MCHE 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },
    { code: 'MCHE 515', title: 'Control Systems', credits: 2, semester: 10, pre: ['MCHE 418'] },
    { code: 'MCHE 515L', title: 'Control Systems Laboratory', credits: 1, semester: 10, co: ['MCHE 515'] },
    { code: 'MCHE 529', title: 'Thermal Power Stations', credits: 3, semester: 10, pre: ['MCHE 421'] },
    { code: 'MCHE 531', title: 'Pump Technology', credits: 3, semester: 10, pre: ['MCHE 332'] },

    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 11, asks: '90 credits passed' },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 11 },
    { code: 'MCHE 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['MCHE 501'] },
    { code: 'MCHE 540', title: 'Fluid Thermal System Design', credits: 3, semester: 11, pre: ['MCHE 531'] },
    { code: 'MCHE 402', title: 'Mechanical Vibrations', credits: 3, semester: 11, pre: ['MCHE 418'] },

    { code: 'MCHE 514', title: 'Programmable Logic Controllers', credits: 3, pre: ['MCHE 315'] },
    { code: 'MCHE 517', title: 'Design of Planar Mechanisms', credits: 3, pre: ['MCHE 317'] },
    { code: 'MCHE 518', title: 'Product Design and Development', credits: 3, pre: ['MCHE 411'] },
    { code: 'MCHE 523', title: 'Thermal Equipment Design', credits: 3, pre: ['MCHE 421'] },
    { code: 'MCHE 525', title: 'Renewable Energy Technologies', credits: 3, pre: ['MCHE 321'] },
    { code: 'MCHE 526', title: 'Energy Management', credits: 3, pre: ['MCHE 321'] },
    { code: 'MCHE 528', title: 'Aircraft Engines', credits: 3, pre: ['MCHE 322'] },
    { code: 'MCHE 534', title: 'Pipeline Engineering', credits: 3, pre: ['MCHE 331'] },
    { code: 'MCHE 533', title: 'Hydraulic Machinery and Stations', credits: 3, pre: ['MCHE 331'] },
    { code: 'MCHE 535', title: 'Hydraulic Circuits', credits: 3, pre: ['MCHE 331'] },
    { code: 'MCHE 536', title: 'Hydraulic Equipment', credits: 3, pre: ['MCHE 535'] },
    { code: 'MCHE 537', title: 'Pneumatic Circuits and Applications', credits: 3, pre: ['MCHE 331'] },
    { code: 'MCHE 539', title: 'Gas Dynamics', credits: 3, pre: ['MCHE 321', 'MCHE 331'] },
    { code: 'MCHE 560', title: 'Mobile Robotics', credits: 3, pre: ['MCHE 416'] },
    { code: 'MCHE 562', title: 'Sensors and Actuators', credits: 3, pre: ['MCHE 315'] },
    { code: 'MCHE 564', title: 'Automotive Engineering', credits: 3 },
    { code: 'MCHE 565', title: 'Technology Ventures', credits: 3, pre: ['INME 221'] },
    { code: 'MCHE 566', title: 'Automotive Control', credits: 3, pre: ['MCHE 564'] },
    { code: 'MCHE 567', title: 'Fundamentals of Robotics', credits: 3, pre: ['MCHE 317'] },
    { code: 'MCHE 571', title: 'Refrigeration and HVAC Applications', credits: 3, pre: ['MCHE 422'] },
    { code: 'MCHE 572', title: 'Water Desalination Technologies', credits: 3, pre: ['MCHE 421'] },
    { code: 'MCHE 574', title: 'Acoustical Analysis of Mechanical Systems', credits: 3, pre: ['MCHE 315', 'MCHE 422'] },
    { code: 'MCHE 575', title: 'REVIT MEP for Mechanical Engineers', credits: 3, pre: ['MCHE 422'] },
    { code: 'MCHE 581', title: 'Computational Fluid Dynamics', credits: 3, pre: ['MCHE 421', 'MCHE 332'] },
    { code: 'INME 312', title: 'Computer Aided Design and Manufacturing', credits: 3, pre: ['MCHE 201'] },
    { code: 'MCHE 513', title: 'Finite Element Analysis - Theory and Applications', credits: 3, pre: ['MCHE 312'] },
    { code: 'MCHE 573', title: 'Operation and Management of Thermal Power Stations', credits: 3, pre: ['MCHE 529'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 6, credits: 1 },
    { kind: 'elective', semester: 8, credits: 6 },
    { kind: 'elective', semester: 10, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
