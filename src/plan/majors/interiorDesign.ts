import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Interior Design, 108 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Architecture-Design-and-Built-Environment/Bachelor/Interior-Design
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * Semester 6 has 21 credits in BAU's own plan.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - INTD 202: the catalogue asks for INTD 201, its own page for ARTD 201. Its page is used
 * - INTD 304: the catalogue asks for INTD 304, its own page for INTD 303. Its page is used
 * - INTD 402: the catalogue asks for INTD 401, its own page for INTD 401 and INTD 403. Its page is used
 */
export const interiorDesign = (): Major =>
  compose({
  id: 'interior-design',
  name: 'Interior Design',
  faculty: 'architecture',
  credits: 108,
  semesters: 6,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Major electives' },
  courses: [
    { code: 'ARTD 201', title: 'Design Fundamentals', credits: 4, semester: 1, unsure: true },
    { code: 'ARTD 203', title: 'Photography', credits: 3, semester: 1, unsure: true },
    { code: 'ARTD 205', title: 'History of Arts I', credits: 3, semester: 1, unsure: true },
    { code: 'ARTD 207', title: 'Computer Aided Drafting and Design I', credits: 3, semester: 1, unsure: true },
    { code: 'ARTD 209', title: 'Freehand Drawing', credits: 3, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'ARTD 206', title: 'History of Arts II', credits: 3, semester: 2, pre: ['ARTD 205'] },
    { code: 'INTD 202', title: 'Interior Design Studio I', credits: 4, semester: 2, pre: ['ARTD 201'] },
    { code: 'INTD 204', title: 'Building Systems', credits: 3, semester: 2, unsure: true },
    { code: 'INTD 208', title: 'Computer Aided Drafting and Design II', credits: 3, semester: 2, pre: ['ARTD 207'] },
    { code: 'INTD 210', title: 'Theory of Colors', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'ARTD 309', title: 'Environmental Psychology', credits: 3, semester: 3, unsure: true },
    { code: 'INTD 301', title: 'Interior Design Studio II', credits: 4, semester: 3, pre: ['INTD 202'] },
    { code: 'INTD 303', title: 'Interior Materials and Specifications', credits: 3, semester: 3, pre: ['INTD 204'] },
    { code: 'INTD 305', title: 'History of Interiors and Furnishing', credits: 3, semester: 3, unsure: true },
    { code: 'INTD 307', title: 'Interior Perspectives', credits: 3, semester: 3, unsure: true },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },

    { code: 'INTD 302', title: 'Interior Design Studio III', credits: 4, semester: 4, pre: ['INTD 301'] },
    { code: 'INTD 304', title: 'Interior Execution Design and Detailing I', credits: 3, semester: 4, pre: ['INTD 303'] },
    { code: 'INTD 306', title: 'Textile and Furnishing Materials', credits: 3, semester: 4, unsure: true },
    { code: 'INTD 308', title: 'Lighting Design', credits: 3, semester: 4, unsure: true },
    { code: 'CMPS 006', title: 'Artificial Intelligence for All', credits: 2, semester: 4, unsure: true },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 4 },

    { code: 'INTD 401', title: 'Interior Design Studio IV', credits: 4, semester: 5, pre: ['INTD 302'] },
    { code: 'INTD 403', title: 'Interior Execution Design and Detailing II', credits: 3, semester: 5, pre: ['INTD 304'] },
    { code: 'INTD 405', title: 'Furniture Design', credits: 3, semester: 5, unsure: true },
    { code: 'INTD 407', title: 'Internship', credits: 1, semester: 5, unsure: true },

    { code: 'INTD 402', title: 'Interior Design Senior Project', credits: 6, semester: 6, pre: ['INTD 401', 'INTD 403'] },
    { code: 'INTD 404', title: 'Interior Design Professional Practice and Ethics', credits: 3, semester: 6, unsure: true },

    { code: 'INTD 220', title: 'Scenography', credits: 3, unsure: true },
    { code: 'INTD 221', title: 'Building Information Modeling', credits: 2, unsure: true },
    { code: 'INTD 222', title: 'Acoustics Design', credits: 3, unsure: true },
    { code: 'INTD 223', title: 'Historic Interior Preservation', credits: 3, unsure: true },
    { code: 'INTD 224', title: 'Introduction to Islamic Arts', credits: 3, unsure: true },
    { code: 'INTD 225', title: 'Graphic Design', credits: 3, unsure: true },
    { code: 'INTD 226', title: 'Parametric Design & Digital Fabrication', credits: 3, unsure: true },
    { code: 'INTD 227', title: 'Special Topics in Interior Design', credits: 3, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 1 },
    { kind: 'elective', semester: 5, credits: 3 },
    { kind: 'university', semester: 5, credits: 1 },
    { kind: 'elective', semester: 6, credits: 6 },
    { kind: 'university', semester: 6, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 8 },
  ],
});
