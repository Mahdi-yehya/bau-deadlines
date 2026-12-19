import type { Major } from '../types';
import { compose } from './compose.ts';
import { universityRequirements } from './universityRequirements.ts';

/**
 * Pharmacy, 180 credits. Copied from BAU on 19 Dec 2026.
 * - courses and semesters: bau.edu.lb/Program/Pharmacy
 * - prerequisites, and which summer each practice experience is in: catalogue 2020-2021
 * - 12 to 18 credits a semester, 9 in summer: Rules and Regulations, catalogue 2020-2021
 *
 * Where BAU's pages disagree, or ask for something the plan doesn't have in time:
 * - PHAR 461: the 2020-2021 catalogue asks for PHAR 272, its own page for PHAR 375. Its page is used
 * - PHAR 471: the 2020-2021 catalogue asks for PHAR 273 and PHAR 360, its own page for PHAR 282. Its page is used
 * - PHAR 564 asks for PHAR 435, not in the plan
 * - PHAR 591: the 2020-2021 catalogue asks for PHAR 362 and PHAR 584, its own page for PHAR 472 and PHAR 362. Its page is used
 * - PHAR 599: any of PHAR 464, PHAR 474. PHAR 464 is used
 */
export const pharmacy = (): Major =>
  compose({
  id: 'pharmacy',
  name: 'Pharmacy',
  faculty: 'pharmacy',
  credits: 180,
  semesters: 14,
  summers: [3, 6, 9, 12],
  minCredits: 12,
  maxCredits: 18,
  checked: '19 Dec 2026',
  electives: { name: 'Faculty electives' },
  courses: [
    { code: 'PHAR 250', title: 'Pharmaceutical Physical Chemistry', credits: 2, semester: 1, unsure: true },
    { code: 'PHAR 251', title: 'Natural Medicine and Nutritional Supplements', credits: 3, semester: 1, unsure: true },
    { code: 'PHAR 252', title: 'Pharmaceutical Organic Chemistry I', credits: 3, semester: 1, unsure: true },
    { code: 'PHAR 253', title: 'Human Biology', credits: 2, semester: 1, unsure: true },
    { code: 'PHAR 254', title: 'Anatomy and Histology', credits: 3, semester: 1, unsure: true },
    { code: 'PHAR 255', title: 'Communication Skills in Pharmacy Practice', credits: 2, semester: 1, unsure: true },
    { code: 'ENGL 001', title: 'General English', credits: 2, semester: 1 },

    { code: 'PHAR 260', title: 'Pharmaceutical Analytical Chemistry I', credits: 3, semester: 2, pre: ['PHAR 250'] },
    { code: 'PHAR 261', title: 'Natural Therapies I', credits: 3, semester: 2, pre: ['PHAR 251'] },
    { code: 'PHAR 262', title: 'Pharmaceutical Organic Chemistry II', credits: 3, semester: 2, pre: ['PHAR 252'] },
    { code: 'PHAR 263', title: 'Physiology I', credits: 2, semester: 2, unsure: true },
    { code: 'PHAR 264', title: 'Orientation to Pharmacy Practice', credits: 2, semester: 2, unsure: true },
    { code: 'PHAR 265', title: 'Pharmacy Practice Management', credits: 1, semester: 2, unsure: true },
    { code: 'ARAB 001', title: 'Arabic Language', credits: 2, semester: 2 },
    { code: 'BLAW 001', title: 'Human Rights', credits: 1, semester: 2 },

    { code: 'PHAR 266', title: 'Pharmacy Practice Experience I', credits: 4, semester: 3, pre: ['PHAR 265'] },

    { code: 'PHAR 270', title: 'Pharmaceutical Analytical Chemistry II', credits: 3, semester: 4, pre: ['PHAR 260'] },
    { code: 'PHAR 271', title: 'Pharmaceutical Dosage Forms I', credits: 2, semester: 4, pre: ['PHAR 264'] },
    { code: 'PHAR 272', title: 'Natural Therapies II', credits: 3, semester: 4, pre: ['PHAR 261'] },
    { code: 'PHAR 273', title: 'Pharmaceutical Organic Chemistry III', credits: 3, semester: 4, pre: ['PHAR 262'] },
    { code: 'PHAR 274', title: 'Physiology II', credits: 2, semester: 4, pre: ['PHAR 263'] },
    { code: 'PHAR 275', title: 'Pharmacy Practice I', credits: 2, semester: 4, pre: ['PHAR 255'] },

    { code: 'PHAR 280', title: 'Pharmaceutical Analytical Chemistry III', credits: 2, semester: 5, pre: ['PHAR 270'] },
    { code: 'PHAR 281', title: 'Physical Pharmacy and Product Stability', credits: 3, semester: 5, pre: ['PHAR 271'] },
    { code: 'PHAR 282', title: 'Modern Separation and Isolation Techniques', credits: 2, semester: 5, pre: ['PHAR 272'] },
    { code: 'PHAR 283', title: 'Pharmaceutical Microbiology I', credits: 3, semester: 5, unsure: true },
    { code: 'PHAR 284', title: 'Biochemistry', credits: 3, semester: 5, pre: ['PHAR 273'] },
    { code: 'PHAR 285', title: 'Pharmacy Practice II', credits: 2, semester: 5, unsure: true },

    { code: 'PHAR 286', title: 'Pharmacy Practice Experience II', credits: 4, semester: 6, pre: ['PHAR 272', 'PHAR 285'] },

    { code: 'PHAR 360', title: 'Pharmaceutical Analysis', credits: 2, semester: 7, pre: ['PHAR 280'] },
    { code: 'PHAR 361', title: 'Pharmaceutical Dosage Forms II', credits: 3, semester: 7, pre: ['PHAR 281'] },
    { code: 'PHAR 362', title: 'Pharmaceutical Microbiology II', credits: 3, semester: 7, pre: ['PHAR 283'] },
    { code: 'PHAR 363', title: 'Medicinal Chemistry I', credits: 3, semester: 7, pre: ['PHAR 273'] },
    { code: 'PHAR 364', title: 'Laboratory Data', credits: 2, semester: 7, pre: ['PHAR 284'] },
    { code: 'PHAR 365', title: 'Fundamentals of Pharmacology', credits: 3, semester: 7, pre: ['PHAR 274'] },
    { code: 'PHAR 366', title: 'Pharmacy Practice III', credits: 2, semester: 7, co: ['PHAR 365'] },

    { code: 'PHAR 370', title: 'Drug Delivery Systems', credits: 3, semester: 8, pre: ['PHAR 361'] },
    { code: 'PHAR 371', title: 'Medical Microbiology', credits: 2, semester: 8, pre: ['PHAR 362'] },
    { code: 'PHAR 372', title: 'Medicinal Chemistry II', credits: 3, semester: 8, pre: ['PHAR 363'] },
    { code: 'PHAR 373', title: 'Pharmacology I', credits: 1, semester: 8, pre: ['PHAR 365'] },
    { code: 'PHAR 374', title: 'Pharmacotherapeutics I', credits: 2, semester: 8, co: ['PHAR 373'] },
    { code: 'PHAR 375', title: 'Pharmacy Practice IV', credits: 2, semester: 8, pre: ['PHAR 366'] },
    { code: 'PHAR 376', title: 'Integrated Case-Based Learning I (ICBL I)', credits: 2, semester: 8, pre: ['PHAR 275'], co: ['PHAR 374'] },

    { code: 'PHAR 380', title: 'Pharmacy Practice Experience III', credits: 4, semester: 9, pre: ['PHAR 375', 'PHAR 376'] },

    { code: 'PHAR 460', title: 'Biopharmaceutics and Pharmacokinetics', credits: 3, semester: 10, pre: ['PHAR 281'] },
    { code: 'PHAR 461', title: 'Recent Approaches in Phytotherapy', credits: 2, semester: 10, pre: ['PHAR 375'] },
    { code: 'PHAR 462', title: 'Medicinal Chemistry III', credits: 3, semester: 10, pre: ['PHAR 363'] },
    { code: 'PHAR 463', title: 'Pharmacology II', credits: 1, semester: 10, pre: ['PHAR 365'] },
    { code: 'PHAR 464', title: 'Pharmacotherapeutics II', credits: 2, semester: 10, co: ['PHAR 463'] },
    { code: 'PHAR 465', title: 'Pharmacy Practice V', credits: 2, semester: 10, pre: ['PHAR 285'] },
    { code: 'PHAR 466', title: 'Integrated Case-Based Learning II (ICBL II)', credits: 2, semester: 10, pre: ['PHAR 376'], co: ['PHAR 464'] },

    { code: 'PHAR 470', title: 'Pharmaceutical Manufacturing', credits: 3, semester: 11, pre: ['PHAR 361'] },
    { code: 'PHAR 471', title: 'Phytochemistry', credits: 3, semester: 11, pre: ['PHAR 282'] },
    { code: 'PHAR 472', title: 'Pharmacology III', credits: 1, semester: 11, pre: ['PHAR 365'] },
    { code: 'PHAR 473', title: 'Pharmacotherapeutics III', credits: 2, semester: 11, pre: ['PHAR 371'], co: ['PHAR 472'] },
    { code: 'PHAR 474', title: 'Pharmacotherapeutics IV', credits: 2, semester: 11, co: ['PHAR 472'] },
    { code: 'PHAR 475', title: 'Pharmacy Practice VI', credits: 2, semester: 11, pre: ['PHAR 376'] },
    { code: 'PHAR 476', title: 'Integrated Case-Based Learning III (ICBL III)', credits: 2, semester: 11, pre: ['PHAR 375', 'PHAR 376'], co: ['PHAR 473', 'PHAR 474'] },

    { code: 'PHAR 480', title: 'Pharmacy Practice Experience IV', credits: 4, semester: 12, pre: ['PHAR 475'] },

    { code: 'PHAR 547', title: 'Pharmacology IV', credits: 1, semester: 13, pre: ['PHAR 365'] },
    { code: 'PHAR 548', title: 'Pharmacotherapeutics V', credits: 2, semester: 13, co: ['PHAR 547'] },
    { code: 'PHAR 583', title: 'Toxicology', credits: 2, semester: 13, pre: ['PHAR 463'] },
    { code: 'PHAR 584', title: 'Pharmacology V', credits: 1, semester: 13, pre: ['PHAR 365'] },
    { code: 'PHAR 585', title: 'Pharmacotherapeutics VI', credits: 2, semester: 13, co: ['PHAR 584'] },

    { code: 'PHAR 549', title: 'Public Health', credits: 1, semester: 14, pre: ['PHAR 371'] },
    { code: 'PHAR 577', title: 'Pharmacy Practice Experience V', credits: 6, semester: 14, pre: ['PHAR 466', 'PHAR 476', 'PHAR 480'], co: ['PHAR 579', 'PHAR 549'] },
    { code: 'PHAR 578', title: 'Pharmacy Practice Experience VI', credits: 6, semester: 14, pre: ['PHAR 466', 'PHAR 476', 'PHAR 480'], co: ['PHAR 579', 'PHAR 549'] },
    { code: 'PHAR 579', title: 'Pharmaceutical Legislations', credits: 1, semester: 14, unsure: true },
    { code: 'PHAR 586', title: 'Inter-Professional Education', credits: 2, semester: 14, pre: ['PHAR 476'] },

    { code: 'PHAR 564', title: 'Supportive Care for Patients with Chronic Kidney Disease', credits: 1, asks: 'PHAR 435' },
    { code: 'PHAR 565', title: 'Pharmacovigilance', credits: 1, unsure: true },
    { code: 'PHAR 566', title: 'Pharmaceutical Regulatory Affairs', credits: 1, unsure: true },
    { code: 'PHAR 567', title: 'Medication Use in Geriatric Patients', credits: 1, unsure: true },
    { code: 'PHAR 568', title: 'Medication Use in Pediatric', credits: 1, unsure: true },
    { code: 'PHAR 569', title: 'Medication Use in Pregnancy', credits: 1, unsure: true },
    { code: 'PHAR 570', title: 'Substance Related Disorders', credits: 1, unsure: true },
    { code: 'PHAR 571', title: 'Childhood Disorders', credits: 1, unsure: true },
    { code: 'PHAR 573', title: 'Critical Care Management', credits: 1, unsure: true },
    { code: 'PHAR 587', title: 'Anticoagulation Therapy Management', credits: 1, pre: ['PHAR 464'] },
    { code: 'PHAR 588', title: 'Pain Management', credits: 1, pre: ['PHAR 548'] },
    { code: 'PHAR 589', title: 'Oncology Supportive Care', credits: 1, pre: ['PHAR 462'] },
    { code: 'PHAR 590', title: 'Clinical Nutrition', credits: 1, pre: ['PHAR 461'] },
    { code: 'PHAR 591', title: 'Selected Autoimmune Disorders', credits: 2, pre: ['PHAR 472', 'PHAR 362'], co: ['PHAR 584'] },
    { code: 'PHAR 592', title: 'Clinical Pharmacokinetics', credits: 1, pre: ['PHAR 460'] },
    { code: 'PHAR 593', title: 'Hospital Pharmacy', credits: 1, pre: ['PHAR 465'] },
    { code: 'PHAR 594', title: 'Principles of Pharmacoeconomics', credits: 1, pre: ['PHAR 275', 'PHAR 465'] },
    { code: 'PHAR 595', title: 'Pharmaceutical Layout', credits: 1, pre: ['PHAR 470'] },
    { code: 'PHAR 596', title: 'Cosme-Pharmaceuticals', credits: 1, pre: ['PHAR 361'] },
    { code: 'PHAR 597', title: 'Natural Dietary Supplements and Health Products', credits: 1, pre: ['PHAR 272'] },
    { code: 'PHAR 598', title: 'Pharmaceutical Marketing', credits: 1, pre: ['PHAR 265'] },
    { code: 'PHAR 599', title: 'Advanced Communication Skills and Care for Special Population', credits: 1, pre: ['PHAR 464'] },

    { code: 'WRNL 200', title: 'Work Ready Now', credits: 3, group: 'university' },
    { code: 'PHAR 021', title: 'Medicinal Herbs for Healthy Life', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 022', title: 'Hormones and Health', credits: 1, group: 'university', unsure: true },
    { code: 'PHAR 023', title: 'Probiotics and Immunity', credits: 1, group: 'university', unsure: true },
    { code: 'PHAR 024', title: 'Drugs and Treatment', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 025', title: 'Cosmetics: World of Beauty', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 026', title: 'Medicines in Your Hands', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 027', title: 'Addicting Drugs', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 028', title: 'Water Gifts for Life', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 029', title: 'Interprofessional Collaborative Practice: The Gate to Patient-centered Care', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 030', title: 'Treatment of Minor Ailments', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 031', title: 'The Miracle of Gene Therapy', credits: 2, group: 'university', unsure: true },
    { code: 'PHAR 032', title: 'Nutritional Supplements: Hazards and Benefits', credits: 2, group: 'university', unsure: true },
    ...universityRequirements,
  ],
  blocks: [
    { kind: 'university', semester: 2, credits: 1 },
    { kind: 'university', semester: 4, credits: 3 },
    { kind: 'university', semester: 5, credits: 3 },
    { kind: 'elective', semester: 13, credits: 3 },
    { kind: 'elective', semester: 14, credits: 3 },
  ],
  groups: [
    { id: 'university', kind: 'university', credits: 7, note: 'BAU lists WRNL 200 as mandatory, so count it in these.' },
  ],
});
