'use strict';
const ui = require('./ui');
const { c, box, banner, spinner, padEnd, wrapText, width, fmtNum, fmtMs, fmtClock, label, stateView, pingColor, discordUrl } = ui;
const cfg = require('./config');
const data = require('./data');
const CHANGELOG = require('./changelog');
const content = require('./content');
const { timelineLines, matchVersion } = require('./timeline');
const { openUrl } = require('./open');

const interactive = () => Boolean(process.stdin.isTTY && process.stdout.isTTY);
const hostOf = (url) => { const u = new URL(url); return u.host + (u.pathname === '/' ? '' : u.pathname); };
const now = () => new Date().toLocaleTimeString('en-GB');

function overallLine(sites) {
  const down = sites.filter((s) => s.state === 'down').length;
  const slow = sites.filter((s) => s.state === 'degraded').length;
  const netErr = /^(ENOTFOUND|EAI_AGAIN|ENETUNREACH|ECONNREFUSED)/;
  if (down === sites.length && sites.every((s) => netErr.test(s.error || ''))) {
    return c.amber('●') + ' ' + c.bold(c.amber('No connection')) + c.gray('  check your internet, then run again');
  }
  if (down === sites.length) return c.red('●') + ' ' + c.bold(c.red('Major outage')) + c.gray('  all services are unreachable');
  if (down) return c.red('●') + ' ' + c.bold(c.red('Partial outage')) + c.gray(`  ${down} of ${sites.length} services down`);
  if (slow) return c.amber('●') + ' ' + c.bold(c.amber('Degraded performance')) + c.gray('  some services are slow');
  return c.green('●') + ' ' + c.bold(c.green('All systems operational'));
}

function servicesBox(sites) {
  const rows = [c.gray('  ' + padEnd('PRODUCT', 20) + padEnd('STATE', 10) + padEnd('PING', 10) + 'DETAIL')];
  for (const s of sites) {
    const v = stateView(s.state);
    const ping = s.ms == null ? c.gray('—') : pingColor(s.ms)(fmtMs(s.ms));
    const detail = s.state === 'down' ? c.red(s.error || `HTTP ${s.status}`) : c.gray(`HTTP ${s.status}  ${hostOf(s.url)}`);
    rows.push(`${v.dot} ${padEnd(s.name, 20)}${padEnd(v.text, 10)}${padEnd(ping, 10)}${detail}`);
  }
  const v = data.vantaCity();
  rows.push(`${c.gray('○')} ${padEnd('Vanta City (FiveM)', 20)}${padEnd(c.amber('OFFLINE'), 10)}${padEnd(c.gray('—'), 10)}${c.gray(v.note)}`);
  return box('Products', rows);
}

function botBox(b) {
  if (!b.reachable) return box('Nexus Planet Bot', [c.red('● Bot API unreachable'), c.gray('Stats are unavailable right now.')], c.red);
  const dash = c.gray('—');
  const up = b.startedAt ? Math.max(0, Math.floor(Date.now() / 1000) - b.startedAt) : null;
  return box(`Nexus Planet Bot  v${cfg.BOT_VERSION}`, [
    label('Uptime') + (up != null ? c.white(fmtClock(up)) : dash),
    label('Servers') + (b.servers != null ? c.bold(c.white(fmtNum(b.servers))) : dash),
    label('Users') + (b.users != null ? c.bold(c.white(fmtNum(b.users))) : dash),
    label('Rating') + (b.rating != null ? c.amber('★ ' + b.rating.toFixed(1)) + c.gray(`  (${b.reviews} review${b.reviews === 1 ? '' : 's'})`) : dash),
    label('API ping') + (b.ping != null ? pingColor(b.ping * 3)(fmtMs(b.ping)) : dash),
    label('Build') + (b.build ? c.white('V' + b.build) : dash),
  ]);
}

const discordLine = () => '  ' + c.indigo('◆') + ' ' + c.gray('Official Discord  ') + c.white(discordUrl());

