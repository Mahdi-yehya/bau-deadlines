import type { Major, MajorInfo } from '../types';
import { accounting } from './accounting.ts';
import { bankingFinance } from './bankingFinance.ts';
import { biomedicalEngineering } from './biomedicalEngineering.ts';
import { chemicalEngineering } from './chemicalEngineering.ts';
import { civilEngineering } from './civilEngineering.ts';
import { communicationsEngineering } from './communicationsEngineering.ts';
import { computerEngineering } from './computerEngineering.ts';
import { computerScience } from './computerScience.ts';
import { dentistry } from './dentistry.ts';
import { economics } from './economics.ts';
import { electricalPowerEngineering } from './electricalPowerEngineering.ts';
import { industrialEngineering } from './industrialEngineering.ts';
import { management } from './management.ts';
import { marketing } from './marketing.ts';
import { mechanicalEngineering } from './mechanicalEngineering.ts';
import { medicalLaboratoryTechnology } from './medicalLaboratoryTechnology.ts';
import { medicine } from './medicine.ts';
import { mis } from './mis.ts';
import { nursing } from './nursing.ts';
import { nutrition } from './nutrition.ts';
import { petroleumEngineering } from './petroleumEngineering.ts';
import { pharmacy } from './pharmacy.ts';
import { physicalTherapy } from './physicalTherapy.ts';
import { renewableEnergyEngineering } from './renewableEnergyEngineering.ts';

/** Every major noodle has a plan for. Only the one you pick is put together. */
const ALL: (MajorInfo & { build: () => Major })[] = [
  { id: 'computer-science', name: 'Computer Science', faculty: 'science', credits: 100, build: () => computerScience },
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
  { id: 'medicine', name: 'Medicine and Surgery', faculty: 'medicine', credits: 204, build: medicine },
  { id: 'pharmacy', name: 'Pharmacy', faculty: 'pharmacy', credits: 180, build: pharmacy },
  { id: 'dentistry', name: 'Dentistry', faculty: 'dentistry', credits: 180, build: dentistry },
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
