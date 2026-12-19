import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Nursing, 106 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Health-Sciences/Bachelor/B-Sc-in-Nursing
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. ENGL 001, BLAW 001, ARAB 001 and MCOM 003 fill the ones it calls a requirement.
 * The page lists NURS 226 and 2 university credits outside any semester. The catalogue has them in the first summer, used here.
 * Its university credits add up to 14 of the 16 asked for. The other 2 are in semester 5, where the catalogue has 5 and the page 3.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - NURS 318: NURS 310 is asked for before it, but both are in term 5: taken together
 */
export const nursing = (): Major =>
  compose({
  id: 'nursing',
  name: 'Nursing',
  faculty: 'health',
  credits: 106,
  semesters: 8,
  summers: [3, 6],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Major electives' },
  courses: [
    { code: 'BCHM 215', title: 'Biochemistry', credits: 3, semester: 1, unsure: true },
    { code: 'NURS 207', title: 'Nursing Fundamentals and Professional Ethics', credits: 3, semester: 1, unsure: true },
    { code: 'NURS 209', title: 'Nursing Fundamentals: Practice', credits: 2, semester: 1, co: ['NURS 207'] },
    { code: 'NURS 215', title: 'Anatomy and Physiology for Nurses', credits: 3, semester: 1, unsure: true },
    { code: 'PATH 203', title: 'Pathophysiology', credits: 3, semester: 1, co: ['NURS 215'] },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },

    { code: 'BIOL 226', title: 'Microbiology', credits: 3, semester: 2, unsure: true },
    { code: 'NURS 216', title: 'Adult Health Nursing I: Theory', credits: 3, semester: 2, pre: ['NURS 207'] },
    { code: 'NURS 218', title: 'Adult Health Nursing I: Practice', credits: 2, semester: 2, co: ['NURS 216'] },
    { code: 'NURS 220', title: 'Health Assessment Across the Life Span', credits: 2, semester: 2, unsure: true },
    { code: 'NURS 222', title: 'Emergency Care Nursing: Theory', credits: 3, semester: 2, pre: ['NURS 207'] },
    { code: 'NURS 224', title: 'Pharmacology for Nurses', credits: 3, semester: 2, pre: ['PATH 203'] },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'NURS 226', title: 'Emergency Care Nursing: Practice', credits: 2, semester: 3, pre: ['NURS 222'] },

    { code: 'HESC 301', title: 'Psychosocial Aspects of Health and Illness', credits: 2, semester: 4, unsure: true },
    { code: 'NURS 307', title: 'Adult Health Nursing II: Theory', credits: 3, semester: 4, pre: ['NURS 216'] },
    { code: 'NURS 309', title: 'Adult Health Nursing II: Practice', credits: 2, semester: 4, co: ['NURS 307'] },
    { code: 'NURS 319', title: 'Critical Care Nursing: Theory', credits: 3, semester: 4, pre: ['NURS 207'] },
    { code: 'NURS 321', title: 'Critical Care Nursing: Practice', credits: 2, semester: 4, co: ['NURS 319'] },
    { code: 'MCOM 003', title: 'Communication Skills', credits: 2, semester: 4, unsure: true },

    { code: 'HESC 302', title: 'Research and Evidence Based Practice', credits: 2, semester: 5, unsure: true },
    { code: 'NURS 310', title: 'Adult Health Nursing III: Theory', credits: 3, semester: 5, pre: ['NURS 307'] },
    { code: 'NURS 318', title: 'Pediatric Health Nursing: Theory', credits: 3, semester: 5, co: ['NURS 310'] },
    { code: 'NURS 320', title: 'Pediatric Health Nursing: Practice', credits: 2, semester: 5, co: ['NURS 318'] },
    { code: 'NURS 324', title: 'Adult Health Nursing III: Practice', credits: 2, semester: 5, co: ['NURS 310'] },

    { code: 'NURS 322', title: 'Nursing Practicum I', credits: 4, semester: 6, pre: ['NURS 310', 'NURS 319'] },

    { code: 'COMM 201', title: 'Epidemiology and Biostatistics', credits: 3, semester: 7, unsure: true },
    { code: 'NURS 405', title: 'Obstetric and Gynecological Health Nursing: Theory', credits: 2, semester: 7, co: ['NURS 310'] },
    { code: 'NURS 407', title: 'Obstetric and Gynecological Health Nursing: Practice', credits: 2, semester: 7, co: ['NURS 405'] },
    { code: 'NURS 409', title: 'Mental Health and Illness Across the Life Span', credits: 1, semester: 7, unsure: true },
    { code: 'NURS 419', title: 'Psychiatric and Mental Health Nursing', credits: 3, semester: 7, unsure: true },

    { code: 'IPEH 512', title: 'Interprofessional Education for Health Care', credits: 1, semester: 8, unsure: true },
    { code: 'NURS 406', title: 'Community and Gerontological Health Nursing: Theory', credits: 3, semester: 8, pre: ['NURS 310', 'NURS 318', 'NURS 405'] },
    { code: 'NURS 408', title: 'Community and Gerontological Health Nursing: Practice', credits: 2, semester: 8, co: ['NURS 406'] },
    { code: 'NURS 410', title: 'Leadership and Management in Nursing', credits: 3, semester: 8, pre: ['NURS 310'] },
    { code: 'NURS 416', title: 'Practicum II and Independent Project', credits: 4, semester: 8, pre: ['NURS 322'] },

    { code: 'NURS 211', title: 'Therapeutic Nutrition', credits: 2, unsure: true },
    { code: 'NURS 212', title: 'Health Concepts', credits: 2, unsure: true },
    { code: 'NURS 213', title: 'Community Health', credits: 2, unsure: true },
    { code: 'NURS 240', title: 'Medical Terminology in Nursing: Theory', credits: 2, unsure: true },
    { code: 'NURS 313', title: 'Infection Control', credits: 2, unsure: true },
    { code: 'NURS 317', title: 'Change in Health Care', credits: 2, unsure: true },
    { code: 'NURS 330', title: 'Fundamentals of Oncology', credits: 2, unsure: true },
    { code: 'NURS 412', title: 'Palliative Care', credits: 2, unsure: true },
    { code: 'NURS 414', title: 'Health Informatics', credits: 2, unsure: true },
    { code: 'NURS 415', title: 'Health Education', credits: 2, unsure: true },
    { code: 'NURS 417', title: 'Quality Control', credits: 2, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 2 },
    { kind: 'university', semester: 4, credits: 1 },
    { kind: 'university', semester: 5, credits: 1 },
    { kind: 'elective', semester: 5, credits: 4 },
    { kind: 'university', semester: 7, credits: 5 },
    { kind: 'elective', semester: 8, credits: 2 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 9 },
  ],
});
