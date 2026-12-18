import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlToBlocks } from './decodeEntities.ts';

test('htmlToBlocks keeps paragraphs, bullets and links', () => {
  const { paragraphs, links } = htmlToBlocks(
    '<p>Dear students,</p><p>The exam is on <b>Tuesday</b> &amp; lasts 2h.<br>Room B204</p><ul><li>Calculator</li><li>ID</li></ul>' +
      '<p>Slides: <a href="https://drive.google.com/x">Chapter 6</a> and <a href="mailto:a@b.c">mail</a></p><script>x()</script>',
  );
  assert.deepEqual(paragraphs, ['Dear students,', 'The exam is on Tuesday & lasts 2h.\nRoom B204', '• Calculator', '• ID', 'Slides: Chapter 6 and mail']);
  assert.deepEqual(links, [{ label: 'Chapter 6', url: 'https://drive.google.com/x' }]);
});
