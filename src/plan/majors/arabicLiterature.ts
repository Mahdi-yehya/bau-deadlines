import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Arabic Language and Literature, 99 credits. Copied from BAU on 19 Dec 2026.
 * - courses: bau.edu.lb/Program/Human-Sciences/Bachelor/Arabic-Language-and-Literature
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * 
 * The page's semesters add up to 93 of 99. The catalogue 2020-2021 has ENGL 001 and two more department courses in semester 1: the missing 6.
 */
export const arabicLiterature = (): Major =>
  compose({
  id: 'arabic-literature',
  name: 'Arabic Language and Literature',
  faculty: 'human',
  credits: 99,
  semesters: 6,
  minCredits: 9,
  maxCredits: 18,
  checked: '19 Dec 2026',
  courses: [
    { code: 'ARAB 231', title: 'النحو و الصرف', credits: 2, semester: 1, unsure: true },
    { code: 'ARAB 233', title: 'مدخل الي النقد والبلاغة', credits: 2, semester: 1, unsure: true },
    { code: 'ARAB 235', title: 'مدخل الي علم العروض و القافية', credits: 2, semester: 1, unsure: true },
    { code: 'ARAB 239', title: 'مدخل الي علم اللغويات', credits: 2, semester: 1, unsure: true },
    { code: 'FREN 111', title: 'French Language', credits: 2, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'ARAB 232', title: 'شروح الألفية', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 234', title: 'ادب صدر الاسلام والعصر الأموي', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 236', title: 'بلاغة عربية', credits: 3, semester: 2, unsure: true },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'ARAB 331', title: 'نظريات الادب والنقد', credits: 3, semester: 3, unsure: true },
    { code: 'ARAB 333', title: 'النقد العربي الكلاسيكي', credits: 3, semester: 3, unsure: true },
    { code: 'ARAB 335', title: 'الرواية العربية', credits: 3, semester: 3, unsure: true },

    { code: 'ARAB 332', title: 'المذاهب النحوية', credits: 3, semester: 4, unsure: true },
    { code: 'ARAB 334', title: 'مناهج البحث في اللغة العربية', credits: 3, semester: 4, unsure: true },

    { code: 'ARAB 421', title: 'المسرح العربي', credits: 3, semester: 5, unsure: true },
    { code: 'ARAB 423', title: 'الشعر العربي الحديث', credits: 3, semester: 5, unsure: true },
    { code: 'ARAB 425', title: 'الادب الصوفي', credits: 3, semester: 5, unsure: true },

    { code: 'ARAB 422', title: 'ادب اندلسي', credits: 3, semester: 6, unsure: true },
    { code: 'ARAB 424', title: 'الادب العربي الحديث', credits: 3, semester: 6, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 1, credits: 2 },
    { kind: 'elective', semester: 1, credits: 4 },
    { kind: 'faculty', semester: 2, credits: 2 },
    { kind: 'elective', semester: 2, credits: 4 },
    { kind: 'university', semester: 3, credits: 4 },
    { kind: 'elective', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 5 },
    { kind: 'faculty', semester: 4, credits: 2 },
    { kind: 'elective', semester: 4, credits: 4 },
    { kind: 'faculty', semester: 5, credits: 4 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'faculty', semester: 6, credits: 4 },
    { kind: 'elective', semester: 6, credits: 4 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
    { id: 'faculty', kind: 'faculty', credits: 12, note: 'Courses from the other departments of the faculty. BAU gives no list.', byHand: true },
    { id: 'department', kind: 'elective', credits: 20, name: 'Departmental electives', note: "BAU's page gives no list. Your department has it.", byHand: true },
    { id: 'unnamed', kind: 'elective', credits: 4, note: "Two first-semester courses of the department. BAU's page leaves them out.", byHand: true },
  ],
});
