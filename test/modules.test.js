'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

const MODULES = ['changelog', 'commands', 'config', 'content', 'data', 'net', 'open', 'timeline', 'tui', 'ui'];

test('every source module loads without side effects', () => {
  for (const name of MODULES) {
    assert.doesNotThrow(() => require('../src/' + name), `src/${name}.js failed to load`);
  }
});

test('commands exports the full command surface', () => {
  const commands = require('../src/commands');
  const names = ['status', 'products', 'bot', 'changelog', 'about', 'links', 'legal', 'openLink', 'help', 'version'];
  for (const name of names) {
    assert.equal(typeof commands[name], 'function', name);
  }
});

test('the CLI version comes from package.json', () => {
  const pkg = require('../package.json');
  const { CLI_VERSION } = require('../src/config');
  assert.equal(CLI_VERSION, pkg.version);
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
});

test('every configured link is an https URL', () => {
  const { LINKS } = require('../src/config');
  for (const [key, link] of Object.entries(LINKS)) {
    assert.match(link.url, /^https:\/\//, key);
  }
});
