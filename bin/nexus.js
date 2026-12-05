#!/usr/bin/env node
'use strict';

if (Number(process.versions.node.split('.')[0]) < 18) {
  console.error('Nexus CLI needs Node.js 18 or newer. You have ' + process.versions.node + '.');
  process.exit(1);
}

const cmd = require('../src/commands');
const { c } = require('../src/ui');

const flags = { json: false, latest: false };
const pos = [];
for (const a of process.argv.slice(2)) {
  if (a === '--json') flags.json = true;
  else if (a === '--latest') flags.latest = true;
  else if (a === '--no-color') continue;
  else if (a === '-h' || a === '--help') pos.unshift('help');
  else if (a === '-v' || a === '--version') pos.unshift('version');
  else pos.push(a);
}

const [name = 'help', ...rest] = pos;
const routes = {
  products: () => cmd.products(flags), p: () => cmd.products(flags), select: () => cmd.products(flags),
  status: () => cmd.status(flags), s: () => cmd.status(flags),
  bot: () => cmd.bot(flags), b: () => cmd.bot(flags),
  changelog: () => cmd.changelog(rest, flags), log: () => cmd.changelog(rest, flags),
  about: () => cmd.about(),
  links: () => cmd.links(rest), l: () => cmd.links(rest),
  legal: () => cmd.legal(),
  open: () => cmd.openLink(rest),
  help: () => cmd.help(rest),
  version: () => cmd.version(),
};

(async () => {
  const run = routes[name.toLowerCase()];
  if (!run) {
    console.error('\n  ' + c.red('✖ Unknown command') + ` "${name}"\n  ` + c.gray('Try ') + c.white('nexus help') + '\n');
    return 2;
  }
  return run();
})()
  .then((code) => process.stdout.write('', () => process.exit(code || 0)))
  .catch((err) => {
    process.stdout.write('\x1b[?25h');
    console.error('\n  ' + c.red('✖ ' + (err && err.message ? err.message : err)) + '\n');
    process.exit(1);
  });
