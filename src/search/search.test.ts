import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CourseContent, CourseItem } from '../moodle/course.ts';
import { buildDocs, normalize, search } from './search.ts';

const item = (cmid: number, name: string, kind: CourseItem['kind'] = 'link', extra: Partial<CourseItem> = {}): CourseItem => ({
  cmid,
  instance: cmid,
  name,
  modname: kind,
  kind,
  description: '',
  files: [],
  ...extra,
});

const physics: CourseContent = {
  courseId: 1,
  fetchedAt: 0,
  sections: [
    {
      id: 10,
      name: 'Chapter 9: Electric Field',
      summary: '',
      items: [
        item(101, 'Recorded Lecture 5: Exercises Part 2'),
        item(102, 'Solution Assignment Mirrors and Lens'),
        item(111, 'Chapter 9 slides', 'folder', {
          files: [
            { name: 'Part 1.pdf', size: 1, mime: 'application/pdf', url: 'u1', modifiedAt: 0 },
            { name: 'Part 2.pptx', size: 1, mime: 'x', url: 'u2', modifiedAt: 0 },
          ],
        }),
        item(113, 'The quiz moves to Thursday', 'label'),
      ],
    },
  ],
};
const calculus: CourseContent = {
  courseId: 3,
  fetchedAt: 0,
  sections: [{ id: 30, name: 'Week 4', summary: '', items: [item(301, 'Chapter 6 slides', 'file'), item(302, 'Midterm 2 Grades')] }],
};

const docs = buildDocs(
  [
    { content: physics, name: 'General Physics' },
    { content: calculus, name: 'Calculus & Analytical geometry' },
  ],
  [{ id: 901, courseId: 1, courseName: 'General Physics', title: 'Final Exam: Tuesday 22/12', excerpt: 'covers chapters 1 to 9' }],
);
const titles = (q: string) => search(docs, q).map((d) => d.title);

test('search: every word must match the start of a word', () => {
  assert.deepEqual(titles('chapter 9').slice(0, 1), ['Chapter 9 slides']);
  assert.ok(titles('chap 9').includes('Chapter 9 slides'));
  assert.deepEqual(titles('mirr'), ['Solution Assignment Mirrors and Lens']);
  assert.deepEqual(titles('xyz'), []);
  assert.deepEqual(titles('   '), []);
});

test('search: files inside folders, sections, courses and posts are found', () => {
  assert.equal(titles('part 2 pptx')[0], 'Part 2.pptx'); // the file itself, then the folder that holds it
  assert.ok(titles('electric').includes('Recorded Lecture 5: Exercises Part 2')); // its section
  assert.deepEqual(titles('calculus grades'), ['Midterm 2 Grades']);
  assert.deepEqual(titles('final exam'), ['Final Exam: Tuesday 22/12']);
});

test('search: title matches rank above section matches; labels are skipped', () => {
  assert.equal(titles('chapter')[0], 'Chapter 6 slides'); // title hit, alphabetically before "Chapter 9 slides"
  assert.deepEqual(titles('thursday'), []);
});

test('normalize: case, accents and Arabic spellings', () => {
  assert.equal(normalize('Électricité & Co.'), 'electricite co');
  assert.equal(normalize('الكيمياءُ'), normalize('الكيمياء'));
  assert.equal(normalize('أسئلة'), normalize('اسئله'));
});
