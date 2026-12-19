import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Education, English Language, 107 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Human-Sciences/Bachelor/Education-program-English-Language-EN-
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 */
export const educationEnglish = (): Major =>
  compose({
  id: 'education-english',
  name: 'Education, English Language',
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

    { code: 'EDEN 351', title: 'Specialized Teaching Methods and Strategies 1EN', credits: 3, semester: 4, unsure: true },
    { code: 'EDEN 352', title: 'Micro Teaching Lab 1 EN', credits: 1, semester: 4, unsure: true },
    { code: 'EDEN 353', title: 'Practicum 1 EN', credits: 1, semester: 4, unsure: true },
    { code: 'EDEN 354', title: 'English Phonetics and Phonology', credits: 3, semester: 4, unsure: true },
    { code: 'EDEN 355', title: 'English Morphology and Semantics', credits: 3, semester: 4, unsure: true },
    { code: 'EDEN 356', title: 'Critical Reading', credits: 3, semester: 4, unsure: true },
    { code: 'EDUC 351', title: 'Communication Skills in English 2', credits: 1, semester: 4, unsure: true },

    { code: 'EDEN 401', title: 'Specialized Teaching Methods and Strategies - 2EN', credits: 3, semester: 5, unsure: true },
    { code: 'EDEN 402', title: 'Micro Teaching Lab 2 EN', credits: 1, semester: 5, unsure: true },
    { code: 'EDEN 403', title: 'Practicum 2 EN', credits: 1, semester: 5, unsure: true },
    { code: 'EDEN 404', title: 'Digital Language Learning', credits: 2, semester: 5, unsure: true },
    { code: 'EDEN 405', title: 'Contextual Analysis of School Textbooks', credits: 2, semester: 5, unsure: true },
    { code: 'EDUC 401', title: 'Public Health for Children', credits: 3, semester: 5, unsure: true },
    { code: 'EDUC 402', title: 'Communication Skills in Arabic 3', credits: 1, semester: 5, unsure: true },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 5 },

    { code: 'EDEN 451', title: 'Practicum 3 EN', credits: 1, semester: 6, unsure: true },
    { code: 'EDEN 452', title: 'Practicum 4EN', credits: 1, semester: 6, unsure: true },
    { code: 'EDEN 453', title: 'Linguistic and Literacy Applications', credits: 2, semester: 6, unsure: true },
    { code: 'EDEN 454', title: 'Critical Reading and Creative Writing', credits: 3, semester: 6, unsure: true },
    { code: 'EDUC 451', title: 'Childhood Education and Families and Society', credits: 2, semester: 6, unsure: true },
    { code: 'EDUC 452', title: 'Communication Skills in English 3', credits: 1, semester: 6, unsure: true },

    { code: 'EDEN 357', title: 'Rhetoric and Composition', credits: 3, group: 'choice4', unsure: true },
    { code: 'EDEN 358', title: 'Prosody in Poetry', credits: 3, group: 'choice4', unsure: true },

    { code: 'EDEN 406', title: 'Cultural Literacy: English in the World', credits: 2, group: 'choice5', unsure: true },
    { code: 'EDEN 407', title: 'Modern English Civilization', credits: 2, group: 'choice5', unsure: true },

    { code: 'EDEN 455', title: "Introduction to Children's Literature", credits: 3, group: 'choice6', unsure: true },
    { code: 'EDEN 456', title: "Children's Drama", credits: 3, group: 'choice6', unsure: true },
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
