import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCrashReport } from './crash.ts';

const words = { title: 'noodle crash report', screen: 'Screen', error: 'Error', app: 'noodle', update: 'Update', phone: 'Phone' };
const make = (error: unknown, more = {}) => buildCrashReport({ error, app: '1.0.0', phone: 'iOS 27.1', ...more }, words);
const withStack = (message: string, stack: string) => Object.assign(new TypeError(message), { stack });

test('crash report: the error, where it happened and the versions', () => {
  const e = withStack(
    'x is undefined',
    'TypeError: x is undefined\n    at PlanScreen (address at /var/mobile/Containers/Data/AB12/main.jsbundle:1:4812)\n    at anonymous (http://10.0.0.1:8081/index.bundle?platform=ios:20:7)\n    at call (native)',
  );
  assert.equal(
    make(e, { screen: 'plan', update: '01a2' }),
    'noodle crash report\nScreen: plan\nError: TypeError: x is undefined\nPlanScreen 1:4812\nanonymous 20:7\n\nnoodle: 1.0.0\nUpdate: 01a2\nPhone: iOS 27.1',
  );
});

test('crash report: no links, tokens or file paths get out', () => {
  const token = 'a1'.repeat(16);
  const text = make(withStack(`Failed: https://moodle.bau.edu.lb/x.php?token=${token}&id=7 with ${token}`, `at get (/Users/someone/app/a.js:1:2)`));
  assert.match(text, /https:\/\/moodle\.bau\.edu\.lb\/… with \[removed\]/);
  assert.ok(!text.includes(token) && !text.includes('someone') && !text.includes('id=7'));
  assert.ok(!make(new Error('moodlemobile://token=QUJDREVG')).includes('QUJDREVG'));
});

test('crash report: long messages are cut, and anything thrown works', () => {
  assert.ok(make(withStack('y'.repeat(5000), '')).length < 500);
  for (const thrown of ['just text', undefined, null, 42, { a: 1 }]) assert.match(make(thrown), /Error: Error: /);
});
