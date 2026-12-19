import { test } from 'node:test';
import assert from 'node:assert/strict';
import { courseCode, courseLook, guessIcon, iconFor } from './identity.ts';

test('icons: guessed from BAU course names', () => {
  const cases: [string, string][] = [
    ['General Physics', 'atom'],
    ['General Physics Lab', 'atom'],
    ['Principles of Chemistry Lab.', 'flask'],
    ['CHEM241 - Beirut (15:00-18:00)', 'flask'],
    ['Calculus & Analytical geometry', 'sigma'],
    ['Introduction to Programming - Lecture - Beirut (1:00)', 'code'],
    ['General English Advanced', 'book'],
    ['Arabic Language 1', 'languages'],
    ['Circuit Analysis', 'cpu'],
    ['Biology Lab', 'dna'],
    ['Research Lab', 'microscope'],
    ['Seminar', 'notebook'],
    // other faculties
    ['Islamic Civilization', 'globe'],
    ['Civil Engineering Drawings', 'building'],
    ['Medical Sociology', 'stethoscope'],
    ['Dental Anatomy', 'dna'],
    ['Oral Surgery I', 'stethoscope'],
    ['Physical Therapy Practice', 'stethoscope'],
    ['Pharmacotherapeutics II', 'pill'],
    ['Wireless Communication Systems', 'cpu'],
    ['Compiler Construction', 'building'],
    ['القانون المدني', 'scale'],
  ];
  for (const [name, icon] of cases) assert.equal(guessIcon(name), icon, name);
});

test('icons: your pick beats the guess', () => {
  assert.equal(iconFor({ id: 7, name: 'General Physics' }, { 7: 'brain' }), 'brain');
  assert.equal(iconFor({ id: 8, name: 'General Physics' }, { 7: 'brain' }), 'atom');
});

test('codes: read from the name when it has one', () => {
  assert.equal(courseCode('CHEM241 - Beirut (15:00-18:00)'), 'CHEM 241');
  assert.equal(courseCode('CMPS 241 Final'), 'CMPS 241');
  assert.equal(courseCode('General Physics'), null);
});

test('looks: stable per course, and spread across courses', () => {
  assert.deepEqual(courseLook(42), courseLook(42));
  const looks = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((id) => JSON.stringify(courseLook(id))));
  assert.ok(looks.size >= 5, `only ${looks.size} different looks`);
});
