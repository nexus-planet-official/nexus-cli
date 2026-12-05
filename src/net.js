'use strict';
const { CLI_VERSION } = require('./config');

async function probe(url, { timeout = 8000, text = false, json = false } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const started = performance.now();
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'user-agent': `nexus-planet-cli/${CLI_VERSION}`, accept: json ? 'application/json' : '*/*' },
    });
    const ms = Math.round(performance.now() - started);
    const out = { ok: res.status < 400, status: res.status, ms };
    if (text || json) {
      try {
        const body = await res.text();
        if (text) out.text = body;
        if (json) out.json = JSON.parse(body);
      } catch {}
    } else {
      try { await res.body?.cancel(); } catch {}
    }
    return out;
  } catch (e) {
    const code = e.name === 'AbortError' ? 'timeout' : (e.cause && (e.cause.code || e.cause.message)) || e.message || 'error';
    return { ok: false, status: 0, ms: null, error: String(code) };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { probe };
