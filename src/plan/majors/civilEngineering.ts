import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Civil Engineering, 150 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: BAU's Fall 2025-2026 study plan chart (newer than the program page, which still has the older plan)
 * - technical electives: bau.edu.lb/Program/Engineering/Bachelor/Civil-Engineering
 * - prerequisites: catalogue 2020-2021, and the other engineering programs for courses they share
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * CVLE 341 asks for PHYS 282 in the catalogue. The new plan has PHYS 280 in its place, used here.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - CVLE 341: the 2020-2021 catalogue asks for PHYS 280, its own page for PHYS 282. The first is used
 * - CVLE 501: the 2020-2021 catalogue asks for ENGR 500, its own page for ENGL 300 and CVLE 500 and INME 221. The first is used
 * - CVLE 427: the 2020-2021 catalogue asks for CVLE 324, its own page for nothing. The first is used
 * - CVLE 502: the 2020-2021 catalogue asks for CVLE 501, its own page for ENGL 300 and CVLE 500. The first is used
 * - CVLE 518: the 2020-2021 catalogue asks for CVLE 222, its own page for CVLE 321. The first is used
 * - CVLE 520: the 2020-2021 catalogue asks for CVLE 371, its own page for CVLE 372. The first is used
 * - CVLE 522: the 2020-2021 catalogue asks for CVLE 324, its own page for CVLE 422. The first is used
 * - CVLE 525: the 2020-2021 catalogue asks for CVLE 323, its own page for CVLE 421. The first is used
 * - CVLE 529 asks for CVLE 482, not in the plan
 * - CVLE 530: the 2020-2021 catalogue asks for CVLE 463, its own page for CVLE 263. The first is used
 * - CVLE 531: the 2020-2021 catalogue asks for CVLE 333, its own page for CVLE 432. The first is used
 */
