import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Nutrition and Dietetics, 101 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Health-Sciences/Bachelor/B-Sc-in-Nutrition-and-Dietetics
 * - prerequisites: each course's own page, else the catalogue 2020-2021
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 * 
 * The page only says how many university credits each semester has. ENGL 001, BLAW 001, ARAB 001 and MCOM 003 fill the ones it calls a requirement.
 * The page's university credits add up to 18 instead of 16, with 20 credits in semester 5. The catalogue's split is used: it adds up to 101.
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - NUTR 314: any of NUTR 002, NUTR 413. NUTR 413 is used
 */
export const nutrition = (): Major =>
  compose({
  id: 'nutrition',
  name: 'Nutrition and Dietetics',
  faculty: 'health',
  credits: 101,
  semesters: 6,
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

    { code: 'BCHM 215', title: 'Biochemistry', credits: 3, semester: 2, unsure: true },
    { code: 'BIOL 226', title: 'Microbiology', credits: 3, semester: 2, unsure: true },
    { code: 'HESC 202', title: 'Healthcare Profession and Bioethics', credits: 1, semester: 2, unsure: true },
    { code: 'NUTR 212', title: 'Basic Nutrition', credits: 3, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'HESC 301', title: 'Psychosocial Aspects of Health and Illness', credits: 2, semester: 3, unsure: true },
    { code: 'NUTR 313', title: 'Food Chemistry', credits: 3, semester: 3, pre: ['CHEM 215'] },
    { code: 'NUTR 315', title: 'Human Nutrition & Metabolism', credits: 3, semester: 3, pre: ['BCHM 215', 'NUTR 212'] },
    { code: 'NUTR 319', title: 'Meal and Diet Planning', credits: 3, semester: 3, pre: ['NUTR 212'] },
    { code: 'NUTR 322', title: 'Assessment of Nutritional Status', credits: 3, semester: 3, pre: ['NUTR 212'] },
    { code: 'MCOM 003', title: 'Communication Skills', credits: 2, semester: 3, unsure: true },

    { code: 'HESC 302', title: 'Research and Evidence Based Practice', credits: 2, semester: 4, unsure: true },
    { code: 'NUTR 309', title: 'Food Technology', credits: 3, semester: 4, unsure: true },
    { code: 'NUTR 310', title: 'Nutrition in the Life Span', credits: 3, semester: 4, pre: ['NUTR 212'] },
    { code: 'NUTR 318', title: 'Nutrition Education', credits: 2, semester: 4, pre: ['NUTR 212'] },
    { code: 'NUTR 320', title: 'Therapeutic Nutrition', credits: 3, semester: 4, pre: ['NUTR 315', 'NUTR 319'] },

    { code: 'NUTR 317', title: 'Malnutrition & Nutrition Intervention', credits: 3, semester: 5, pre: ['NUTR 310', 'NUTR 315'] },
    { code: 'NUTR 409', title: 'Therapeutic Nutrition (II)', credits: 3, semester: 5, pre: ['NUTR 320'] },
    { code: 'NUTR 411', title: 'Sports Nutrition', credits: 3, semester: 5, pre: ['NUTR 315'] },
    { code: 'NUTR 413', title: 'Food Safety and Hygiene', credits: 3, semester: 5, asks: 'senior standing' },
    { code: 'NUTR 415', title: 'Nutrition and Non-Communicable Diseases', credits: 2, semester: 5, pre: ['NUTR 315'] },
    { code: 'NUTR 417', title: 'Food Service Management', credits: 3, semester: 5, asks: 'senior standing' },

    { code: 'IPEH 512', title: 'Interprofessional Education for Health Care', credits: 1, semester: 6, unsure: true },
    { code: 'NUTR 402', title: 'Community Nutrition', credits: 3, semester: 6, pre: ['NUTR 310', 'NUTR 322'] },
    { code: 'NUTR 406', title: 'Research Project', credits: 2, semester: 6, pre: ['NUTR 310', 'NUTR 322'] },
    { code: 'NUTR 408', title: 'Special Topics in Nutrition', credits: 2, semester: 6, pre: ['NUTR 320'] },
    { code: 'NUTR 410', title: 'Therapeutic Nutrition Practicum', credits: 2, semester: 6, pre: ['NUTR 409'] },

    { code: 'NURS 212', title: 'Health Concepts', credits: 2, unsure: true },
    { code: 'NURS 213', title: 'Community Health', credits: 2, unsure: true },
    { code: 'NURS 330', title: 'Fundamentals of Oncology', credits: 2, unsure: true },
    { code: 'NURS 414', title: 'Health Informatics', credits: 2, unsure: true },
    { code: 'NURS 415', title: 'Health Education', credits: 2, unsure: true },
    { code: 'NUTR 314', title: 'Food Laws and Regulations', credits: 2, pre: ['NUTR 413'] },
    { code: 'NUTR 321', title: 'Breastfeeding Basics', credits: 2, unsure: true },
    { code: 'NUTR 331', title: 'Macro and Micro Minerals in Human Health', credits: 2, unsure: true },
    { code: 'NUTR 332', title: 'Food Additives', credits: 2, unsure: true },
    { code: 'NUTR 333', title: 'Principles of Healthy Cooking', credits: 2, unsure: true },
    { code: 'NUTR 420', title: 'Drug & Nutrient Interaction', credits: 2, pre: ['NUTR 315'] },
    { code: 'NUTR 422', title: 'Dietary Analysis Simulations', credits: 2, pre: ['NUTR 319'] },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 4 },
    { kind: 'university', semester: 3, credits: 1 },
    { kind: 'university', semester: 4, credits: 4 },
    { kind: 'elective', semester: 6, credits: 6 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 9 },
  ],
});
