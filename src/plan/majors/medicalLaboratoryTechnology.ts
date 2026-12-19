import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Medical Laboratory Technology, 100 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Health-Sciences/Bachelor/B-Sc-in-Medical-Laboratory-Technology
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. ENGL 001, BLAW 001, ARAB 001 and MCOM 003 fill the ones it calls a requirement.
 * The page lists 6 university and 6 major elective credits outside any semester. The catalogue has them in two summers, used here.
 */
export const medicalLaboratoryTechnology = (): Major =>
  compose({
  id: 'medical-laboratory-technology',
  name: 'Medical Laboratory Technology',
  faculty: 'health',
  credits: 100,
  semesters: 8,
  summers: [3, 6],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Major electives' },
  courses: [
    { code: 'BIOL 223', title: 'Basic Biology', credits: 3, semester: 1, unsure: true },
    { code: 'CHEM 213', title: 'General Chemistry', credits: 3, semester: 1, unsure: true },
    { code: 'CHEM 215', title: 'Organic Chemistry', credits: 3, semester: 1, unsure: true },
    { code: 'COMM 201', title: 'Epidemiology and Biostatistics', credits: 3, semester: 1, unsure: true },
    { code: 'HESC 201', title: 'Human Anatomy and Physiology', credits: 3, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 1 },

    { code: 'BCHM 215', title: 'Biochemistry', credits: 3, semester: 2, unsure: true },
    { code: 'BIOL 226', title: 'Microbiology', credits: 3, semester: 2, unsure: true },
    { code: 'HESC 202', title: 'Healthcare Profession and Bioethics', credits: 1, semester: 2, unsure: true },
    { code: 'MELS 202', title: 'Evidence-Based Laboratory Research', credits: 1, semester: 2, unsure: true },
    { code: 'MELS 204', title: 'Principles of Medical Laboratory Sciences', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },

    { code: 'MELS 301', title: 'Virology and Mycology', credits: 3, semester: 4, pre: ['BIOL 226'] },
    { code: 'MELS 303', title: 'Medical Parasitology', credits: 3, semester: 4, pre: ['BIOL 226'] },
    { code: 'MELS 305', title: 'Clinical Laboratory Hematology', credits: 3, semester: 4, unsure: true },
    { code: 'MELS 307', title: 'Clinical Laboratory Immunology', credits: 3, semester: 4, unsure: true },
    { code: 'MELS 309', title: 'Quality Control and Laboratory Management', credits: 3, semester: 4, unsure: true },
    { code: 'MCOM 003', title: 'Communication Skills', credits: 2, semester: 4, unsure: true },

    { code: 'MELS 302', title: 'Toxicology for Medical Laboratory', credits: 3, semester: 5, unsure: true },
    { code: 'MELS 304', title: 'Clinical Chemistry', credits: 3, semester: 5, pre: ['BCHM 215'] },
    { code: 'MELS 306', title: 'Blood Banking and Transfusion Medicine', credits: 3, semester: 5, pre: ['MELS 305'] },
    { code: 'MELS 308', title: 'Clinical Laboratory Bacteriology', credits: 3, semester: 5, pre: ['BIOL 226'] },

    { code: 'MELS 401', title: 'Genetics and Molecular Biology', credits: 3, semester: 7, unsure: true },
    { code: 'MELS 403', title: 'Histopathology', credits: 3, semester: 7, unsure: true },
    { code: 'MELS 405', title: 'Clinical Rotations I', credits: 4, semester: 7, unsure: true },

    { code: 'IPEH 512', title: 'Interprofessional Education for Health Care', credits: 1, semester: 8, unsure: true },
    { code: 'MELS 402', title: 'Diagnostic Laboratory Procedures', credits: 3, semester: 8, unsure: true },
    { code: 'MELS 404', title: 'Laboratory Body Fluid Analysis', credits: 3, semester: 8, unsure: true },
    { code: 'MELS 406', title: 'Clinical Rotations II', credits: 4, semester: 8, pre: ['MELS 405'] },
    { code: 'MELS 408', title: 'Clinical Seminar', credits: 1, semester: 8, unsure: true },

    { code: 'MELS 220', title: 'Essential Biotechniques for Medical Laboratory', credits: 2, unsure: true },
    { code: 'MELS 222', title: 'Food Borne Diseases', credits: 2, unsure: true },
    { code: 'MELS 314', title: 'Biotechnology for Medical Laboratory Sciences', credits: 3, unsure: true },
    { code: 'MELS 315', title: 'Cancer Biology', credits: 3, pre: ['MELS 307'] },
    { code: 'MELS 411', title: 'Forensic Bioscience and Criminology', credits: 3, unsure: true },
    { code: 'MELS 412', title: 'Infection Control and Management', credits: 3, unsure: true },
    { code: 'MELS 414', title: 'STEM Cell Biology', credits: 3, unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 3, credits: 4 },
    { kind: 'elective', semester: 3, credits: 3 },
    { kind: 'university', semester: 5, credits: 3 },
    { kind: 'university', semester: 6, credits: 2 },
    { kind: 'elective', semester: 6, credits: 3 },
    { kind: 'elective', semester: 7, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 9 },
  ],
});
