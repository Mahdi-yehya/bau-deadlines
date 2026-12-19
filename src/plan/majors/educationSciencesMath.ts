import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Education, Sciences and Mathematics, 107 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Human-Sciences/Bachelor/Education-program-Sciences-and-Mathematics-SM-
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 */
export const educationSciencesMath = (): Major =>
  compose({
  id: 'education-sciences-math',
  name: 'Education, Sciences and Mathematics',
  faculty: 'human',
  credits: 107,
  semesters: 6,
  minCredits: 9,
  maxCredits: 18,
  checked: '19 Dec 2026',
  note: "BAU's page gives no total. 107 is its plan added up, with one course from each pair of electives.",
  courses: [
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },
    { code: 'EDUC 201', title: "Teaching and Teacher's Ethics", credits: 2, semester: 1, unsure: true },
    { code: 'EDUC 202', title: 'Development Psychology', credits: 2, semester: 1, unsure: true },
    { code: 'EDUC 203', title: 'Introduction to Research Writing and Statistics in Education', credits: 3, semester: 1, unsure: true },
    { code: 'EDUC 204', title: "21st Century Skills for Children's Teaching and Learning", credits: 3, semester: 1, unsure: true },
    { code: 'EDUC 205', title: 'Mental Health', credits: 2, semester: 1, unsure: true },
    { code: 'EDUC 206', title: 'Communication Skills in Arabic 1', credits: 1, semester: 1, unsure: true },

    { code: 'EDUC 251', title: 'Integrated Technology in Teaching and Learning 1', credits: 3, semester: 2, unsure: true },
    { code: 'EDUC 252', title: 'Curriculum Development and Models for Pre K 12 to K 6', credits: 2, semester: 2, unsure: true },
    { code: 'EDUC 253', title: 'Differential Instruction for Childhood Education', credits: 2, semester: 2, unsure: true },
    { code: 'EDUC 254', title: 'Educational Psychology', credits: 3, semester: 2, unsure: true },
    { code: 'EDUC 255', title: 'Educational Measurement and Evaluation', credits: 3, semester: 2, unsure: true },
    { code: 'EDUC 256', title: 'Life Skills for Children', credits: 2, semester: 2, unsure: true },
    { code: 'EDUC 257', title: 'Communication Skills in English 1', credits: 1, semester: 2, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },

    { code: 'EDUC 301', title: 'General Teaching Skills', credits: 3, semester: 3, unsure: true },
    { code: 'EDUC 302', title: 'Teaching and Learning Environment Management', credits: 3, semester: 3, unsure: true },
    { code: 'EDUC 303', title: 'Psychology of Special Needs', credits: 2, semester: 3, unsure: true },
    { code: 'EDUC 304', title: 'Integrated Technology in Teaching and Learning 2', credits: 3, semester: 3, unsure: true },
    { code: 'EDUC 305', title: 'Cognitive Psychology', credits: 2, semester: 3, unsure: true },
    { code: 'EDUC 306', title: 'Learning Disabilities', credits: 2, semester: 3, unsure: true },
    { code: 'EDUC 307', title: 'Communication Skills in Arabic 2', credits: 1, semester: 3, unsure: true },

    { code: 'EDSM 351', title: 'Specialized Teaching Methods and Strategies 1SM', credits: 3, semester: 4, unsure: true },
    { code: 'EDSM 352', title: 'Micro Teaching Lab 1SM', credits: 1, semester: 4, unsure: true },
    { code: 'EDSM 353', title: 'Practicum 1SM', credits: 1, semester: 4, unsure: true },
    { code: 'EDSM 354', title: 'Foundations of Mathematics for Elementary Education', credits: 3, semester: 4, unsure: true },
    { code: 'EDSM 355', title: 'Life Sciences Concepts', credits: 3, semester: 4, unsure: true },
    { code: 'EDSM 356', title: 'Earth and Space Sciences Concepts', credits: 3, semester: 4, unsure: true },
    { code: 'EDUC 351', title: 'Communication Skills in English 2', credits: 1, semester: 4, unsure: true },

    { code: 'EDSM 401', title: 'Specialized Teaching Methods and Strategies 2SM', credits: 3, semester: 5, unsure: true },
    { code: 'EDSM 402', title: 'Micro Teaching Lab 2SM', credits: 1, semester: 5, unsure: true },
    { code: 'EDSM 403', title: 'Practicum 2SM', credits: 1, semester: 5, unsure: true },
    { code: 'EDSM 404', title: 'Numerical Literacy', credits: 2, semester: 5, unsure: true },
    { code: 'EDSM 405', title: 'Contextual Analysis of School Textbooks', credits: 2, semester: 5, unsure: true },
    { code: 'EDUC 401', title: 'Public Health for Children', credits: 3, semester: 5, unsure: true },
    { code: 'EDUC 402', title: 'Communication Skills in Arabic 3', credits: 1, semester: 5, unsure: true },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 5 },

    { code: 'EDSM 451', title: 'Practicum 3SM', credits: 1, semester: 6, unsure: true },
    { code: 'EDSM 452', title: 'Practicum 4SM', credits: 1, semester: 6, unsure: true },
    { code: 'EDSM 453', title: 'Scientific Literacy', credits: 2, semester: 6, unsure: true },
    { code: 'EDSM 454', title: 'Measurement Skills and Geometric Concepts', credits: 3, semester: 6, unsure: true },
    { code: 'EDUC 451', title: 'Childhood Education and Families and Society', credits: 2, semester: 6, unsure: true },
    { code: 'EDUC 452', title: 'Communication Skills in English 3', credits: 1, semester: 6, unsure: true },

    { code: 'EDSM 357', title: 'Natural Science Concepts for Elementary School', credits: 3, group: 'choice4', unsure: true },
    { code: 'EDSM 358', title: 'Basic Chemistry and Physics Concepts for Elementary Education', credits: 3, group: 'choice4', unsure: true },

    { code: 'EDSM 406', title: 'STEAM Education', credits: 2, group: 'choice5', unsure: true },
    { code: 'EDSM 407', title: 'STEM Education', credits: 2, group: 'choice5', unsure: true },

    { code: 'EDSM 455', title: 'Materials Science for Elementary Education', credits: 3, group: 'choice6', unsure: true },
    { code: 'EDSM 456', title: 'Basic Statistics', credits: 3, group: 'choice6', unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 1, credits: 2 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'elective', semester: 4, credits: 3 },
    { kind: 'elective', semester: 5, credits: 2 },
    { kind: 'university', semester: 6, credits: 4 },
    { kind: 'elective', semester: 6, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 8 },
    { id: 'choice4', kind: 'elective', credits: 3, name: 'Concentration elective, semester 4', note: 'Choose one of the two.' },
    { id: 'choice5', kind: 'elective', credits: 2, name: 'Concentration elective, semester 5', note: 'Choose one of the two.' },
    { id: 'choice6', kind: 'elective', credits: 3, name: 'Concentration elective, semester 6', note: 'Choose one of the two.' },
  ],
});
