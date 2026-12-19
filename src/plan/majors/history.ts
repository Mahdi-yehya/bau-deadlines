import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * History, 99 credits. Copied from BAU on 19 Dec 2026.
 * - courses: bau.edu.lb/Program/Human-Sciences/Bachelor/History
 * - prerequisites: each course's own page
 * - 9 to 18 credits a semester: Rules and Regulations, catalogue 2020-2021
 * - semesters and free credits: catalogue 2020-2021
 * 
 * The page now has three more 3-credit courses (HIST 225, 325, 424), none of the GNRL ones and no free credits.
 * It can't be added up to 99, so the catalogue's plan is used.
 */
export const history = (): Major =>
  compose({
  id: 'history',
  name: 'History',
  faculty: 'human',
  credits: 99,
  semesters: 6,
  minCredits: 9,
  maxCredits: 18,
  checked: '19 Dec 2026',
  source: 'the 2020–2021 catalogue',
  note: "This is the plan of the 2020–2021 catalogue. BAU's site now also lists HIST 225, HIST 325 and HIST 424 as required, without a full plan. Check yours with your advisor.",
  courses: [
    { code: 'GNRL 201', title: 'Ethics and Principles of Scientific Research', credits: 2, semester: 1, unsure: true },
    { code: 'GNRL 202', title: 'Introduction to Psychology', credits: 2, semester: 1, unsure: true },
    { code: 'GNRL 203', title: 'Introduction to Mass Communication', credits: 2, semester: 1, unsure: true },
    { code: 'GNRL 204', title: 'Introduction to History and Geography', credits: 2, semester: 1, unsure: true },
    { code: 'GNRL 205', title: 'Introduction to Sociology and Philosophy', credits: 2, semester: 1, unsure: true },
    { code: 'GNRL 212', title: 'Major Issues in the Arabic World', credits: 2, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },

    { code: 'HIST 221', title: 'History of Iraq, Iran, Asia Minor, Egypt and Syria', credits: 3, semester: 2, unsure: true },
    { code: 'HIST 223', title: 'History of the Arab State', credits: 3, semester: 2, unsure: true },

    { code: 'HIST 222', title: 'Abbasid History', credits: 3, semester: 3, unsure: true },
    { code: 'HIST 224', title: 'Modern and Contemporary European and American History', credits: 3, semester: 3, unsure: true },
    { code: 'HIST 226', title: 'Methods of Teaching', credits: 3, semester: 3, unsure: true },

    { code: 'HIST 321', title: 'Ayyubid and Mamluk History', credits: 3, semester: 4, unsure: true },
    { code: 'HIST 323', title: 'Arab Islamic Civilization', credits: 3, semester: 4, unsure: true },

    { code: 'HIST 322', title: 'History of the Crusades', credits: 3, semester: 5, unsure: true },
    { code: 'HIST 324', title: 'Methods of Historical Research and Manuscript Recension', credits: 3, semester: 5, unsure: true },
    { code: 'HIST 326', title: 'Modern and Contemporary History of the Far East', credits: 3, semester: 5, unsure: true },

    { code: 'HIST 421', title: 'Modern and Contemporary History of the Islamic Peoples', credits: 3, semester: 6, unsure: true },
    { code: 'HIST 422', title: 'History of the Ottoman State', credits: 3, semester: 6, unsure: true },
    { code: 'HIST 423', title: 'Modern and Contemporary Lebanese History', credits: 3, semester: 6, unsure: true },

    { code: 'HIST 227', title: 'Pre-Islamic History', credits: 2, unsure: true },
    { code: 'HIST 228', title: 'Roman History and Civilization', credits: 2, unsure: true },
    { code: 'HIST 229', title: 'Historical Texts in a Foreign Language', credits: 2, unsure: true },
    { code: 'HIST 230', title: 'Phoenician Cities', credits: 2, unsure: true },
    { code: 'HIST 231', title: 'History of Feudalism in Lebanon in the Middle Ages', credits: 2, unsure: true },
    { code: 'HIST 232', title: 'Historical Archives and Manuscripts in Lebanon and the World', credits: 2, unsure: true },
    { code: 'HIST 233', title: 'Contemporary European History', credits: 2, unsure: true },
    { code: 'HIST 234', title: 'Archaeological Monuments in Lebanon and the Arab World', credits: 2, unsure: true },
    { code: 'HIST 327', title: 'History of the Byzantine Empire', credits: 2, unsure: true },
    { code: 'HIST 328', title: 'Old Turkish, Farsi, Hebrew', credits: 2, unsure: true },
    { code: 'HIST 329', title: 'Arab-Turkish Relations in Modern and Contemporary History', credits: 2, unsure: true },
    { code: 'HIST 330', title: 'History of Europe in the Middle Ages', credits: 2, unsure: true },
    { code: 'HIST 331', title: 'Modern and Contemporary History of Africa', credits: 2, unsure: true },
    { code: 'HIST 332', title: 'Arab Relations in Modern and Contemporary History', credits: 2, unsure: true },
    { code: 'HIST 425', title: 'Arab-American Relations in Modern and Contemporary History', credits: 2, unsure: true },
    { code: 'HIST 426', title: 'Contemporary Historical Issues', credits: 2, unsure: true },
    { code: 'HIST 427', title: 'Modern History of International Relations', credits: 2, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 4 },
    { kind: 'faculty', semester: 2, credits: 2 },
    { kind: 'elective', semester: 2, credits: 4 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'faculty', semester: 3, credits: 2 },
    { kind: 'elective', semester: 3, credits: 4 },
    { kind: 'university', semester: 4, credits: 3 },
    { kind: 'faculty', semester: 4, credits: 4 },
    { kind: 'elective', semester: 4, credits: 4 },
    { kind: 'university', semester: 5, credits: 2 },
    { kind: 'faculty', semester: 5, credits: 2 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'faculty', semester: 6, credits: 2 },
    { kind: 'elective', semester: 6, credits: 4 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 11 },
    { id: 'faculty', kind: 'faculty', credits: 12, note: 'Courses from the other departments of the faculty. BAU gives no list.', byHand: true },
  ],
});