export const civilEngineering = (): Major =>
  compose({
  id: 'civil-engineering',
  name: 'Civil Engineering',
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
    { code: 'PHYS 280', title: 'Classical Physics', credits: 3, semester: 1, unsure: true },
    { code: 'COMP 208', title: 'Programming I', credits: 3, semester: 1, unsure: true },
    { code: 'MCHE 201', title: 'Engineering Drawing and Graphics', credits: 3, semester: 1, unsure: true },
    { code: 'ENGR 002', title: 'Introduction to Engineering', credits: 2, semester: 1, unsure: true },
    { code: 'CVLE 210', title: 'Statics', credits: 3, semester: 1, unsure: true },

    { code: 'CVLE 260', title: 'Engineering Surveying I', credits: 2, semester: 2, pre: ['MATH 281'] },
    { code: 'CVLE 208', title: 'Environmental Biology', credits: 2, semester: 2, unsure: true },
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 2, unsure: true },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 2, co: ['CHEM 241'] },
    { code: 'MATH 282', title: 'Calculus', credits: 3, semester: 2, unsure: true },
    { code: 'CVLE 211', title: 'Mechanics of Materials', credits: 3, semester: 2, pre: ['CVLE 210'] },
    { code: 'PHYS 281', title: 'Electricity and Magnetism', credits: 3, semester: 2 },

    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 3 },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 3 },

    { code: 'CVLE 261', title: 'Engineering Surveying II', credits: 2, semester: 4, pre: ['CVLE 260'] },
    { code: 'CVLE 341', title: 'Hydraulics I', credits: 3, semester: 4, pre: ['PHYS 280'] },
    { code: 'MATH 283', title: 'Differential Equations', credits: 3, semester: 4, pre: ['MATH 281', 'MATH 282'] },
    { code: 'ENGL 211', title: 'Advanced Writing', credits: 2, semester: 4, pre: ['ENGL 001'] },
    { code: 'MATH 381', title: 'Probability and Statistics', credits: 3, semester: 4, pre: ['MATH 282'] },
    { code: 'CVLE 213', title: 'Structures I', credits: 3, semester: 4, pre: ['CVLE 211'] },
    { code: 'CVLE 231', title: 'Engineering Geology', credits: 2, semester: 4, unsure: true },

    { code: 'MATH 284', title: 'Numerical Analysis', credits: 3, semester: 5, pre: ['MATH 283'] },
    { code: 'CVLE 342', title: 'Hydraulics II', credits: 3, semester: 5, pre: ['CVLE 341'] },
    { code: 'CHME 342', title: 'Green Chemistry', credits: 3, semester: 5, pre: ['CHEM 241'] },
    { code: 'CVLE 270', title: 'Civil Engineering Drawings and Detailing', credits: 2, semester: 5, pre: ['MCHE 201'] },
    { code: 'CVLE 222', title: 'Construction Materials I', credits: 3, semester: 5, pre: ['CVLE 211', 'CHEM 241'] },
    { code: 'CVLE 214', title: 'Structures II', credits: 3, semester: 5, pre: ['CVLE 213'] },

    { code: 'INME 221', title: 'Engineering Economy', credits: 3, semester: 6, unsure: true },
    { code: 'ENGL 300', title: 'Speech Communications', credits: 2, semester: 6, pre: ['ENGL 211'] },

    { code: 'CVLE 425', title: 'Steel I', credits: 3, semester: 7, pre: ['CVLE 213'] },
    { code: 'CVLE 441', title: 'Hydrology', credits: 2, semester: 7, pre: ['CVLE 342'] },
    { code: 'CVLE 463', title: 'Transportation and Traffic Engineering', credits: 3, semester: 7, pre: ['MATH 281'] },
    { code: 'CVLE 333', title: 'Soil Mechanics', credits: 3, semester: 7, pre: ['CVLE 211', 'CVLE 231'] },
    { code: 'CVLE 325', title: 'Construction Materials II', credits: 3, semester: 7, pre: ['CVLE 222'] },
    { code: 'CVLE 323', title: 'RC Structures I', credits: 3, semester: 7, pre: ['CVLE 213', 'MATH 381'] },

    { code: 'CVLE 426', title: 'Steel II', credits: 3, semester: 8, pre: ['CVLE 425'] },
    { code: 'CVLE 354', title: 'Environmental Engineering', credits: 2, semester: 8, pre: ['CVLE 208'] },
    { code: 'CVLE 464', title: 'Highway Engineering', credits: 3, semester: 8, pre: ['CVLE 463', 'CVLE 333'] },
    { code: 'CVLE 466', title: 'Construction Project Management', credits: 3, semester: 8, pre: ['CVLE 323'] },
    { code: 'CVLE 371', title: 'Structural Modeling', credits: 2, semester: 8, pre: ['CVLE 213', 'COMP 208'] },
    { code: 'CVLE 324', title: 'RC Structures II', credits: 3, semester: 8, pre: ['CVLE 323'] },
    { code: 'ENGR 500', title: 'Research Methodology', credits: 2, semester: 8, pre: ['ENGL 300'] },

    { code: 'CVLE 499', title: 'Internship', credits: 1, semester: 9, unsure: true },

    { code: 'CVLE 453', title: 'Sanitary Engineering', credits: 3, semester: 10, pre: ['CVLE 354'] },
    { code: 'CVLE 467', title: 'Construction Planning and Scheduling', credits: 3, semester: 10, pre: ['CVLE 466'] },
    { code: 'CVLE 501', title: 'Final Year Project I', credits: 1, semester: 10, pre: ['ENGR 500'] },
    { code: 'CVLE 427', title: 'Building Information and Modeling', credits: 3, semester: 10, pre: ['CVLE 324'] },

    { code: 'CVLE 432', title: 'Foundation Engineering', credits: 3, semester: 11, pre: ['CVLE 323', 'CVLE 333'] },
    { code: 'CVLE 502', title: 'Final Year Project II', credits: 3, semester: 11, pre: ['CVLE 501'] },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 11 },
    { code: 'ENGR 001', title: 'Engineering Ethics', credits: 1, semester: 11, asks: '90 credits passed' },

    { code: 'CVLE 510', title: 'Non-Destructive Concrete Testing', credits: 3, pre: ['CVLE 222'] },
    { code: 'CVLE 511', title: 'Photogrammetry and Geodesy', credits: 3, pre: ['CVLE 261'] },
    { code: 'CVLE 512', title: 'Advanced Surveying', credits: 3, pre: ['CVLE 261'] },
    { code: 'CVLE 513', title: 'Computer Application for Surveying', credits: 3, pre: ['CVLE 261'] },
    { code: 'CVLE 514', title: 'Advanced Structural Analysis', credits: 3, pre: ['CVLE 214'] },
    { code: 'CVLE 516', title: 'Inelastic Analysis of Structure', credits: 3, pre: ['CVLE 214'] },
    { code: 'CVLE 517', title: 'Earthquake Engineering', credits: 3, pre: ['CVLE 213'] },
    { code: 'CVLE 518', title: 'Materials Technology', credits: 3, pre: ['CVLE 222'] },
    { code: 'CVLE 520', title: 'Structural Modeling of Buildings', credits: 3, pre: ['CVLE 371'] },
    { code: 'CVLE 521', title: 'Steel Bridges', credits: 3, pre: ['CVLE 426'] },
    { code: 'CVLE 522', title: 'Reinforced Concrete Bridges', credits: 3, pre: ['CVLE 324'] },
    { code: 'CVLE 523', title: 'Advanced Reinforced Concrete', credits: 3, pre: ['CVLE 324'] },
    { code: 'CVLE 524', title: 'Tall Building Structure', credits: 3, pre: ['CVLE 324'] },
    { code: 'CVLE 525', title: 'Pre-Stressed Concrete Structure', credits: 3, pre: ['CVLE 323'] },
    { code: 'CVLE 526', title: 'Design with Geosynthetics', credits: 3, pre: ['CVLE 432'] },
    { code: 'CVLE 527', title: 'Retaining Structures', credits: 3, pre: ['CVLE 432'] },
    { code: 'CVLE 528', title: 'Soil and Site Improvement', credits: 3, pre: ['CVLE 333'] },
    { code: 'CVLE 529', title: 'Feasibility Study and Marketing', credits: 3, asks: 'CVLE 482' },
    { code: 'CVLE 530', title: 'Railway Engineering', credits: 3, pre: ['CVLE 463'] },
    { code: 'CVLE 531', title: 'Harbor Engineering', credits: 3, pre: ['CVLE 333'] },
    { code: 'CVLE 534', title: 'Advanced Highway Engineering', credits: 3, pre: ['CVLE 464'] },
    { code: 'CVLE 535', title: 'Airports Engineering', credits: 3, pre: ['CVLE 464'] },
    { code: 'CVLE 537', title: 'Irrigation and Drainage Engineering', credits: 3, pre: ['CVLE 441'] },
    { code: 'CVLE 538', title: 'Hydraulic Structures', credits: 3, pre: ['CVLE 342'] },
    { code: 'CVLE 539', title: 'Hydraulic and Hydrologic Modeling', credits: 3, pre: ['CVLE 441'] },
    { code: 'CVLE 542', title: 'Water and Waste Water Treatment', credits: 3, pre: ['CVLE 342', 'CVLE 453'] },
    { code: 'CVLE 543', title: 'Water and Waste Water Networks', credits: 3, pre: ['CVLE 342'] },
    { code: 'CVLE 546', title: 'Environmental Process Engineering', credits: 3, pre: ['CVLE 354'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 3 },
    { kind: 'elective', semester: 10, credits: 6 },
    { kind: 'elective', semester: 11, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 3 },
  ],
});
