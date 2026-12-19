import type { Major, MajorInfo } from '../types';
import { accounting } from './accounting.ts';
import { appliedStatistics } from './appliedStatistics.ts';
import { arabicLiterature } from './arabicLiterature.ts';
import { architecture } from './architecture.ts';
import { bankingFinance } from './bankingFinance.ts';
import { biochemistry } from './biochemistry.ts';
import { biology } from './biology.ts';
import { biomedicalEngineering } from './biomedicalEngineering.ts';
import { chemicalEngineering } from './chemicalEngineering.ts';
import { chemistry } from './chemistry.ts';
import { civilEngineering } from './civilEngineering.ts';
import { communicationsEngineering } from './communicationsEngineering.ts';
import { computationalBiochemistry } from './computationalBiochemistry.ts';
import { computationalBiology } from './computationalBiology.ts';
import { computationalPhysics } from './computationalPhysics.ts';
import { computerEngineering } from './computerEngineering.ts';
import { computerScience } from './computerScience.ts';
import { dentistry } from './dentistry.ts';
import { economics } from './economics.ts';
import { educationArabic } from './educationArabic.ts';
import { educationEarlyChildhood } from './educationEarlyChildhood.ts';
import { educationEnglish } from './educationEnglish.ts';
import { educationSciencesMath } from './educationSciencesMath.ts';
import { educationSocialSciences } from './educationSocialSciences.ts';
import { electricalPowerEngineering } from './electricalPowerEngineering.ts';
import { fashionDesign } from './fashionDesign.ts';
import { frenchLiterature } from './frenchLiterature.ts';
import { graphicDesign } from './graphicDesign.ts';
import { greenChemistry } from './greenChemistry.ts';
import { history } from './history.ts';
import { industrialEngineering } from './industrialEngineering.ts';
import { interiorDesign } from './interiorDesign.ts';
import { management } from './management.ts';
import { marketing } from './marketing.ts';
import { massCommunication } from './massCommunication.ts';
import { mathematics } from './mathematics.ts';
import { mechanicalEngineering } from './mechanicalEngineering.ts';
import { medicalLaboratoryTechnology } from './medicalLaboratoryTechnology.ts';
import { medicine } from './medicine.ts';
import { mis } from './mis.ts';
import { nursing } from './nursing.ts';
import { nutrition } from './nutrition.ts';
import { petroleumEngineering } from './petroleumEngineering.ts';
import { pharmacy } from './pharmacy.ts';
import { physicalTherapy } from './physicalTherapy.ts';
import { physics } from './physics.ts';
import { psychology } from './psychology.ts';
import { renewableEnergyEngineering } from './renewableEnergyEngineering.ts';
import { sociology } from './sociology.ts';

