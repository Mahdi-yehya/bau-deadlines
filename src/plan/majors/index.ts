import type { Major } from '../types';
import { computerScience } from './computerScience';

export const MAJORS: Major[] = [computerScience];

export const majorById = (id: string | null): Major | null => MAJORS.find((m) => m.id === id) ?? null;
