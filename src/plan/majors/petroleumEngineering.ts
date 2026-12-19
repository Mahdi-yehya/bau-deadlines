import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Petroleum Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses, semesters, prerequisites and technical electives: the program's catalogue on bau.edu.lb (Faculty of Engineering, Petroleum-Engineering-Program.pdf)
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - MCHE 329: the plan's table asks for PHYS 280, its own page for PHYS 282. The first is used
 * - MCHE 339: the plan's table asks for PHYS 280, its own page for PHYS 282. The first is used
 * - ENGL 300: the plan's table asks for ENGL 001, its own page for ENGL 211. The first is used
 * - PTRE 410: the plan's table asks for PTRE 301 and PTRE 303, its own page for PTRE 202 and PTRE 303. The first is used
 * - ENGR 001: the plan's table asks for ENGL 300, its own page for nothing. The first is used
 * - PTRE 501: the plan's table asks for ENGR 500, its own page for INME 221 and PTRE 502 and PTRE 501 and INME 221 and PTRE 502 and PTRE 501. The first is used
 * - PTRE 502: the plan's table asks for PTRE 501, its own page for PTRE 500. The first is used
 * - PTRE 506 asks for POWE 212, not in the plan
 */
export const petroleumEngineering = (): Major =>
  compose({
  id: 'petroleum-engineering',
  name: 'Petroleum Engineering',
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
    { code: 'MATH 281', title: 'Linear Algebra', credits: 3, semester: 1 },
    { code: 'CVLE 210', title: 'Statics', credits: 3, semester: 1 },
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 1 },
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3, semester: 1 },

    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 2 },
    { code: 'MCHE 213', title: 'Dynamics', credits: 3, semester: 2 },
    { code: 'PHYS 281', title: 'Electricity & Magnetism', credits: 3, semester: 2 },
    { code: 'PTRE 201', title: 'Introduction to Petroleum Engineering', credits: 3, semester: 2 },
    { code: 'CHEM 281', title: 'Principles of Chemistry I', credits: 3, semester: 2 },
    { code: 'ENGL 001', title: 'English Language', credits: 2, semester: 2 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 3, pre: ['ENGL 001'] },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },

    { code: 'MCHE 329', title: 'Thermodynamics for PE', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'CHEM 331', title: 'Organic Chemistry', credits: 3, semester: 4, pre: ['CHEM 281'] },
    { code: 'PTRE 202', title: 'Reservoir Rock Properties', credits: 3, semester: 4, pre: ['PTRE 201'] },
    { code: 'MCHE 339', title: 'Fluid Mechanics for PE', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 4, pre: ['MATH 281', 'MATH 282'] },
    { code: 'GEOL 201', title: 'Physical Geology', credits: 3, semester: 4 },

    { code: 'MATH 284', title: 'Numerical Analysis and Techniques', credits: 3, semester: 5, pre: ['MATH 283'] },
    { code: 'PTRE 206', title: 'Petroleum Drilling Systems', credits: 3, semester: 5, pre: ['PTRE 201'] },
    { code: 'PTRE 301', title: 'Reservoir Fluids', credits: 3, semester: 5, pre: ['PTRE 202'] },
    { code: 'GEOL 206', title: 'Principles of Petroleum Geology', credits: 3, semester: 5, pre: ['GEOL 201', 'MCHE 201'] },
    { code: 'MCHE 319', title: 'Mechanics of Materials for PE', credits: 3, semester: 5, pre: ['CVLE 210'] },
    { code: 'GEOL 205', title: 'Geophysical Techniques', credits: 3, semester: 5, pre: ['PHYS 281'] },

    { code: 'ENGL 300', title: 'Speech Communication', credits: 2, semester: 6, pre: ['ENGL 001'] },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 6 },

    { code: 'PTRE 405', title: 'Well Testing', credits: 3, semester: 7, pre: ['PTRE 301'] },
    { code: 'CHEM 282', title: 'Principles of Chemistry II', credits: 3, semester: 7, pre: ['CHEM 281'] },
    { code: 'CHEM 282L', title: 'Principles of Chemistry II Laboratory', credits: 1, semester: 7, co: ['CHEM 282'] },
    { code: 'PTRE 303', title: 'Well Logging', credits: 3, semester: 7, pre: ['GEOL 206'] },
    { code: 'PTRE 409', title: 'Reservoir Simulation', credits: 3, semester: 7, pre: ['PTRE 301', 'MATH 284'] },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 7, pre: ['ENGL 211'] },

    { code: 'PTRE 308', title: 'Petroleum Production Technology', credits: 3, semester: 8, pre: ['PTRE 206'] },
    { code: 'PTRE 410', title: 'Reservoir Characterization', credits: 3, semester: 8, pre: ['PTRE 301', 'PTRE 303'] },
    { code: 'PTRE 412', title: 'Drilling Technology', credits: 3, semester: 8, pre: ['PTRE 206'] },
    { code: 'MATH 381', title: 'Probability & Statistics', credits: 3, semester: 8, pre: ['MATH 282'] },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 8, pre: ['ENGL 300'], asks: '90 credits passed' },
    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 8 },

    { code: 'PTRE 499', title: 'Internship (Approved Experience / Independent Study)', credits: 1, semester: 9 },

    { code: 'PTRE 501', title: 'Final Year Project 1', credits: 1, semester: 10, pre: ['ENGR 500'] },
    { code: 'GEOL 401', title: 'Geology of Lebanon and Levantine Region', credits: 3, semester: 10, pre: ['GEOL 206'] },
    { code: 'PTRE 306', title: 'Petroleum Geomechanics', credits: 3, semester: 10, pre: ['MCHE 319'] },
    { code: 'PTRE 513', title: 'Reservoir Engineering', credits: 3, semester: 10, pre: ['PTRE 301'] },

    { code: 'PTRE 502', title: 'Final Year Project 2', credits: 3, semester: 11, pre: ['PTRE 501'] },
    { code: 'PTRE 512', title: 'Environment & Safety', credits: 3, semester: 11, pre: ['PTRE 412'] },
    { code: 'PTRE 414', title: 'Gas Production Engineering', credits: 3, semester: 11, pre: ['PTRE 308'] },
    { code: 'PTRE 419', title: 'Petroleum Economy', credits: 3, semester: 11, pre: ['INME 221'] },
    { code: 'PTRE 511', title: 'Petroleum Refining Operations', credits: 3, semester: 11, pre: ['CHEM 331'] },

    { code: 'PTRE 413', title: 'Natural Gas Engineering', credits: 3, pre: ['PTRE 301'] },
    { code: 'PTRE 415', title: 'Fire Control Engineering', credits: 3, pre: ['PTRE 206'] },
    { code: 'PTRE 416', title: 'Hydraulic Fracturing in Unconventional Reservoirs', credits: 3, pre: ['PTRE 308'] },
    { code: 'PTRE 417', title: 'Hydrocarbon Phase Behavior', credits: 3, pre: ['MCHE 329'] },
    { code: 'PTRE 418', title: 'Petroleum Law', credits: 3, pre: ['BLAW 001', 'PTRE 201'] },
    { code: 'PTRE 420', title: 'Carbon Capture and Storage', credits: 3, pre: ['GEOL 205'] },
    { code: 'PTRE 422', title: 'Geothermal Subsurface Engineering', credits: 3, pre: ['MCHE 329'] },
    { code: 'PTRE 503', title: 'Crude Oil Processing', credits: 3, pre: ['CHEM 331'] },
    { code: 'PTRE 514', title: 'Hydrogen Energy', credits: 3, pre: ['PTRE 201'] },
    { code: 'PTRE 506', title: 'Process Instrumentation and Control', credits: 3, pre: ['MATH 284'], asks: 'POWE 212' },
    { code: 'GEOL 203', title: 'Sedimentary Rocks', credits: 3, pre: ['GEOL 201'] },
    { code: 'GEOL 314', title: 'Marine Geology', credits: 3, pre: ['GEOL 201'] },
    { code: 'GEOL 316', title: 'Carbonate Sedimentology', credits: 3, pre: ['GEOL 201'] },
    { code: 'GEOL 318', title: 'Petroleum Geology of Middle East', credits: 3, pre: ['GEOL 401', 'GEOL 205'] },
    { code: 'GEOL 504', title: 'Seismic (3D) Stratigraphy and Interpretation', credits: 3, pre: ['GEOL 205'] },
    { code: 'GEOL 506', title: 'Structural Geology and Tectonics', credits: 3, pre: ['PTRE 303'] },
    { code: 'GEOL 507', title: 'Seismic Exploration', credits: 3, pre: ['GEOL 205'] },
    { code: 'GEOL 509', title: 'Basin Evolution and Hydrocarbon Resources', credits: 3, pre: ['GEOL 206'] },
    { code: 'CHME 520', title: 'Environmental Technologies', credits: 3, pre: ['PTRE 201'] },
    { code: 'COMP 424', title: 'Artificial Intelligence and Robotics for Engineers', credits: 3, pre: ['COMP 208'] },
    { code: 'INME 482', title: 'Engineering Project Management', credits: 3, pre: ['ENGL 300'] },
    { code: 'GEOL 508', title: 'Fundamentals of Seismic Acquisition, Processing & Interpretation', credits: 3, pre: ['GEOL 507'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 6, credits: 1 },
    { kind: 'elective', semester: 7, credits: 3 },
    { kind: 'elective', semester: 10, credits: 6 },
    { kind: 'elective', semester: 11, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