/** Every major noodle has a plan for. Only the one you pick is put together. */
const ALL: (MajorInfo & { build: () => Major })[] = [
  { id: 'computer-science', name: 'Computer Science', faculty: 'science', credits: 100, build: () => computerScience },
  { id: 'biochemistry', name: 'Biochemistry', faculty: 'science', credits: 97, build: biochemistry },
  { id: 'computational-biochemistry', name: 'Biochemistry, Computational Biology track', faculty: 'science', credits: 97, build: computationalBiochemistry },
  { id: 'biology', name: 'Biology', faculty: 'science', credits: 97, build: biology },
  { id: 'computational-biology', name: 'Biology, Computational Biology track', faculty: 'science', credits: 97, build: computationalBiology },
  { id: 'chemistry', name: 'Chemistry', faculty: 'science', credits: 97, build: chemistry },
  { id: 'green-chemistry', name: 'Green and Sustainable Chemistry', faculty: 'science', credits: 97, build: greenChemistry },
  { id: 'mathematics', name: 'Mathematics', faculty: 'science', credits: 97, build: mathematics },
  { id: 'applied-statistics', name: 'Mathematics, Applied Statistics track', faculty: 'science', credits: 97, build: appliedStatistics },
  { id: 'physics', name: 'Physics', faculty: 'science', credits: 97, build: physics },
  { id: 'computational-physics', name: 'Physics, Applied Computational Physics track', faculty: 'science', credits: 97, build: computationalPhysics },
  { id: 'biomedical-engineering', name: 'Biomedical Engineering', faculty: 'engineering', credits: 150, build: biomedicalEngineering },
  { id: 'chemical-engineering', name: 'Chemical Engineering', faculty: 'engineering', credits: 150, build: chemicalEngineering },
  { id: 'civil-engineering', name: 'Civil Engineering', faculty: 'engineering', credits: 150, build: civilEngineering },
  { id: 'communications-engineering', name: 'Communications and Electronics Engineering', faculty: 'engineering', credits: 150, build: communicationsEngineering },
  { id: 'computer-engineering', name: 'Computer Engineering', faculty: 'engineering', credits: 150, build: computerEngineering },
  { id: 'electrical-power-engineering', name: 'Electrical Power and Machines Engineering', faculty: 'engineering', credits: 150, build: electricalPowerEngineering },
  { id: 'industrial-engineering', name: 'Industrial Engineering', faculty: 'engineering', credits: 150, build: industrialEngineering },
  { id: 'mechanical-engineering', name: 'Mechanical Engineering', faculty: 'engineering', credits: 150, build: mechanicalEngineering },
  { id: 'petroleum-engineering', name: 'Petroleum Engineering', faculty: 'engineering', credits: 150, build: petroleumEngineering },
  { id: 'renewable-energy-engineering', name: 'Renewable Energy Engineering', faculty: 'engineering', credits: 150, build: renewableEnergyEngineering },
  { id: 'accounting', name: 'Accounting', faculty: 'business', credits: 100, build: accounting },
  { id: 'banking-finance', name: 'Banking and Finance', faculty: 'business', credits: 100, build: bankingFinance },
  { id: 'economics', name: 'Economics', faculty: 'business', credits: 100, build: economics },
  { id: 'management', name: 'Management', faculty: 'business', credits: 100, build: management },
  { id: 'mis', name: 'Management Information Systems', faculty: 'business', credits: 100, build: mis },
  { id: 'marketing', name: 'Marketing', faculty: 'business', credits: 100, build: marketing },
  { id: 'medical-laboratory-technology', name: 'Medical Laboratory Technology', faculty: 'health', credits: 100, build: medicalLaboratoryTechnology },
  { id: 'nursing', name: 'Nursing', faculty: 'health', credits: 106, build: nursing },
  { id: 'nutrition', name: 'Nutrition and Dietetics', faculty: 'health', credits: 101, build: nutrition },
  { id: 'physical-therapy', name: 'Physical Therapy', faculty: 'health', credits: 130, build: physicalTherapy },
  { id: 'arabic-literature', name: 'Arabic Language and Literature', faculty: 'human', credits: 99, build: arabicLiterature },
  { id: 'education-arabic', name: 'Education, Arabic Language', faculty: 'human', credits: 107, build: educationArabic },
  { id: 'education-early-childhood', name: 'Education, Early Childhood', faculty: 'human', credits: 107, build: educationEarlyChildhood },
  { id: 'education-english', name: 'Education, English Language', faculty: 'human', credits: 107, build: educationEnglish },
  { id: 'education-sciences-math', name: 'Education, Sciences and Mathematics', faculty: 'human', credits: 107, build: educationSciencesMath },
  { id: 'education-social-sciences', name: 'Education, Social Sciences', faculty: 'human', credits: 107, build: educationSocialSciences },
  { id: 'french-literature', name: 'French Language and Literature', faculty: 'human', credits: 99, build: frenchLiterature },
  { id: 'history', name: 'History', faculty: 'human', credits: 99, build: history },
  { id: 'mass-communication', name: 'Mass Communication', faculty: 'human', credits: 99, build: massCommunication },
  { id: 'psychology', name: 'Psychology', faculty: 'human', credits: 99, build: psychology },
  { id: 'sociology', name: 'Sociology', faculty: 'human', credits: 99, build: sociology },
  { id: 'medicine', name: 'Medicine and Surgery', faculty: 'medicine', credits: 204, build: medicine },
  { id: 'pharmacy', name: 'Pharmacy', faculty: 'pharmacy', credits: 180, build: pharmacy },
  { id: 'dentistry', name: 'Dentistry', faculty: 'dentistry', credits: 180, build: dentistry },
  { id: 'architecture', name: 'Architecture', faculty: 'architecture', credits: 170, build: architecture },
  { id: 'fashion-design', name: 'Fashion Design', faculty: 'architecture', credits: 108, build: fashionDesign },
  { id: 'graphic-design', name: 'Graphic Design', faculty: 'architecture', credits: 108, build: graphicDesign },
  { id: 'interior-design', name: 'Interior Design', faculty: 'architecture', credits: 108, build: interiorDesign },
];

export const MAJORS: MajorInfo[] = ALL;

const built = new Map<string, Major>();

export function majorById(id: string | null): Major | null {
  const info = ALL.find((m) => m.id === id);
  if (!info) return null;
  const major = built.get(info.id) ?? info.build();
  built.set(info.id, major);
  return major;
}
