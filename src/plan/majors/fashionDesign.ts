import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Fashion Design, 108 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Architecture-Design-and-Built-Environment/Bachelor/Fashion-Design
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * Semester 6 has 21 credits in BAU's own plan.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - FASD 402: the catalogue asks for FASD 401 and FASD 403, its own page for FASD 401. Its page is used
 */
export const fashionDesign = (): Major =>
  compose({
  id: 'fashion-design',
  name: 'Fashion Design',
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
    { code: 'FASD 202', title: 'Fashion Design Studio I', credits: 4, semester: 2, pre: ['ARTD 201'] },
    { code: 'FASD 204', title: 'Pattern Making', credits: 3, semester: 2, unsure: true },
    { code: 'FASD 208', title: 'Computer Aided Design for Fashion Design', credits: 3, semester: 2, pre: ['ARTD 207'] },
    { code: 'FASD 210', title: 'Fashion Illustration', credits: 3, semester: 2, pre: ['ARTD 209'] },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'ARTD 309', title: 'Environmental Psychology', credits: 3, semester: 3, unsure: true },
    { code: 'FASD 301', title: 'Fashion Design Studio II', credits: 4, semester: 3, pre: ['FASD 202'] },
    { code: 'FASD 303', title: 'Sewing Techniques', credits: 3, semester: 3, unsure: true },
    { code: 'FASD 305', title: 'History of Costume and Fashion Design', credits: 3, semester: 3, unsure: true },
    { code: 'FASD 307', title: 'Draping I', credits: 3, semester: 3, pre: ['FASD 204'] },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },

    { code: 'FASD 302', title: 'Fashion Design Studio III', credits: 4, semester: 4, pre: ['FASD 301'] },
    { code: 'FASD 304', title: 'Textile Design', credits: 3, semester: 4, unsure: true },
    { code: 'FASD 306', title: 'Accessories Design', credits: 3, semester: 4, unsure: true },
    { code: 'FASD 308', title: 'Draping II', credits: 3, semester: 4, pre: ['FASD 204', 'FASD 307'] },
    { code: 'CMPS 006', title: 'Artificial Intelligence for All', credits: 2, semester: 4, unsure: true },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 4 },

    { code: 'FASD 401', title: 'Fashion Design Studio IV', credits: 4, semester: 5, pre: ['FASD 302'] },
    { code: 'FASD 403', title: 'Grading', credits: 3, semester: 5, pre: ['FASD 208'] },
    { code: 'FASD 405', title: 'Fashion Portfolio', credits: 3, semester: 5, pre: ['FASD 208'] },
    { code: 'FASD 407', title: 'Internship in Fashion Design', credits: 1, semester: 5, unsure: true },

    { code: 'FASD 402', title: 'Fashion Design Senior Project', credits: 6, semester: 6, pre: ['FASD 401'] },
    { code: 'FASD 404', title: 'Fashion Design Professional Practice and Ethics', credits: 3, semester: 6, unsure: true },

    { code: 'FASD 220', title: 'Semiotics', credits: 3, unsure: true },
    { code: 'FASD 221', title: 'Advanced Color Theory', credits: 3, pre: ['FASD 210'] },
    { code: 'FASD 222', title: 'Special Topics in Fashion Design', credits: 3, unsure: true },
    { code: 'FASD 223', title: 'Sustainability in Fashion', credits: 3, unsure: true },
    { code: 'FASD 224', title: 'Fashion Event Planning', credits: 3, unsure: true },
    { code: 'FASD 225', title: 'Fashion and Local Identity', credits: 3, unsure: true },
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
