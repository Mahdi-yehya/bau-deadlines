import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strings } from '../data/en/strings.ts';
import { findItem } from '../moodle/course.ts';
import { findExam } from '../today/exams.ts';
import { demoAnswer } from './answers.ts';
import { demoAssignment, demoCourse, demoDeadlines, demoDiscussions, demoMaterial, demoPage, demoPosts } from './data.ts';
import { samplePdf } from './pdf.ts';

const material = demoMaterial('list');

test('demo: every update and deadline opens something', () => {
  for (const i of material.items) {
    if (i.modname === 'announcement') assert.equal(demoPosts(Number(i.key.replace('post:', '')))[0]?.subject, i.name);
    else assert.equal(findItem(demoCourse(i.courseId), i.cmid)?.name, i.name);
  }
  for (const d of demoDeadlines('list')) {
    assert.equal(findItem(demoCourse(d.courseId), d.cmid!)?.name, d.title);
    assert.equal(demoAssignment(d.cmid!)?.dueAt, d.dueAt);
    assert.ok(d.dueAt * 1000 > Date.now());
  }
});

test('demo: nothing inside a course is a dead end, and nothing points at BAU', () => {
  for (const c of material.courses) {
    const content = demoCourse(c.id);
    assert.doesNotMatch(JSON.stringify(content), /bau\.edu/);
    const all = content.sections.flatMap((s) => s.items);
    assert.equal(new Set(all.map((i) => i.cmid)).size, all.length);
    for (const i of all) {
      if (i.kind === 'page') assert.ok(demoPage(i.cmid));
      if (i.kind === 'assign') assert.ok(demoAssignment(i.cmid));
      if (i.kind === 'forum') assert.ok(demoDiscussions(i.instance).length);
      if (i.kind === 'file' || i.kind === 'folder') assert.ok(i.files.length);
      if (i.kind === 'link') assert.match(i.link!, /^https:/);
    }
  }
});

test('demo: exam dates match what noodle reads from the announcement', () => {
  const exams = material.items.filter((i) => i.exam);
  assert.equal(exams.length, 2);
  for (const e of exams) assert.equal(findExam(e.name, e.excerpt ?? '', e.at)?.at, e.exam!.at);
});

test('demo: Ask noodle has an answer for every suggestion', () => {
  for (const q of strings.ask.suggestions) assert.notEqual(demoAnswer(q), strings.demo.answers.other, q);
  assert.equal(demoAnswer('Tell me a joke'), strings.demo.answers.other);
  assert.match(demoAnswer('When is my next exam?'), /Calculus[\s\S]*Physics/); // soonest first
});

test('sample PDF: the table points at each object', () => {
  const pdf = samplePdf('Chapter (7) \\ é', ['One', 'Two']);
  assert.match(pdf, /\(Chapter \\\(7\\\) \\\\ {2}\) Tj/);
  const table = Number(/startxref\n(\d+)/.exec(pdf)![1]);
  assert.ok(pdf.slice(table).startsWith('xref'));
  const starts = [...pdf.slice(table).matchAll(/^(\d{10}) 00000 n/gm)].map((m) => Number(m[1]));
  assert.equal(starts.length, 5);
  starts.forEach((at, i) => assert.ok(pdf.slice(at).startsWith(`${i + 1} 0 obj`)));
});
