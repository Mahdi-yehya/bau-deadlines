import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileMeta, findItem, linkSource, parseCourse, type RawSection } from './course.ts';

const raw: RawSection[] = [
  {
    id: 1,
    name: 'General',
    summary: '<p>Welcome &amp; good luck</p>',
    modules: [
      { id: 10, instance: 5, name: 'Announcements', modname: 'forum' },
      {
        id: 11,
        instance: 6,
        name: 'Course Layout',
        modname: 'resource',
        contents: [{ type: 'file', filename: 'layout.pdf', filepath: '/', filesize: 400000, mimetype: 'application/pdf', fileurl: 'https://m/f/layout.pdf', timemodified: 100 }],
      },
      { id: 12, name: 'Hidden', modname: 'page', uservisible: false },
      { id: 13, name: 'Empty label', modname: 'label', description: '<p> </p>' },
    ],
  },
  { id: 2, name: 'Week 1', summary: '', modules: [] }, // empty week: dropped
  {
    id: 3,
    name: 'Week 2',
    modules: [
      { id: 20, name: 'Lecture 1', modname: 'url', contents: [{ type: 'url', fileurl: 'https://baudom-my.sharepoint.com/x' }] },
      {
        id: 21,
        name: 'Slides',
        modname: 'folder',
        contents: [
          { type: 'file', filename: 'a.pptx', filepath: '/ch1/', filesize: 2048, fileurl: 'https://m/f/a' },
          { type: 'file', filename: 'b.pdf', filepath: '/', filesize: 2048, fileurl: 'https://m/f/b', mimetype: 'application/pdf' },
        ],
      },
      { id: 22, name: 'Quiz thing', modname: 'lti' },
    ],
  },
];

test('parseCourse keeps what a student can open, in order', () => {
  const c = parseCourse(7, raw, 1);
  assert.deepEqual(c.sections.map((s) => s.name), ['General', 'Week 2']);
  assert.equal(c.sections[0].summary, 'Welcome & good luck');
  assert.deepEqual(c.sections[0].items.map((i) => [i.cmid, i.kind]), [[10, 'forum'], [11, 'file']]);
  assert.deepEqual(c.sections[1].items.map((i) => i.kind), ['link', 'folder', 'other']);
});

test('files keep their folder path and Moodle address, never a token', () => {
  const c = parseCourse(7, raw);
  const folder = findItem(c, 21)!;
  assert.deepEqual(folder.files.map((f) => f.name), ['ch1/a.pptx', 'b.pdf']);
  assert.ok(folder.files.every((f) => !f.url.includes('token')));
  assert.equal(findItem(c, 11)!.files[0].modifiedAt, 100_000);
});

test('link sources and file sizes read nicely', () => {
  assert.equal(linkSource('https://baudom-my.sharepoint.com/:b:/g/x'), 'OneDrive');
  assert.equal(linkSource('https://drive.google.com/file/d/1'), 'Google Drive');
  assert.equal(linkSource('https://www.youtube.com/watch?v=1'), 'YouTube');
  assert.equal(linkSource('not a url'), '');
  assert.equal(fileMeta({ name: 'x.pdf', size: 400000, mime: 'application/pdf', url: '', modifiedAt: 0 }), 'PDF · 391 KB');
  assert.equal(fileMeta({ name: 'a.pptx', size: 3_300_000, mime: 'x', url: '', modifiedAt: 0 }), 'PPTX · 3.1 MB');
});