async function status(flags) {
  const run = async () => ({ sites: await data.collectSites(), vanta: data.vantaCity() });
  const all = flags.json ? await run() : await spinner('Checking Nexus Planet…', run);
  if (flags.json) {
    console.log(JSON.stringify({ checkedAt: new Date().toISOString(), cliVersion: cfg.CLI_VERSION, botVersion: cfg.BOT_VERSION, ...all }, null, 2));
  } else {
    banner();
    console.log('  ' + overallLine(all.sites) + c.gray(`      updated ${now()}`));
    console.log('');
    console.log(servicesBox(all.sites));
    console.log('');
    console.log(discordLine());
    console.log('  ' + c.gray('Pick a product with the keyboard: ') + c.white('nexus products'));
    console.log('');
  }
  return all.sites.some((s) => s.state === 'down') ? 1 : 0;
}

async function products(flags) {
  if (!interactive() || flags.json) return status(flags);
  return require('./tui').run('menu');
}

async function bot(flags) {
  if (interactive() && !flags.json) return require('./tui').run('bot');
  const b = await data.collectBot();
  if (flags.json) { console.log(JSON.stringify({ botVersion: cfg.BOT_VERSION, ...b }, null, 2)); return b.reachable ? 0 : 1; }
  console.log('');
  console.log(botBox(b));
  console.log(discordLine());
  console.log('');
  return b.reachable ? 0 : 1;
}

function changelog(args, flags) {
  let project = 'bot';
  let q = '';
  for (const a of args) {
    const l = a.toLowerCase();
    if (l === 'bot' || l === 'cli') project = l; else q = a;
  }
  const all = CHANGELOG[project];
  let list = all.filter((e) => matchVersion(e, q));
  if (flags.latest) list = all.slice(0, 1);
  if (flags.json) { console.log(JSON.stringify(list, null, 2)); return 0; }

  const title = project === 'bot' ? 'Nexus Planet Bot' : 'Nexus Planet CLI';
  console.log('');
  console.log('  ' + c.indigo('◆') + ' ' + c.bold(c.white(`${title} · changelog`)) + c.gray(`   ${list.length} of ${all.length} versions`));
  if (!list.length) {
    console.log('\n  ' + c.amber(`No version matches "${q}".`) + c.gray('  Available: ') + all.map((e) => e.version).join(', ') + '\n');
    return 2;
  }
  timelineLines(list, {
    latest: project === 'bot' ? cfg.BOT_VERSION : cfg.CLI_VERSION,
    atStart: list[list.length - 1] === all[all.length - 1],
  }).forEach((l) => console.log(l));
  console.log('  ' + c.gray('Zoom into a version: ') + c.white(`nexus changelog ${project} 8`) + c.gray('   ·   other project: ') + c.white(`nexus changelog ${project === 'bot' ? 'cli' : 'bot'}`));
  console.log('');
  return 0;
}

function about() {
  banner();
  const inner = Math.min(width() - 8, 78);
  const rows = [];
  for (const ln of wrapText(content.intro, inner)) rows.push(c.white(ln));
  rows.push('', c.bold(c.purple('THE STORY')));
  for (const [when, text] of content.story) {
    wrapText(text, inner - 12).forEach((ln, i) => rows.push((i === 0 ? c.indigo(padEnd(when, 12)) : ' '.repeat(12)) + c.white(ln)));
  }
  rows.push('', c.bold(c.purple('WHAT YOU GET')));
  for (const [name, text] of content.features) {
    wrapText(text, inner - 12).forEach((ln, i) => rows.push((i === 0 ? c.indigo(padEnd(name, 12)) : ' '.repeat(12)) + c.white(ln)));
  }
  console.log(box('About Nexus Planet', rows));
  console.log('');
  return 0;
}

