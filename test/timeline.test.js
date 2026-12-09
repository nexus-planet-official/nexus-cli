'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { matchVersion, vlabel, timelineLines } = require('../src/timeline');

test('vlabel prefixes numeric versions', () => {
  assert.equal(vlabel('8.0'), 'v8.0');
  assert.equal(vlabel('cli'), 'cli');
});

test('matchVersion accepts an empty query', () => {
  assert.equal(matchVersion({ version: '8.0' }, ''), true);
  assert.equal(matchVersion({ version: '8.0' }), true);
});

test('matchVersion ignores a leading v', () => {
  assert.equal(matchVersion({ version: '8.0' }, 'v8'), true);
});

test('matchVersion matches exact versions and dotted prefixes', () => {
  assert.equal(matchVersion({ version: '10.3.0.1' }, '10.3.0.1'), true);
  assert.equal(matchVersion({ version: '10.3.0.1' }, '10.3'), true);
  assert.equal(matchVersion({ version: '10.3.0.1' }, '10.4'), false);
});

test('matchVersion matches a major-only query', () => {
  assert.equal(matchVersion({ version: '10.3.0.1' }, '10'), true);
  assert.equal(matchVersion({ version: '10.3.0.1' }, '1'), false);
});

test('timelineLines renders the version, the title and the items', () => {
  const lines = timelineLines([
    { version: '1.0', date: '2026-01-01', title: 'Launch', items: [['added', 'First release']] },
  ], { latest: '1.0' });

  assert.ok(lines.some((line) => line.includes('v1.0')));
  assert.ok(lines.some((line) => line.includes('Launch')));
  assert.ok(lines.some((line) => line.includes('First release')));
});
