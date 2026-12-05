'use strict';
const { CLI_VERSION, TAGLINE, LINKS } = require('./config');

const ESC = '\x1b[';
const useColor = (() => {
  if (process.env.NO_COLOR || process.argv.includes('--no-color')) return false;
  if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== '0') return true;
  return Boolean(process.stdout.isTTY);
})();

const wrapAnsi = (open, close) => (s) => (useColor ? `${ESC}${open}m${s}${ESC}${close}m` : String(s));
const rgb = (r, g, b) => wrapAnsi(`38;2;${r};${g};${b}`, 39);

const c = {
  bold: wrapAnsi(1, 22), dim: wrapAnsi(2, 22),
  indigo: rgb(129, 140, 248), purple: rgb(192, 132, 252), pink: rgb(244, 114, 182),
  green: rgb(52, 211, 153), amber: rgb(251, 191, 36), red: rgb(248, 113, 113),
  blue: rgb(96, 165, 250), gray: rgb(148, 163, 184), white: rgb(241, 245, 249),
};

const strip = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, '');
const vlen = (s) => Array.from(strip(s)).length;
const padEnd = (s, n) => s + ' '.repeat(Math.max(0, n - vlen(s)));
const width = () => Math.min(process.stdout.columns || 90, 100);
// Text that comes from the network must never carry terminal escape codes.
const clean = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').trim();
const label = (s) => c.gray(padEnd(s, 11));
const discordUrl = () => LINKS.discord.url.replace(/^https?:\/\//, '');

function wrapText(text, max) {
  const lines = [];
  let line = '';
  for (const w of String(text).split(/\s+/)) {
    if (!line) line = w;
    else if (vlen(line) + 1 + vlen(w) <= max) line += ' ' + w;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines;
}

function boxLines(title, rows, color = c.indigo) {
  const w = Math.max(vlen(title) + 1, ...rows.map(vlen));
  const out = [];
  out.push('  ' + color('╭─ ') + c.bold(c.white(title)) + color(' ' + '─'.repeat(w + 2 - vlen(title) - 3) + '╮'));
  for (const r of rows) out.push('  ' + color('│ ') + padEnd(r, w) + color(' │'));
  out.push('  ' + color('╰' + '─'.repeat(w + 2) + '╯'));
  return out;
}
const box = (title, rows, color) => boxLines(title, rows, color).join('\n');

const LOGO = [
  '███╗   ██╗███████╗██╗  ██╗██╗   ██╗███████╗',
  '████╗  ██║██╔════╝╚██╗██╔╝██║   ██║██╔════╝',
  '██╔██╗ ██║█████╗   ╚███╔╝ ██║   ██║███████╗',
  '██║╚██╗██║██╔══╝   ██╔██╗ ██║   ██║╚════██║',
  '██║ ╚████║███████╗██╔╝ ██╗╚██████╔╝███████║',
  '╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝',
];

function banner() {
  const from = [99, 102, 241], to = [217, 70, 239];
  const mix = (t) => from.map((v, i) => Math.round(v + (to[i] - v) * t));
  console.log('');
  LOGO.forEach((row, i) => console.log('  ' + rgb(...mix(i / (LOGO.length - 1)))(row)));
  console.log('');
  console.log('  ' + c.indigo('◆') + ' ' + c.bold(c.white('Nexus Planet CLI')) + '  ' + c.indigo('v' + CLI_VERSION) + c.gray('  — ' + TAGLINE));
  console.log('    ' + c.gray(discordUrl()));
  console.log('');
}

async function spinner(text, fn) {
  if (!process.stdout.isTTY) return fn();
  const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
  let i = 0;
  process.stdout.write('\x1b[?25l');
  const t = setInterval(() => process.stdout.write(`\r  ${c.indigo(frames[i++ % frames.length])} ${c.gray(text)}`), 80);
  try { return await fn(); }
  finally { clearInterval(t); process.stdout.write('\r\x1b[2K\x1b[?25h'); }
}

function stateView(state) {
  if (state === 'up') return { dot: c.green('●'), text: c.green('ONLINE') };
  if (state === 'degraded') return { dot: c.amber('●'), text: c.amber('SLOW') };
  return { dot: c.red('●'), text: c.red('OFFLINE') };
}
const pingColor = (ms) => (ms < 500 ? c.green : ms < 1200 ? c.amber : c.red);

function sparkline(vals) {
  if (!vals.length) return '';
  const ch = '▁▂▃▄▅▆▇█';
  const min = Math.min(...vals), max = Math.max(...vals);
  return vals.map((v) => ch[max === min ? 3 : Math.round(((v - min) / (max - min)) * 7)]).join('');
}

const pad2 = (n) => String(n).padStart(2, '0');
const fmtNum = (n) => Number(n).toLocaleString('en-US');
const fmtMs = (ms) => `${ms} ms`;
function fmtClock(sec) {
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return `${d}d ${pad2(h)}h ${pad2(m)}m ${pad2(s)}s`;
}

module.exports = {
  c, box, boxLines, banner, spinner, vlen, padEnd, wrapText, width, clean, label, discordUrl,
  stateView, pingColor, sparkline, fmtNum, fmtMs, fmtClock, useColor,
};
