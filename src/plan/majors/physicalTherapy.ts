import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Physical Therapy, 130 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Health-Sciences/Bachelor/B-Sc-in-Physical-Therapy
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. ENGL 001, BLAW 001, ARAB 001 and MCOM 003 fill the ones it calls a requirement.
 * PATH 203 asks for NURS 215, the nursing anatomy course. This plan has its own (ANAT 203, PHYL 205), so it is left out.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - PATH 203 asks for NURS 215, not in the plan
 * - PHTH 319: the 2020-2021 catalogue asks for ANAT 203, its own page for ANAT 203 and ANAT 204. Its page is used
 * - PHTH 314: the 2020-2021 catalogue asks for ANAT 203 and PHYL 205, its own page for ANAT 203 and PHYL 211. Its page is used
 * - PHTH 314 asks for PHYL 211, not in the plan
 * - PHTH 316: the 2020-2021 catalogue asks for ANAT 203 and ANAT 204, its own page for ANAT 203 and ANAT 204 and PHYL 205. Its page is used
 * - PHTH 250: the 2020-2021 catalogue asks for PHTH 211, its own page for PHTH 211 and PHTH 213. Its page is used
 */
export const physicalTherapy = (): Major =>
  compose({
  id: 'physical-therapy',
  name: 'Physical Therapy',
  faculty: 'health',
  credits: 130,
  semesters: 8,
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Major electives' },
  courses: [
    { code: 'ANAT 203', title: 'Anatomy I', credits: 3, semester: 1, unsure: true },
    { code: 'ANAT 205', title: 'Anatomy I Laboratory', credits: 1, semester: 1, unsure: true },
    { code: 'BCHM 215', title: 'Biochemistry', credits: 3, semester: 1, unsure: true },
    { code: 'HESC 301', title: 'Psychosocial Aspects of Health and Illness', credits: 2, semester: 1, unsure: true },
    { code: 'PHTH 211', title: 'Ethics and Professionalism in Physical Therapy', credits: 3, semester: 1, unsure: true },
    { code: 'PHTH 213', title: 'Health Promotion and Wellness', credits: 2, semester: 1, unsure: true },
    { code: 'PHYL 205', title: 'Physiology', credits: 2, semester: 1, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 1 },

    { code: 'ANAT 204', title: 'Anatomy II', credits: 3, semester: 2, unsure: true },
    { code: 'ANAT 206', title: 'Anatomy II Laboratory', credits: 1, semester: 2, unsure: true },
    { code: 'MICA 210', title: 'Histology', credits: 1, semester: 2, unsure: true },
    { code: 'PHTH 208', title: 'Physical Therapy Intervention I', credits: 3, semester: 2, unsure: true },
    { code: 'PHTH 218', title: 'Physical Therapy Intervention I Laboratory', credits: 1, semester: 2, unsure: true },
    { code: 'PHYL 206', title: 'Neurophysiology', credits: 2, semester: 2, unsure: true },
    { code: 'PHYS 218', title: 'Biophysics', credits: 2, semester: 2, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'COMM 201', title: 'Epidemiology and Biostatistics', credits: 3, semester: 3, unsure: true },
    { code: 'PATH 203', title: 'Pathophysiology', credits: 3, semester: 3, asks: 'NURS 215' },
    { code: 'PHTH 215', title: 'Kinesiology and Biomechanics', credits: 3, semester: 3, unsure: true },
    { code: 'PHTH 217', title: 'Assessment in Physical Therapy', credits: 3, semester: 3, unsure: true },
    { code: 'PHTH 219', title: 'Pharmacology in Physical Therapy', credits: 2, semester: 3, unsure: true },
    { code: 'PHTH 227', title: 'Assessment in Physical Therapy Laboratory', credits: 1, semester: 3, unsure: true },
    { code: 'MCOM 003', title: 'Communication Skills', credits: 2, semester: 3, unsure: true },

    { code: 'HESC 302', title: 'Research and Evidence Based Practice', credits: 2, semester: 4, unsure: true },
    { code: 'PHTH 212', title: 'Physical Therapy Intervention II', credits: 3, semester: 4, unsure: true },
    { code: 'PHTH 214', title: 'Musculoskeletal Physical Therapy I', credits: 3, semester: 4, pre: ['ANAT 203'] },
    { code: 'PHTH 216', title: 'Neuromuscular Physical Therapy I', credits: 3, semester: 4, pre: ['ANAT 204'] },
    { code: 'PHTH 222', title: 'Physical Therapy Intervention II Laboratory', credits: 1, semester: 4, unsure: true },
    { code: 'PHTH 224', title: 'Musculoskeletal Physical Therapy I Laboratory', credits: 1, semester: 4, unsure: true },
    { code: 'PHTH 226', title: 'Neuromuscular Physical Therapy I Laboratory', credits: 1, semester: 4, unsure: true },

    { code: 'PHTH 315', title: 'Musculoskeletal Physical Therapy II', credits: 3, semester: 5, pre: ['ANAT 204'] },
    { code: 'PHTH 317', title: 'Neuromuscular PT II', credits: 3, semester: 5, pre: ['ANAT 204'] },
    { code: 'PHTH 319', title: 'Imaging and Diagnostics in Physical Therapy', credits: 2, semester: 5, pre: ['ANAT 203', 'ANAT 204'] },
    { code: 'PHTH 325', title: 'Musculoskeletal Physical Therapy II Laboratory', credits: 1, semester: 5, unsure: true },
    { code: 'PHTH 327', title: 'Neuromuscular Physical Therapy II Laboratory', credits: 1, semester: 5, unsure: true },
    { code: 'PHTH 335', title: 'MUSCULOSKELETAL PT Practice I', credits: 3, semester: 5, pre: ['PHTH 211'] },
    { code: 'PHTH 337', title: 'Neuromuscular Physical Therapy Practice I', credits: 3, semester: 5, pre: ['PHTH 211'] },

    { code: 'PHTH 314', title: 'Cardiopulmonary Physical Therapy', credits: 3, semester: 6, pre: ['ANAT 203'], asks: 'PHYL 211' },
    { code: 'PHTH 316', title: 'Medical Surgical PT', credits: 3, semester: 6, pre: ['ANAT 203', 'ANAT 204', 'PHYL 205'] },
    { code: 'PHTH 324', title: 'Cardiopulmonary Physical Therapy Laboratory', credits: 1, semester: 6, unsure: true },
    { code: 'PHTH 336', title: 'Musculoskeletal Physical Therapy Practice II', credits: 3, semester: 6, pre: ['PHTH 211'] },
    { code: 'PHTH 338', title: 'Neuromuscular Physical Therapy Practice II', credits: 3, semester: 6, pre: ['PHTH 211'] },

    { code: 'PHTH 413', title: 'Pediatric Physical Therapy', credits: 3, semester: 7, pre: ['ANAT 203', 'ANAT 204'] },
    { code: 'PHTH 415', title: 'Geriatric Physical Therapy', credits: 3, semester: 7, pre: ['ANAT 203', 'PHYL 205'] },
    { code: 'PHTH 423', title: 'Pediatric Physical Therapy Laboratory', credits: 1, semester: 7, unsure: true },
    { code: 'PHTH 431', title: 'Cardiopulmonary Physical Therapy Practice', credits: 2, semester: 7, pre: ['PHTH 211'] },
    { code: 'PHTH 433', title: 'Medical Surgical Physical Therapy Practice', credits: 2, semester: 7, pre: ['PHTH 211'] },

    { code: 'IPEH 512', title: 'Interprofessional Education for Health Care', credits: 1, semester: 8, unsure: true },
    { code: 'PHTH 432', title: 'Pediatric Physical Therapy Practice', credits: 2, semester: 8, pre: ['PHTH 211'] },
    { code: 'PHTH 434', title: 'Geriatric Physical Therapy Practice', credits: 2, semester: 8, pre: ['PHTH 211'] },
    { code: 'PHTH 436', title: 'Research Project', credits: 2, semester: 8, pre: ['PHTH 211'] },

    { code: 'PHTH 250', title: 'Health Promotion and Wellness Practice', credits: 3, pre: ['PHTH 211', 'PHTH 213'] },
    { code: 'PHTH 252', title: 'Manual Therapy Practice', credits: 3, pre: ['PHTH 211'] },
    { code: 'PHTH 450', title: 'Functional Taping Practice', credits: 3, pre: ['PHTH 211'] },
    { code: 'PHTH 451', title: "Practice of Physical Therapy in Women's Health", credits: 3, pre: ['PHTH 211'] },
    { code: 'PHTH 452', title: 'Vestibular and Balance Rehabilitation Practice', credits: 3, pre: ['PHTH 211'] },
    { code: 'PHTH 453', title: 'Current Practices in Physical Therapy Care', credits: 3, pre: ['PHTH 211'] },
    { code: 'PHTH 455', title: 'Evidence Based Inquiry in Physical Therapy', credits: 3, pre: ['PHTH 211'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'elective', semester: 4, credits: 3 },
    { kind: 'university', semester: 5, credits: 2 },
    { kind: 'university', semester: 6, credits: 5 },
    { kind: 'university', semester: 7, credits: 2 },
    { kind: 'elective', semester: 7, credits: 3 },
    { kind: 'elective', semester: 8, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 9 },
  ],
});
