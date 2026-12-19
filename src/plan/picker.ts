// The major picker: majors by faculty, narrowed down as you type.

import { FACULTIES, type Faculty, type MajorInfo } from './types.ts';

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export type FacultyMajors = { faculty: Faculty; majors: MajorInfo[] };

/** Every word you type has to start a word of the major's or its faculty's name. Empty faculties are left out. */
export function findMajors(majors: MajorInfo[], query: string, facultyName: (f: Faculty) => string): FacultyMajors[] {
  const wanted = plain(query).split(' ').filter(Boolean);
  const matches = (m: MajorInfo) => {
    const words = plain(`${m.name} ${facultyName(m.faculty)}`).split(' ');
    return wanted.every((w) => words.some((x) => x.startsWith(w)));
  };
  return FACULTIES.map((faculty) => ({ faculty, majors: majors.filter((m) => m.faculty === faculty && matches(m)) })).filter((f) => f.majors.length > 0);
}
