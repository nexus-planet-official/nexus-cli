'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { padEnd, vlen, wrapText, clean, fmtClock, fmtNum, sparkline } = require('../src/ui');

const RED = '\x1b[31mred\x1b[39m';

test('vlen ignores colour codes', () => {
  assert.equal(vlen('plain'), 5);
  assert.equal(vlen(RED), 3);
});

test('padEnd pads by visible width', () => {
  assert.equal(padEnd('abc', 5), 'abc  ');
  assert.equal(padEnd(RED, 4), RED + ' ');
  assert.equal(padEnd('abcdef', 3), 'abcdef');
});

test('wrapText keeps every word and stays within the limit', () => {
  const lines = wrapText('one two three four', 9);
  assert.deepEqual(lines, ['one two', 'three', 'four']);
  assert.ok(lines.every((line) => vlen(line) <= 9));
});

test('clean removes control characters from untrusted text', () => {
  assert.equal(clean('bad\u0000name'), 'bad name');
  assert.equal(clean('  spaced  '), 'spaced');
  assert.equal(clean(null), '');
});

test('fmtClock renders days, hours, minutes and seconds', () => {
  assert.equal(fmtClock(0), '0d 00h 00m 00s');
  assert.equal(fmtClock(90061), '1d 01h 01m 01s');
});

test('fmtNum groups thousands', () => {
  assert.equal(fmtNum(1234567), '1,234,567');
});

test('sparkline handles empty and flat series', () => {
  assert.equal(sparkline([]), '');
  assert.equal(sparkline([5, 5, 5]), '▄▄▄');
  assert.equal(sparkline([1, 2, 3]), '▁▅█');
});