function renderLinks(group) {
  const groups = ['Websites', 'Community', 'Legal'].filter((g) => !group || g.toLowerCase() === group);
  const keyW = Math.max(...Object.keys(cfg.LINKS).map((k) => k.length)) + 2;
  const rows = [];
  groups.forEach((g, gi) => {
    if (gi) rows.push('');
    rows.push(c.bold(c.purple(g.toUpperCase())));
    for (const [key, l] of Object.entries(cfg.LINKS)) {
      if (l.group !== g) continue;
      const short = l.url.length > 62 ? l.url.slice(0, 59) + '…' : l.url;
      rows.push(`${c.indigo(padEnd(key, keyW))}${padEnd(c.white(l.label), 20)}${c.gray(short)}`);
    }
  });
  console.log('');
  console.log(box('Links', rows));
  console.log('  ' + c.gray('Open any link:  ') + c.white('nexus open <name>'));
  console.log('');
  return 0;
}
const links = (args) => renderLinks(args[0] ? String(args[0]).toLowerCase() : null);
const legal = () => renderLinks('legal');

function openLink(args) {
  const key = String(args[0] || '').toLowerCase();
  const link = cfg.LINKS[key];
  if (!link) {
    console.error('\n  ' + c.red('✖ Unknown link') + (key ? ` "${key}"` : '') + '\n  ' + c.gray('Available: ') + Object.keys(cfg.LINKS).join(', ') + '\n');
    return 2;
  }
  openUrl(link.url);
  console.log('\n  ' + c.green('↗') + ' ' + c.white(link.label) + '\n  ' + c.gray(link.url) + '\n');
  return 0;
}

const COMMANDS = [
  ['products',                         'pick a product with the keyboard and watch it live'],
  ['status',                           'check the status of all Nexus Planet products'],
  ['bot',                              'live stats for the Nexus Planet bot'],
  ['changelog [project] [version]',    'view version history (project: bot or cli)'],
  ['links',                            'official links'],
  ['legal',                            'privacy, terms and refund policy'],
  ['open <name>',                      'open a link in your browser (e.g. open discord)'],
  ['about',                            'what Nexus Planet is'],
  ['help [command]',                   'display help for command'],
];

const DETAILS = {
  products:  'Usage: nexus products\n\nOpens the product menu. Move with ↑/↓, Enter to open, Esc to go back, q to quit.',
  status:    'Usage: nexus status [--json]\n\nChecks Main Website and Bot. Exit code 1 if any is down.',
  bot:       'Usage: nexus bot [--json]\n\nLive view: ticking uptime, users, servers, rating, ping chart and latest comments.',
  changelog: 'Usage: nexus changelog [bot|cli] [version] [--latest] [--json]\n\nExamples:\n  nexus changelog            all bot versions, from the start\n  nexus changelog bot 8      what version 8 added\n  nexus changelog cli        CLI history',
  links:     'Usage: nexus links [websites|community|legal]',
  open:      'Usage: nexus open <name>\n\nNames: ' + Object.keys(cfg.LINKS).join(', '),
};

function help(args = []) {
  const topic = String(args[0] || '').toLowerCase();
  if (topic && DETAILS[topic]) { console.log('\n' + DETAILS[topic].split('\n').map((l) => '  ' + l).join('\n') + '\n'); return 0; }
  banner();
  console.log('Usage: ' + c.bold('nexus') + ' [options] [command]\n');
  console.log('Nexus Planet CLI — see every product, its status, live stats and updates\n');
  console.log('Options:');
  console.log('  ' + padEnd('-v, --version', 32) + 'show version');
  console.log('  ' + padEnd('-h, --help', 32) + 'display help for command\n');
  console.log('Commands:');
  for (const [n, d] of COMMANDS) console.log('  ' + c.indigo(padEnd(n, 32)) + d);
  console.log('');
  return 0;
}

const version = () => { console.log(cfg.CLI_VERSION); return 0; };

module.exports = { status, products, bot, changelog, about, links, legal, openLink, help, version };
