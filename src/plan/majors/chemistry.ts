import type { Major } from '../types';
import { compose } from './compose.ts';
import { scienceFacultyElectives } from './scienceFacultyElectives.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Chemistry, 97 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Science/Bachelor/Chemistry
 * - prerequisites: each course's own page, else the table on the program page of its track, Chemistry-Green-and-Sustainable-Chemistry-Track
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. The mandatory ones it names fill the first of them.
 * The page asks for 10 mandatory university credits but BAU only names 8. The other 2 are ticked by hand.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - CHEM 248: the program page's own table asks for CHEM 241, its own page for CHEM 282. Its page is used
 * - CHEM 345: the program page's own table asks for CHEM 241, its own page for CHEM 282. Its page is used
 */
export const chemistry = (): Major =>
  compose({
  id: 'chemistry',
  name: 'Chemistry',
  faculty: 'science',
  credits: 97,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Departmental electives' },
  courses: [
    { code: 'CHEM 241', title: 'Principles of Chemistry', credits: 3, semester: 1, unsure: true },
    { code: 'CHEM 241L', title: 'Principles of Chemistry Laboratory', credits: 1, semester: 1, co: ['CHEM 241'] },
    { code: 'CMPS 241', title: 'Introduction to Programming', credits: 3, semester: 1, unsure: true },
    { code: 'MATH 241', title: 'Calculus and Analytical Geometry', credits: 3, semester: 1, unsure: true },
    { code: 'PHYS 243', title: 'General Physics', credits: 3, semester: 1, unsure: true },
    { code: 'PHYS 243L', title: 'General Physics Laboratory', credits: 1, semester: 1, co: ['PHYS 243'] },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },

    { code: 'CHEM 242', title: 'Analytical Chemistry', credits: 3, semester: 2, pre: ['CHEM 241'] },
    { code: 'CHEM 242L', title: 'Analytical Chemistry Laboratory', credits: 1, semester: 2, co: ['CHEM 242'] },
    { code: 'CHEM 244', title: 'Organic Chemistry I', credits: 3, semester: 2, unsure: true },
    { code: 'CHEM 248', title: 'Physical Chemistry I', credits: 3, semester: 2, pre: ['CHEM 241'] },
    { code: 'MATH 242', title: 'Probability and Statistics', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'CHEM 341', title: 'Organic Chemistry II', credits: 3, semester: 3, pre: ['CHEM 244'] },
    { code: 'CHEM 341L', title: 'Organic Chemistry Laboratory', credits: 1, semester: 3, co: ['CHEM 341'] },
    { code: 'CHEM 343', title: 'Chemical Kinetics', credits: 2, semester: 3, pre: ['CHEM 248'] },
    { code: 'CHEM 345', title: 'Inorganic Chemistry I', credits: 3, semester: 3, pre: ['CHEM 241'] },
    { code: 'CHEM 349', title: 'Physical Chemistry II', credits: 3, semester: 3, pre: ['CHEM 248'] },
    { code: 'CHEM 349L', title: 'Physical Chemistry Laboratory', credits: 1, semester: 3, co: ['CHEM 349'] },

    { code: 'CHEM 342', title: 'Instrumental Analysis', credits: 3, semester: 4, pre: ['CHEM 242'] },
    { code: 'CHEM 342L', title: 'Instrumental Analysis Laboratory', credits: 1, semester: 4, co: ['CHEM 342'] },
    { code: 'CHEM 346', title: 'Bioorganic Chemistry', credits: 3, semester: 4, pre: ['CHEM 341'] },
    { code: 'CHEM 348', title: 'Inorganic Chemistry II', credits: 3, semester: 4, pre: ['CHEM 345'] },
    { code: 'CHEM 348L', title: 'Inorganic Chemistry Laboratory', credits: 1, semester: 4, co: ['CHEM 348'] },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 4 },

    { code: 'CHEM 405', title: 'Solid State Chemistry', credits: 2, semester: 5, unsure: true },
    { code: 'CHEM 441', title: 'Electrochemistry & Applications', credits: 3, semester: 5, unsure: true },
    { code: 'CHEM 441L', title: 'Electrochemistry and Applications Laboratory', credits: 1, semester: 5, co: ['CHEM 441'] },

    { code: 'CHEM 442', title: 'Spectroscopic Identification of Chemical Compounds', credits: 3, semester: 6, pre: ['CHEM 341'] },
    { code: 'CHEM 442L', title: 'Spectroscopic Identification of Chemical Compounds Laboratory', credits: 1, semester: 6, co: ['CHEM 442'] },
    { code: 'CHEM 444', title: 'Senior Project', credits: 2, semester: 6, unsure: true },

    { code: 'CHEM 355', title: 'Petrochemistry', credits: 3, unsure: true },
    { code: 'CHEM 356', title: 'Environmental Chemistry', credits: 3, unsure: true },
    { code: 'CHEM 357', title: 'Water Analysis', credits: 3, unsure: true },
    { code: 'CHEM 358', title: 'Surface and Colloid Chemistry', credits: 3, unsure: true },
    { code: 'CHEM 359', title: 'Regulatory Aspects of Industrial Chemicals', credits: 3, unsure: true },
    { code: 'CHEM 450', title: 'Introduction to Medicinal Chemistry', credits: 3, unsure: true },
    { code: 'CHEM 451', title: 'Physical Organic Chemistry', credits: 3, unsure: true },
    { code: 'CHEM 452', title: 'Nuclear and Radiochemistry', credits: 3, unsure: true },
    { code: 'CHEM 453', title: 'Materials Science', credits: 3, unsure: true },
    { code: 'CHEM 454', title: 'Topics in Chemistry', credits: 3, unsure: true },
    ...scienceFacultyElectives,
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 1 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'elective', semester: 4, credits: 3 },
    { kind: 'elective', semester: 5, credits: 3 },
    { kind: 'university', semester: 5, credits: 5 },
    { kind: 'faculty', semester: 5, credits: 3 },
    { kind: 'faculty', semester: 6, credits: 3 },
    { kind: 'elective', semester: 6, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 6, note: 'At least one has to be a social science and one a humanities course.' },
    { id: 'unnamed', kind: 'university', credits: 2, byHand: true },
    { id: 'faculty', kind: 'faculty', credits: 6 },
  ],
});
