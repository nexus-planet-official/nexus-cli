'use strict';
const readline = require('readline');
const ui = require('./ui');
const { c, boxLines, padEnd, wrapText, fmtNum, fmtMs, fmtClock, sparkline, label, stateView, pingColor, discordUrl } = ui;
const cfg = require('./config');
const data = require('./data');
const { openUrl } = require('./open');
const CHANGELOG = require('./changelog');
const { timelineLines, matchVersion } = require('./timeline');

const ITEMS = [
  { id: 'site', label: 'Nexus Main Website' },
  { id: 'bot', label: 'Nexus Planet Bot' },
  { id: 'vanta', label: 'Vanta City (FiveM)' },
  { id: 'changelog', label: 'Changelog' },
];

const keys = (pairs) => '  ' + pairs.map(([k, d]) => c.indigo(k) + ' ' + c.gray(d)).join(c.gray('  ·  '));
const header = (title, right = '') => `  ${c.indigo('◆')} ${c.bold(c.white(title))}${right ? '   ' + right : ''}`;
const dash = c.gray('—');

function run(startId) {
  const out = process.stdout;
  const S = {
    view: startId === 'bot' ? 'bot' : 'menu', cursor: startId === 'bot' ? 1 : 0,
    sites: null, bot: null, botHist: [], siteHist: { site: [], bot: [] },
    fetching: false, flash: '', clTab: 'bot', clFilter: '', clScroll: 0,
  };
  const find = (key) => (S.sites ? S.sites.find((s) => s.key === key) : null);
  let flashTimer = null;
  let quit = () => {};

  async function refresh() {
    if (S.fetching) return;
    S.fetching = true;
    try {
      const [sites, bot] = await Promise.all([data.collectSites(), data.collectBot()]);
      S.sites = sites; S.bot = bot;
      for (const s of sites) {
        if (s.ms != null) { const h = S.siteHist[s.key]; h.push(s.ms); if (h.length > 30) h.shift(); }
      }
      if (bot.ping != null) { S.botHist.push(bot.ping); if (S.botHist.length > 30) S.botHist.shift(); }
    } catch { /* keep the last good data */ }
    S.fetching = false;
    draw();
  }

  function flash(msg) {
    S.flash = msg;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { S.flash = ''; draw(); }, 2500);
    draw();
  }

  function menuFrame() {
    const body = ['', header(`Nexus Planet CLI  v${cfg.CLI_VERSION}`), '', '  ' + c.gray('Select a product'), ''];
    ITEMS.forEach((it, i) => {
      const sel = i === S.cursor;
      const name = sel ? c.bold(c.white(it.label)) : c.white(it.label);
      let status;
      if (it.id === 'vanta') status = c.gray('○ ') + c.amber('NOT RELEASED');
      else if (it.id === 'changelog') status = c.gray('version history');
      else {
        const s = find(it.id);
        if (!s) status = c.gray('checking…');
        else {
          const v = stateView(s.state);
          status = `${v.dot} ${padEnd(v.text, 8)}${s.ms != null ? pingColor(s.ms)(fmtMs(s.ms)) : ''}`;
        }
      }
      body.push(`  ${sel ? c.indigo('❯') : ' '} ${c.gray(i + 1 + '.')} ${padEnd(name, 24)}${status}`);
    });
    return { body, footer: ['', keys([['↑/↓', 'move'], ['Enter', 'open'], ['1-4', 'jump'], ['q', 'quit']])] };
  }

  const discordBlock = () => ['', `  ${c.indigo('◆')} ${c.gray('Official Discord')}  ${c.white(discordUrl())}`];

  function botFrame() {
    const s = find('bot');
    const badge = s ? (() => { const v = stateView(s.state); return `${v.dot} ${v.text}`; })() : c.gray('● checking…');
    const b = S.bot;
    const body = ['', header(`Nexus Planet Bot  v${cfg.BOT_VERSION}`, badge), ''];
    if (!b) body.push('  ' + c.gray('Loading…'));
    else if (!b.reachable) body.push(...boxLines('Live', [c.red('● Bot API unreachable'), c.gray('Will keep trying…')], c.red));
    else {
      const up = b.startedAt ? Math.max(0, Math.floor(Date.now() / 1000) - b.startedAt) : null;
      const pingTxt = b.ping != null ? pingColor(b.ping * 3)(padEnd(fmtMs(b.ping), 8)) + c.indigo(sparkline(S.botHist)) : dash;
      const siteTxt = b.siteMs != null ? pingColor(b.siteMs)(padEnd(fmtMs(b.siteMs), 8)) + c.indigo(sparkline(S.siteHist.bot)) : dash;
      body.push(...boxLines('Live', [
        label('Uptime') + (up != null ? c.bold(c.green(fmtClock(up))) : dash),
        label('Servers') + (b.servers != null ? c.bold(c.white(fmtNum(b.servers))) : dash),
        label('Users') + (b.users != null ? c.bold(c.white(fmtNum(b.users))) : dash),
        label('Rating') + (b.rating != null ? c.amber('★ ' + b.rating.toFixed(1)) + c.gray(`  (${b.reviews} review${b.reviews === 1 ? '' : 's'})`) : dash),
        label('API ping') + pingTxt,
        label('Website') + siteTxt,
        label('Build') + (b.build ? c.white('V' + b.build) : dash),
      ]));
      const rows = [];
      if (!b.recent.length) rows.push(c.gray('No comments yet'));
      b.recent.slice(0, 4).forEach((r, i) => {
        if (i) rows.push('');
        rows.push(c.amber('★'.repeat(r.rating)) + c.gray('☆'.repeat(5 - r.rating)) + '  ' + c.bold(c.white(r.username)) + (r.date ? c.gray('  · ' + r.date) : ''));
        if (r.comment) wrapText(r.comment, 56).slice(0, 2).forEach((ln) => rows.push('  ' + c.gray(ln)));
      });
      body.push('', ...boxLines('Latest comments', rows));
    }
    body.push(...discordBlock());
    return { body, footer: ['', keys([['r', 'refresh'], ['o', 'bot website'], ['d', 'Discord'], ['Esc', 'back'], ['q', 'quit']]), S.flash ? '  ' + c.green(S.flash) : ''] };
  }

  function siteFrame() {
    const s = find('site');
    const body = ['', header('Nexus Main Website', s ? (() => { const v = stateView(s.state); return `${v.dot} ${v.text}`; })() : c.gray('● checking…')), ''];
    if (!s) body.push('  ' + c.gray('Checking…'));
    else {
      body.push(...boxLines('Main Website', [
        label('Status') + stateView(s.state).text,
        label('Response') + (s.ms != null ? pingColor(s.ms)(padEnd(fmtMs(s.ms), 8)) + c.indigo(sparkline(S.siteHist.site)) : dash),
        label('HTTP') + (s.status ? c.white(String(s.status)) : c.red(s.error || '—')),
        label('URL') + c.white(s.url),
      ]));
    }
    body.push(...discordBlock());
    return { body, footer: ['', keys([['r', 'refresh'], ['o', 'website'], ['d', 'Discord'], ['Esc', 'back'], ['q', 'quit']]), S.flash ? '  ' + c.green(S.flash) : ''] };
  }

  function vantaFrame() {
    const v = data.vantaCity();
    const body = ['', header(`${v.name} · FiveM`, c.red('● OFFLINE')), ''];
    body.push(...boxLines(`${v.name} · FiveM`, [
      c.red('●') + ' ' + c.bold(c.red('OFFLINE')),
      '',
      c.white(v.note + '.'),
      c.gray('Follow the official Discord for the opening date.'),
    ], c.red));
    body.push(...discordBlock());
    return { body, footer: ['', keys([['d', 'Discord'], ['Esc', 'back'], ['q', 'quit']]), S.flash ? '  ' + c.green(S.flash) : ''] };
  }

  function changelogFrame() {
    const all = CHANGELOG[S.clTab];
    const list = all.filter((e) => matchVersion(e, S.clFilter));
    const title = S.clTab === 'bot' ? 'Nexus Planet Bot' : 'Nexus Planet CLI';
    const head = ['', header(`Changelog · ${title}`, c.gray(`${list.length} version${list.length === 1 ? '' : 's'}`)),
      '  ' + c.gray('Version: ') + (S.clFilter ? c.bold(c.white(S.clFilter)) + c.indigo('▌') : c.gray('type a number, e.g. 8'))];
    const lines = timelineLines(list, {
      latest: S.clTab === 'bot' ? cfg.BOT_VERSION : cfg.CLI_VERSION,
      atStart: list.length > 0 && list[list.length - 1] === all[all.length - 1],
    });
    if (!list.length) lines.push('  ' + c.amber('No version matches "' + S.clFilter + '"'), '');
    const avail = Math.max(5, (out.rows || 30) - head.length - 3);
    S.clScroll = Math.max(0, Math.min(S.clScroll, lines.length - avail));
    return {
      body: [...head, ...lines.slice(S.clScroll, S.clScroll + avail)],
      footer: ['', keys([['↑/↓', 'scroll'], ['Tab', 'bot/cli'], ['0-9', 'version'], ['Esc', 'back'], ['q', 'quit']])],
    };
  }

  const FRAMES = { menu: menuFrame, bot: botFrame, site: siteFrame, vanta: vantaFrame, changelog: changelogFrame };

  function draw() {
    const { body, footer } = FRAMES[S.view]();
    const rows = (out.rows || 30) - 1;
    const room = Math.max(0, rows - footer.length);
    const lines = [...body.slice(0, room), ...footer];
    out.write('\x1b[H' + lines.map((l) => l + '\x1b[K').join('\n') + '\x1b[J');
  }

  function openItem(id) {
    if (id === 'changelog') { S.view = 'changelog'; S.clScroll = 0; }
    else S.view = id;
    draw();
  }

  function onKey(str, key = {}) {
    if (key.ctrl && key.name === 'c') return quit();
    const name = key.name;

    if (S.view === 'menu') {
      if (name === 'up' || name === 'k') S.cursor = (S.cursor + ITEMS.length - 1) % ITEMS.length;
      else if (name === 'down' || name === 'j') S.cursor = (S.cursor + 1) % ITEMS.length;
      else if (name === 'return' || name === 'right' || name === 'l') return openItem(ITEMS[S.cursor].id);
      else if (/^[1-9]$/.test(str || '') && Number(str) <= ITEMS.length) { S.cursor = Number(str) - 1; return openItem(ITEMS[S.cursor].id); }
      else if (name === 'q') return quit();
      return draw();
    }

    if (S.view === 'changelog') {
      if (name === 'q' && !S.clFilter) return quit();
      if (name === 'up') S.clScroll -= 1;
      else if (name === 'down') S.clScroll += 1;
      else if (name === 'pageup') S.clScroll -= 10;
      else if (name === 'pagedown') S.clScroll += 10;
      else if (name === 'home') S.clScroll = 0;
      else if (name === 'end') S.clScroll = 9999;
      else if (name === 'tab') { S.clTab = S.clTab === 'bot' ? 'cli' : 'bot'; S.clScroll = 0; }
      else if (name === 'backspace') { S.clFilter = S.clFilter.slice(0, -1); S.clScroll = 0; }
      else if (name === 'escape') { if (S.clFilter) { S.clFilter = ''; S.clScroll = 0; } else S.view = 'menu'; }
      else if (name === 'left') S.view = 'menu';
      else if (/^[0-9.]$/.test(str || '')) { S.clFilter += str; S.clScroll = 0; }
      else if (name === 'q') return quit();
      return draw();
    }

    if (name === 'q') return quit();
    if (name === 'escape' || name === 'left' || name === 'backspace') { S.view = 'menu'; return draw(); }
    if (name === 'r' && S.view !== 'vanta') { flash('Refreshing…'); return refresh(); }
    if (name === 'd') { openUrl(cfg.LINKS.discord.url); return flash('Opening the official Discord in your browser…'); }
    if (name === 'o' && S.view !== 'vanta') {
      const l = S.view === 'bot' ? cfg.LINKS.bot : cfg.LINKS.site;
      openUrl(l.url);
      return flash(`Opening ${l.label} in your browser…`);
    }
    return draw();
  }

  return new Promise((resolve) => {
    const tick = setInterval(draw, 1000);
    const poll = setInterval(refresh, 8000);

    quit = function () {
      clearInterval(tick); clearInterval(poll); clearTimeout(flashTimer);
      process.stdin.removeListener('keypress', onKey);
      out.removeListener('resize', draw);
      try { process.stdin.setRawMode(false); } catch { /* ignore */ }
      process.stdin.pause();
      out.write('\x1b[?25h\x1b[?1049l');
      resolve(0);
    };

    readline.emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('keypress', onKey);
    out.on('resize', draw);
    out.write('\x1b[?1049h\x1b[?25l');
    draw();
    refresh();
  });
}

module.exports = { run };
