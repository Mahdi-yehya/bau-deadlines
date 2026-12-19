import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Architecture, 170 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Architecture-Design-and-Built-Environment/Bachelor/Architecture
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The semesters add up to 169. The page asks for 2 university elective credits and semester 5 has only 1: the missing one is put there.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - ARCH 540: the catalogue asks for ARCH 537, its own page for ARCH 434 and ARCH 537 and ARCH 539. Its page is used
 */
export const architecture = (): Major =>
  compose({
  id: 'architecture',
  name: 'Architecture',
  faculty: 'architecture',
  credits: 170,
  semesters: 10,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  note: 'Semester 9 also has an internship without credits (ARCH 541).',
  courses: [
    { code: 'ARCH 271', title: 'Architectural Design Fundamentals: Visual Studies', credits: 6, semester: 1, unsure: true },
    { code: 'ARCH 273', title: 'Building Construction I', credits: 2, semester: 1, unsure: true },
    { code: 'ARCH 275', title: 'History of Architecture I', credits: 2, semester: 1, unsure: true },
    { code: 'ARCH 277', title: 'CAD Drawing', credits: 2, semester: 1, unsure: true },
    { code: 'ARCH 279', title: 'Architectural Sketching', credits: 2, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'ARCH 272', title: 'Architectural Design Fundamentals: Physical Studies', credits: 5, semester: 2, pre: ['ARCH 271'] },
    { code: 'ARCH 274', title: 'Building Construction II', credits: 3, semester: 2, pre: ['ARCH 273'] },
    { code: 'ARCH 276', title: 'Theory of Architecture I', credits: 2, semester: 2, unsure: true },
    { code: 'ARCH 278', title: 'Computer Graphics', credits: 2, semester: 2, pre: ['ARCH 277'] },
    { code: 'ARCH 280', title: 'Academic Writing', credits: 2, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'ARCH 291', title: 'Architectural Design I', credits: 5, semester: 3, pre: ['ARCH 272'] },
    { code: 'ARCH 293', title: 'Building Construction III', credits: 3, semester: 3, pre: ['ARCH 274'] },
    { code: 'ARCH 295', title: 'History of Architecture II', credits: 2, semester: 3, unsure: true },
    { code: 'ARCH 297', title: 'Theory of Colors', credits: 2, semester: 3, unsure: true },
    { code: 'CVEE 231', title: 'Theory of Structures for Architects', credits: 2, semester: 3, unsure: true },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 3 },

    { code: 'ARCH 292', title: 'Architectural Design II', credits: 5, semester: 4, pre: ['ARCH 291'] },
    { code: 'ARCH 294', title: 'Building Construction IV', credits: 3, semester: 4, pre: ['ARCH 293'] },
    { code: 'ARCH 296', title: 'Theory of Architecture II', credits: 2, semester: 4, unsure: true },
    { code: 'ARCH 298', title: 'Indoor Environmental Controls', credits: 2, semester: 4, unsure: true },
    { code: 'CVEE 232', title: 'Concrete and Steel Structures', credits: 2, semester: 4, unsure: true },
    { code: 'CMPS 006', title: 'Artificial Intelligence for All', credits: 2, semester: 4, unsure: true },

    { code: 'ARCH 331', title: 'Architectural Design III', credits: 5, semester: 5, pre: ['ARCH 292'] },
    { code: 'ARCH 333', title: 'Execution Design I', credits: 3, semester: 5, pre: ['ARCH 294'] },
    { code: 'ARCH 335', title: 'History of Architecture III', credits: 2, semester: 5, unsure: true },
    { code: 'ARCH 338', title: 'City and Town Planning', credits: 2, semester: 5, unsure: true },
    { code: 'MECH 431', title: 'HVAC and Sanitation for Architects', credits: 2, semester: 5, unsure: true },

    { code: 'ARCH 332', title: 'Architectural Design IV', credits: 5, semester: 6, pre: ['ARCH 331'] },
    { code: 'ARCH 334', title: 'Execution Design II', credits: 3, semester: 6, pre: ['ARCH 333'] },
    { code: 'ARCH 336', title: 'Theory of Architecture III', credits: 2, semester: 6, unsure: true },
    { code: 'ARCH 337', title: 'Interior Design', credits: 2, semester: 6, unsure: true },
    { code: 'ARCH 339', title: 'Environmental Design', credits: 2, semester: 6, unsure: true },

    { code: 'ARCH 431', title: 'Architectural Design V', credits: 5, semester: 7, pre: ['ARCH 332'] },
    { code: 'ARCH 433', title: 'Execution Design III', credits: 3, semester: 7, pre: ['ARCH 334'] },
    { code: 'ARCH 435', title: 'Urban Design', credits: 2, semester: 7, unsure: true },
    { code: 'ARCH 437', title: 'Project Management', credits: 2, semester: 7, unsure: true },
    { code: 'CVEE 331', title: 'Soil Mechanics & Foundations, and Material Properties & Testing', credits: 2, semester: 7, unsure: true },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 7 },

    { code: 'ARCH 432', title: 'Architectural Design VI', credits: 5, semester: 8, pre: ['ARCH 431'] },
    { code: 'ARCH 434', title: 'Execution Design IV', credits: 3, semester: 8, pre: ['ARCH 433'] },
    { code: 'ARCH 436', title: 'Research and Programming', credits: 2, semester: 8, unsure: true },
    { code: 'ARCH 438', title: 'Specifications and Quantities', credits: 2, semester: 8, unsure: true },
    { code: 'CVEE 332', title: 'Surveying for Architects', credits: 2, semester: 8, unsure: true },

    { code: 'ARCH 539', title: 'Graduation Project Programming', credits: 3, semester: 9, pre: ['ARCH 432'] },
    { code: 'ARCH 534', title: 'Graduation Dissertation', credits: 2, semester: 9, unsure: true },
    { code: 'ARCH 535', title: 'Building Regulations and Professional Practice', credits: 2, semester: 9, unsure: true },
    { code: 'ARCH 537', title: 'Architectural Design VII', credits: 5, semester: 9, pre: ['ARCH 432'] },

    { code: 'ARCH 533', title: 'Architectural Criticism', credits: 2, semester: 10, unsure: true },
    { code: 'ARCH 536', title: 'Design and Building Economics', credits: 2, semester: 10, unsure: true },
    { code: 'ARCH 540', title: 'Graduation Project', credits: 8, semester: 10, pre: ['ARCH 537', 'ARCH 539', 'ARCH 434'] },

    { code: 'ARCH 261', title: 'Introduction to Painting', credits: 2, group: 'level2', unsure: true },
    { code: 'ARCH 262', title: 'History of Arts', credits: 2, group: 'level2', unsure: true },
    { code: 'ARCH 263', title: 'Architectural Photography', credits: 2, group: 'level2', unsure: true },
    { code: 'ARCH 264', title: 'Introduction to Shape Grammars', credits: 2, group: 'level2', unsure: true },

    { code: 'ARCH 361', title: 'Architecture and Environment', credits: 2, group: 'level3', unsure: true },
    { code: 'ARCH 362', title: 'Social Studies in Architecture', credits: 2, group: 'level3', unsure: true },
    { code: 'ARCH 363', title: 'Theory of Housing', credits: 2, group: 'level3', unsure: true },
    { code: 'ARCH 364', title: 'Virtual Reality', credits: 2, group: 'level3', pre: ['ARCH 278'] },
    { code: 'ARCH 365', title: 'Graphic Design', credits: 2, group: 'level3', pre: ['ARCH 278'] },

    { code: 'ARCH 461', title: 'Architecture Landscape', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 462', title: 'Vernacular Architecture', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 463', title: 'Intelligent Buildings', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 464', title: 'Geographic Information System', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 465', title: 'Building Information Modelling', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 466', title: 'Environmental Psychology', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 467', title: 'Digital Modelling', credits: 2, group: 'level4', unsure: true },
    { code: 'ARCH 468', title: 'Parametric Design and Digital Fabrication', credits: 2, group: 'level4', unsure: true },

    { code: 'ARCH 561', title: 'History of Islamic Arts', credits: 2, group: 'level5', unsure: true },
    { code: 'ARCH 562', title: 'Conservation of Historic Buildings', credits: 2, group: 'level5', unsure: true },
    { code: 'ARCH 563', title: 'Regionalism in Architecture', credits: 2, group: 'level5', unsure: true },
    { code: 'ARCH 564', title: 'Site Planning', credits: 2, group: 'level5', unsure: true },
    { code: 'ARCH 565', title: 'Urban Morphology', credits: 2, group: 'level5', unsure: true },
    { code: 'ARCH 566', title: 'Environmental Assessment', credits: 2, group: 'level5', unsure: true },
    { code: 'ARCH 567', title: 'Topics in Architecture', credits: 2, group: 'level5', unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'elective', semester: 1, credits: 2 },
    { kind: 'elective', semester: 2, credits: 2 },
    { kind: 'elective', semester: 3, credits: 2 },
    { kind: 'elective', semester: 4, credits: 2 },
    { kind: 'elective', semester: 5, credits: 2 },
    { kind: 'university', semester: 5, credits: 2 },
    { kind: 'elective', semester: 6, credits: 4 },
    { kind: 'elective', semester: 8, credits: 4 },
    { kind: 'elective', semester: 9, credits: 4 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 2 },
    { id: 'level2', kind: 'elective', credits: 4, name: 'Faculty electives, 200 level' },
    { id: 'level3', kind: 'elective', credits: 6, name: 'Faculty electives, 300 level' },
    { id: 'level4', kind: 'elective', credits: 6, name: 'Faculty electives, 400 level' },
    { id: 'level5', kind: 'elective', credits: 6, name: 'Faculty electives, 500 level' },
  ],
});
