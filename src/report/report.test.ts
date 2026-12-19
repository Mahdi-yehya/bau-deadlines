import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, withoutTokens } from './report.ts';

const words = { title: 'noodle problem report', topic: 'About', where: 'Screen', app: 'noodle', phone: 'Phone' };

test('report: what was typed, the screen and the versions', () => {
  const text = buildReport({ topic: 'Something is missing', where: 'Courses', text: '  One course is gone. ', app: '1.0.0', phone: 'iOS 27.1' }, words);
  assert.equal(text, 'noodle problem report\nAbout: Something is missing\nScreen: Courses\n\nOne course is gone.\n\nnoodle: 1.0.0\nPhone: iOS 27.1');
});

test('report: no screen line when none was picked', () => {
  assert.ok(!buildReport({ topic: 'Idea', text: 'x', app: '1', phone: 'p' }, words).includes('Screen'));
});

test('report: a pasted Moodle token is taken out', () => {
  const token = 'a1'.repeat(16);
  assert.equal(withoutTokens(`my key is ${token}.`), 'my key is [removed].');
  assert.equal(withoutTokens('https://x/?wstoken=abc123&y=1'), 'https://x/?wstoken=[removed]&y=1');
  assert.equal(withoutTokens('moodlemobile://token=QUJD'), 'moodlemobile://token=[removed]');
  assert.equal(withoutTokens('Assignment 2 is missing'), 'Assignment 2 is missing');
});
