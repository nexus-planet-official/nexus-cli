'use strict';
const { SITES, API, LINKS } = require('./config');
const { probe } = require('./net');
const { clean } = require('./ui');

const classify = (r) => (!r.ok ? 'down' : r.ms > 2500 ? 'degraded' : 'up');

async function collectSites() {
  return Promise.all(SITES.map(async (s) => {
    const r = await probe(s.url, { timeout: 8000 });
    return { key: s.key, name: s.name, url: s.url, state: classify(r), status: r.status, ms: r.ms, error: r.error || null };
  }));
}

async function collectBot() {
  const [home, stats, reviews] = await Promise.all([
    probe(LINKS.bot.url, { timeout: 10000, text: true }),
    probe(API.stats, { timeout: 8000, json: true }),
    probe(API.reviews, { timeout: 8000, json: true }),
  ]);

  const out = {
    reachable: Boolean(home.ok || stats.ok),
    servers: null, users: null, ping: null, build: null, siteMs: home.ms,
    startedAt: null, rating: null, reviews: null, recent: [],
  };

  if (stats.ok && stats.json) {
    if (Number.isFinite(Number(stats.json.servers))) out.servers = Number(stats.json.servers);
    if (Number.isFinite(Number(stats.json.users))) out.users = Number(stats.json.users);
  }

  if (home.ok && home.text) {
    const ts  = /botStartTimestamp\s*=\s*parseInt\("(\d+)"/.exec(home.text);
    const lat = /currentLatency\s*=\s*parseInt\("(\d+)"/.exec(home.text);
    const ver = /font-mono">\s*V(\d+(?:\.\d+)*)\s*</.exec(home.text);
    if (ts && Number(ts[1]) > 0) out.startedAt = Number(ts[1]);
    if (lat && Number(lat[1]) > 0) out.ping = Number(lat[1]);
    if (ver) out.build = ver[1];
  }

  if (reviews.ok && reviews.json && Array.isArray(reviews.json.reviews) && reviews.json.reviews.length) {
    const list = reviews.json.reviews;
    out.reviews = list.length;
    out.rating = list.reduce((a, r) => a + (Number(r.rating) || 0), 0) / list.length;
    out.recent = list
      .slice()
      .sort((a, b) => (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0))
      .slice(0, 5)
      .map((r) => ({
        username: clean(r.username) || 'user',
        rating: Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0))),
        comment: clean(r.comment),
        date: r.created_at ? String(r.created_at).slice(0, 10).replace(/[^0-9-]/g, '') : '',
      }));
  }
  return out;
}

function vantaCity() {
  return { name: 'Vanta City', state: 'unreleased', note: 'Not an official release yet' };
}

module.exports = { collectSites, collectBot, vantaCity };
