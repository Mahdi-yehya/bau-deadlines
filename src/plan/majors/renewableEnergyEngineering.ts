import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Renewable Energy Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, RENEWABLE-ENERGY-ENGINEERING-RNEE-PROGRAM.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - MCHE 321: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - MCHE 331: the plan's table asks for PHYS 280 or PHYS 282, its own page for PHYS 282. The first is used
 * - ENGL 300: the plan's table asks for ENGL 001, its own page for ENGL 211. The first is used
 * - MCHE 315: the plan's table asks for MATH 381 and MCHE 214 or POWE 282, its own page for MATH 381 and MCHE 214. The first is used
 * - MCHE 418: the plan's table asks for MATH 283, its own page for MATH 283 and MCHE 317. The first is used
 */
export const renewableEnergyEngineering = (): Major =>
  compose({
  id: 'renewable-energy-engineering',
  name: 'Renewable Energy Engineering',
  faculty: 'engineering',
  credits: 150,
  semesters: 11,
  summers: [3, 6, 9],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Technical electives' },
  courses: [
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1 },
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3, semester: 1 },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 1 },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 2 },
    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 2 },
    { code: 'CVLE 210', title: 'Statics', credits: 3, semester: 2 },
    { code: 'PHYS 281', title: 'Electricity and Magnetism', credits: 3, semester: 2 },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 2 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },

    { code: 'MCHE 321', title: 'Thermodynamics I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'MCHE 331', title: 'Fluid Mechanics I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'MCHE 341', title: 'Mechanics of Materials for RNEE', credits: 3, semester: 4, pre: ['CVLE 210'] },
    { code: 'RNEE 201', title: 'Fundamentals of Renewable Energy', credits: 2, semester: 4 },
    { code: 'POWE 211', title: 'Electric Circuits (for Mechanical Engineering students)', credits: 3, semester: 4, pre: ['PHYS 281'] },
    { code: 'MATH 380', title: 'Discrete Mathematics', credits: 3, semester: 4, pre: ['MATH 282'] },

    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 5, pre: ['MATH 281', 'MATH 282'] },
    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 5, pre: ['MATH 282'] },
    { code: 'MCHE 342', title: 'Mechanical Design for RNEE', credits: 3, semester: 5, pre: ['MCHE 201', 'MCHE 341'] },
    { code: 'RNEE 322', title: 'Green Buildings and LEED', credits: 3, semester: 5, pre: ['RNEE 201'] },
    { code: 'POWE 282', title: 'Power Electronics', credits: 2, semester: 5, pre: ['POWE 211'] },
    { code: 'POWE 282L', title: 'Power Electronics and Solid State Drives Laboratory', credits: 1, semester: 5, co: ['POWE 282'] },
    { code: 'CHEM 247', title: 'Electrochemistry', credits: 2, semester: 5, pre: ['CHEM 241'] },
    { code: 'CHEM 247L', title: 'Electrochemistry Laboratory', credits: 1, semester: 5, co: ['CHEM 247'] },

    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 6, pre: ['MATH 283'] },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 6, pre: ['ENGL 001'] },

    { code: 'MCHE 421', title: 'Heat Transfer', credits: 3, semester: 7, pre: ['MATH 284', 'MCHE 321'] },
    { code: 'MCHE 315', title: 'Instrumentation and Measurement', credits: 2, semester: 7, pre: ['MATH 381', 'POWE 282'] },
    { code: 'MCHE 315L', title: 'Instrumentation and Measurement Laboratory', credits: 1, semester: 7, co: ['MCHE 315'] },
    { code: 'RNEE 431', title: 'Wind Energy', credits: 3, semester: 7, pre: ['MCHE 331'] },
    { code: 'POWE 381', title: 'Electromechanical Conversion Systems', credits: 3, semester: 7, pre: ['POWE 211'] },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 7, asks: '90 credits passed' },

    { code: 'MCHE 422', title: 'Refrigeration and Air Conditioning', credits: 3, semester: 8, pre: ['MCHE 421'] },
    { code: 'MCHE 418', title: 'Dynamic Systems', credits: 3, semester: 8, pre: ['MATH 283'] },
    { code: 'MCHE 533', title: 'Hydraulic Machinery and Stations', credits: 3, semester: 8, pre: ['MCHE 331'] },
    { code: 'POWE 382', title: 'Power System Operation, Protection, and Analysis', credits: 3, semester: 8, pre: ['POWE 381'] },
    { code: 'POWE 482', title: 'Photovoltaic Systems', credits: 3, semester: 8, pre: ['POWE 282'] },

    { code: 'RNEE 499', title: 'Internship', credits: 1, semester: 9 },

    { code: 'MCHE 526', title: 'Energy Management', credits: 3, semester: 10, pre: ['MCHE 321'] },
    { code: 'MCHE 515', title: 'Control Systems', credits: 2, semester: 10, pre: ['MCHE 418'] },
    { code: 'MCHE 515L', title: 'Control Systems Laboratory', credits: 1, semester: 10, co: ['MCHE 515'] },
    { code: 'RNEE 521', title: 'Building Energy Modeling', credits: 3, semester: 10, pre: ['RNEE 322', 'MCHE 422'] },
    { code: 'RNEE 525L', title: 'Renewable Energy Laboratory', credits: 2, semester: 10, co: ['RNEE 521'] },
    { code: 'POWE 385', title: 'Modern Drives', credits: 2, semester: 10, pre: ['POWE 381'] },
    { code: 'RNEE 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },

    { code: 'RNEE 526', title: 'Solar Thermal Energy Systems', credits: 3, semester: 11, pre: ['MCHE 421'] },
    { code: 'POWE 481', title: 'Grid Integration', credits: 3, semester: 11, pre: ['POWE 382'] },
    { code: 'RNEE 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['RNEE 501'] },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 11 },

    { code: 'RNEE 540', title: 'Biofuel and Biomass', credits: 3, pre: ['MCHE 321'] },
    { code: 'RNEE 541', title: 'Fuel Cells', credits: 3, pre: ['CHEM 247'] },
    { code: 'RNEE 543', title: 'Wave and Tidal Energy', credits: 3, pre: ['MCHE 331'] },
    { code: 'RNEE 544', title: 'Renewable Energy Transportation Systems', credits: 3, pre: ['MCHE 321'] },
    { code: 'RNEE 545', title: 'Hybrid and Electric Transportation', credits: 3, pre: ['POWE 282'] },
    { code: 'RNEE 546', title: 'Building Energy Auditing', credits: 3, pre: ['MCHE 421'] },
    { code: 'RNEE 548', title: 'Ceramic Materials for Renewable Energy', credits: 3, pre: ['PHYS 280'] },
    { code: 'MCHE 322', title: 'Thermodynamics II', credits: 3, pre: ['MCHE 321'] },
    { code: 'MCHE 332', title: 'Fluid Mechanics II', credits: 3, pre: ['MCHE 331'] },
    { code: 'MCHE 514', title: 'Programmable Logic Controllers', credits: 3, pre: ['MCHE 315'] },
    { code: 'MCHE 523', title: 'Thermal Equipment Design', credits: 3, pre: ['MCHE 421'] },
    { code: 'MCHE 529', title: 'Thermal Power Stations', credits: 3, pre: ['MCHE 421'] },
    { code: 'MCHE 531', title: 'Pump Technology', credits: 3, pre: ['MCHE 332'] },
    { code: 'MCHE 535', title: 'Hydraulic Circuits', credits: 3, pre: ['MCHE 331'] },
    { code: 'MCHE 540', title: 'Fluid Thermal System Design', credits: 3, pre: ['MCHE 531'] },
    { code: 'MCHE 562', title: 'Sensors and Actuators', credits: 3, pre: ['MCHE 315'] },
    { code: 'MCHE 564', title: 'Automotive Engineering', credits: 3 },
    { code: 'MCHE 565', title: 'Technology Ventures', credits: 3, pre: ['INME 221'] },
    { code: 'MCHE 566', title: 'Automotive Control', credits: 3, pre: ['MCHE 564'] },
    { code: 'MCHE 571', title: 'Refrigeration and HVAC Applications', credits: 3, pre: ['MCHE 422'] },
    { code: 'MCHE 572', title: 'Water Desalination Technologies', credits: 3, pre: ['MCHE 421'] },
    { code: 'MCHE 575', title: 'REVIT MEP for Mechanical Engineers', credits: 3, pre: ['MCHE 422'] },
    { code: 'MCHE 581', title: 'Computational Fluid Dynamics', credits: 3, pre: ['MCHE 421', 'MCHE 332'] },
    { code: 'RNEE 522', title: 'Geothermal Energy & Heat Pump Applications', credits: 3, pre: ['MCHE 321'] },
    { code: 'RNEE 547', title: 'Environmental Pollution and Emission Control', credits: 3, pre: ['MCHE 315'] },
    { code: 'MCHE 573', title: 'Operation and Management of Thermal Power Stations', credits: 3, pre: ['MCHE 529'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 4 },
    { kind: 'elective', semester: 8, credits: 3 },
    { kind: 'elective', semester: 10, credits: 3 },
    { kind: 'elective', semester: 11, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 4 },
  ],
});
