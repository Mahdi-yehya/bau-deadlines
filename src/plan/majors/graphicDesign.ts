import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Graphic Design, 108 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Architecture-Design-and-Built-Environment/Bachelor/Graphic-Design
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * Semester 6 has 21 credits in BAU's own plan.
 */
export const graphicDesign = (): Major =>
  compose({
  id: 'graphic-design',
  name: 'Graphic Design',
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
    { code: 'GRAD 202', title: 'Graphic Design Studio I', credits: 4, semester: 2, pre: ['ARTD 201'] },
    { code: 'GRAD 204', title: 'Theory and Philosophy of Visual Communication', credits: 3, semester: 2, unsure: true },
    { code: 'GRAD 208', title: 'Computer Graphics', credits: 3, semester: 2, unsure: true },
    { code: 'GRAD 210', title: 'Theory of Colors in Visual Arts', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'ARTD 309', title: 'Environmental Psychology', credits: 3, semester: 3, unsure: true },
    { code: 'GRAD 301', title: 'Graphic Design Studio II', credits: 4, semester: 3, pre: ['GRAD 202'] },
    { code: 'GRAD 303', title: 'Typography I', credits: 3, semester: 3, unsure: true },
    { code: 'GRAD 305', title: 'History of Visual Communication', credits: 3, semester: 3, unsure: true },
    { code: 'GRAD 307', title: 'Digital Imaging', credits: 3, semester: 3, pre: ['GRAD 208'] },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },

    { code: 'GRAD 302', title: 'Graphic Design Studio III', credits: 4, semester: 4, pre: ['GRAD 301'] },
    { code: 'GRAD 304', title: 'Typography II', credits: 3, semester: 4, pre: ['GRAD 303'] },
    { code: 'GRAD 306', title: 'Web Design', credits: 3, semester: 4, unsure: true },
    { code: 'GRAD 308', title: 'Motion Graphics', credits: 3, semester: 4, unsure: true },
    { code: 'CMPS 006', title: 'Artificial Intelligence for All', credits: 2, semester: 4, unsure: true },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 4 },

    { code: 'GRAD 401', title: 'Graphic Design Studio IV', credits: 4, semester: 5, pre: ['GRAD 302'] },
    { code: 'GRAD 403', title: 'Interactive Design', credits: 3, semester: 5, unsure: true },
    { code: 'GRAD 405', title: 'Print and Production Media', credits: 3, semester: 5, unsure: true },
    { code: 'GRAD 407', title: 'Internship', credits: 1, semester: 5, unsure: true },

    { code: 'GRAD 402', title: 'Graphic Design Senior Project', credits: 6, semester: 6, pre: ['GRAD 401'] },
    { code: 'GRAD 404', title: 'Graphic Design Professional Practice and Ethics', credits: 3, semester: 6, unsure: true },

    { code: 'GRAD 220', title: 'Portfolio Planning', credits: 3, unsure: true },
    { code: 'GRAD 221', title: 'Marketing and Social Media', credits: 3, unsure: true },
    { code: 'GRAD 222', title: 'Digital Mixed Media', credits: 3, unsure: true },
    { code: 'GRAD 223', title: 'Sequential Photography', credits: 3, unsure: true },
    { code: 'GRAD 224', title: 'Arabic Typography', credits: 3, unsure: true },
    { code: 'GRAD 225', title: 'Story Boarding', credits: 3, unsure: true },
    { code: 'GRAD 226', title: 'Special Topics in Graphic Design', credits: 3, unsure: true },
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
