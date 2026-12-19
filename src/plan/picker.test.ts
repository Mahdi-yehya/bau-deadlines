import assert from 'node:assert/strict';
import { test } from 'node:test';
import { strings } from '../data/en/strings.ts';
import { MAJORS } from './majors/index.ts';
import { findMajors } from './picker.ts';

const find = (q: string) => findMajors(MAJORS, q, (f) => strings.plan.faculties[f]);
const names = (q: string) => find(q).flatMap((f) => f.majors.map((m) => m.name));

test('major picker: nothing typed shows every major once, under its faculty', () => {
  const ids = find('').flatMap((f) => f.majors.map((m) => m.id));
  assert.equal(ids.length, MAJORS.length);
  assert.equal(new Set(ids).size, MAJORS.length);
  assert.ok(find('').every((f) => f.majors.every((m) => m.faculty === f.faculty)));
});

test('major picker: finds a major by the start of any word, in any order', () => {
  assert.equal(names('comp sci')[0], 'Computer Science');
  assert.ok(names('SCI comp').includes('Computer Science'));
  assert.ok(names('nurs').includes('Nursing'));
  assert.ok(names('  pharm ').includes('Pharmacy'));
});

test('major picker: a faculty name shows all its majors', () => {
  const engineering = MAJORS.filter((m) => m.faculty === 'engineering').length;
  assert.equal(find('engineering').find((f) => f.faculty === 'engineering')?.majors.length, engineering);
});

test('major picker: no match, no empty faculties', () => {
  assert.deepEqual(find('astrology'), []);
});
