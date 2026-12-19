import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Medicine and Surgery, 204 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Medicine
 * - prerequisites: the catalogue 2020-2021, where every module of a year has to be passed before the next year
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * From year 4 the page lists all four 9-credit courses of the year in both semesters. The catalogue explains it:
 * students are split in two groups, and each takes two courses per semester.
 */
export const medicine = (): Major =>
  compose({
  id: 'medicine',
  name: 'Medicine and Surgery',
  faculty: 'medicine',
  credits: 204,
  semesters: 12,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  note: 'In years 4 to 6 each group takes the two halves of the year in a different order. If yours starts with the other half, pick those courses instead.',
  courses: [
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },
    { code: 'COHD 203', title: 'Health and Disease', credits: 7, semester: 1 },
    { code: 'ENGL 001', title: 'English Language', credits: 2, semester: 1 },
    { code: 'FABL 201', title: 'Life Cycle', credits: 5, semester: 1 },

    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },
    { code: 'HEMA 204', title: 'Hematology', credits: 3, semester: 2 },
    { code: 'LOCO 202', title: 'Locomotor System', credits: 9, semester: 2 },

    { code: 'CARD 205', title: 'Cardiovascular System', credits: 7, semester: 3, pre: ['FABL 201', 'COHD 203', 'LOCO 202', 'HEMA 204'] },
    { code: 'RESP 207', title: 'Respiratory System', credits: 5, semester: 3, pre: ['FABL 201', 'COHD 203', 'LOCO 202', 'HEMA 204'] },

    { code: 'GITN 206', title: 'Gastrointestinal System', credits: 7, semester: 4, pre: ['FABL 201', 'COHD 203', 'LOCO 202', 'HEMA 204'] },
    { code: 'RENR 208', title: 'Endocrine and Reproductive I', credits: 7, semester: 4, pre: ['FABL 201', 'COHD 203', 'LOCO 202', 'HEMA 204'] },

    { code: 'NESC 303', title: 'Neurosciences', credits: 8, semester: 5, pre: ['CARD 205', 'RESP 207', 'GITN 206', 'RENR 208'] },
    { code: 'USRP 301', title: 'Urinary System & Reproductive System 2', credits: 6, semester: 5, pre: ['CARD 205', 'RESP 207', 'GITN 206', 'RENR 208'] },
    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, semester: 5 },

    { code: 'IPEH 308', title: 'Interprofessional Education for Health Care', credits: 1, semester: 6, pre: ['CARD 205', 'RESP 207', 'GITN 206', 'RENR 208'] },
    { code: 'MSYS 302', title: 'Multisystem 1', credits: 7, semester: 6, pre: ['CARD 205', 'RESP 207', 'GITN 206', 'RENR 208'] },
    { code: 'MSYS 304', title: 'Multisystem 2', credits: 7, semester: 6, pre: ['CARD 205', 'RESP 207', 'GITN 206', 'RENR 208'] },
    { code: 'REPG 306', title: 'Research Project', credits: 3, semester: 6, pre: ['CARD 205', 'RESP 207', 'GITN 206', 'RENR 208'] },

    { code: 'OBGY 401', title: 'Obstetrics and Gynecology', credits: 9, semester: 7, pre: ['USRP 301', 'NESC 303', 'MSYS 302', 'MSYS 304', 'REPG 306'] },
    { code: 'PEDT 403', title: 'Pediatrics 1', credits: 9, semester: 7, pre: ['USRP 301', 'NESC 303', 'MSYS 302', 'MSYS 304', 'REPG 306'] },

    { code: 'INTM 404', title: 'Medicine 1', credits: 9, semester: 8, pre: ['USRP 301', 'NESC 303', 'MSYS 302', 'MSYS 304', 'REPG 306'] },
    { code: 'SURG 402', title: 'Surgery 1', credits: 9, semester: 8, pre: ['USRP 301', 'NESC 303', 'MSYS 302', 'MSYS 304', 'REPG 306'] },

    { code: 'FAMI 501', title: 'Family Medicine', credits: 9, semester: 9, pre: ['OBGY 401', 'PEDT 403', 'SURG 402', 'INTM 404'] },
    { code: 'SURG 503', title: 'Surgery 2', credits: 9, semester: 9, pre: ['OBGY 401', 'PEDT 403', 'SURG 402', 'INTM 404'] },

    { code: 'INTM 504', title: 'Medicine 2', credits: 9, semester: 10, pre: ['OBGY 401', 'PEDT 403', 'SURG 402', 'INTM 404'] },
    { code: 'NEPS 502', title: 'Neurology & Psychiatry', credits: 9, semester: 10, pre: ['OBGY 401', 'PEDT 403', 'SURG 402', 'INTM 404'] },

    { code: 'PEDM 601', title: 'Medicine 3 & Pediatrics 2', credits: 9, semester: 11, pre: ['FAMI 501', 'SURG 503', 'NEPS 502', 'INTM 504'] },
    { code: 'SMED 602', title: 'Medicine 4 & Surgery 3', credits: 9, semester: 11, pre: ['FAMI 501', 'SURG 503', 'NEPS 502', 'INTM 504'] },

    { code: 'SUME 603', title: 'Elective 1', credits: 9, semester: 12, pre: ['FAMI 501', 'SURG 503', 'NEPS 502', 'INTM 504'] },
    { code: 'SUME 604', title: 'Elective 2', credits: 9, semester: 12, pre: ['FAMI 501', 'SURG 503', 'NEPS 502', 'INTM 504'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 1 },
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 4, credits: 2 },
    { kind: 'university', semester: 5, credits: 1 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 6, note: 'BAU calls these Student Selected Components.' },
  ],
});
