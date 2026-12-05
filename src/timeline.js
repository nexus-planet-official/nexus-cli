'use strict';
const { c, wrapText, width } = require('./ui');

const TAGS = {
  added:    () => c.green('+ added   '),
  improved: () => c.blue('↑ improved'),
  fixed:    () => c.amber('✔ fixed   '),
  note:     () => c.gray('· note    '),
}; =
const vlabel = (v) => (/^\d/.test(v) ? 'v' + v : v);

function matchVersion(entry, q) {
  q = String(q || '').trim().replace(/^v/i, '');
  if (!q) return true;
  const v = entry.version;
  if (v === q || v.startsWith(q + '.')) return true;
  return !q.includes('.') && v.split('.')[0] === q;
}

function timelineLines(entries, { latest = null, atStart = false } = {}) {
  const textWidth = Math.max(30, width() - 20);
  const bar = c.indigo('│');
  const out = [''];
  entries.forEach((e) => {
    const isLatest = latest && e.version === latest;
    const head = [c.bold(c.white(vlabel(e.version)))];
    if (e.date) head.push(c.gray(e.date));
    if (isLatest) head.push(c.green('CURRENT'));
    out.push(`  ${isLatest ? c.green('●') : c.indigo('●')}  ${head.join(c.gray('  ·  '))}`);
    out.push(`  ${bar}  ${c.bold(e.title)}`);
    out.push(`  ${bar}`);
    for (const [type, text] of e.items) {
      wrapText(text, textWidth).forEach((ln, i) => {
        const tag = i === 0 ? (TAGS[type] || TAGS.note)() : ' '.repeat(10);
        out.push(`  ${bar}  ${tag}  ${c.white(ln)}`);
      });
    }
    out.push(`  ${bar}`);
  });
  if (atStart) out.push(`  ${c.gray('◌')}  ${c.gray('The beginning')}`);
  out.push('');
  return out;
}

module.exports = { timelineLines, matchVersion, vlabel };
