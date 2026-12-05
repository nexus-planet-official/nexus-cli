'use strict';

const CLI_VERSION = '0.0.1';
const BOT_VERSION = '10.3.0.1';
const TAGLINE = 'The Future is Here';

const BASE = 'https://bot.nexus-planet.com';
const MAIN = 'https://nexus-planet.com/';

const SITES = [
  { key: 'site', name: 'Nexus Main Website', url: MAIN },
  { key: 'bot',  name: 'Nexus Planet Bot',   url: `${BASE}/` },
];

const API = {
  stats:   `${BASE}/api/public/stats`,
  reviews: `${BASE}/api/reviews`,
};

// `nexus links` / `nexus open <name>`
const LINKS = {
  site:      { group: 'Websites',  label: 'Main Website',      url: MAIN },
  bot:       { group: 'Websites',  label: 'Bot Website',       url: `${BASE}/` },
  dashboard: { group: 'Websites',  label: 'Control Panel',     url: `${BASE}/dashboard` },
  premium:   { group: 'Websites',  label: 'Premium',           url: `${BASE}/premium` },
  pricing:   { group: 'Websites',  label: 'Pricing',           url: `${BASE}/pricing` },
  discord:   { group: 'Community', label: 'Official Discord',  url: 'https://discord.gg/BbX5ZpVAxp' },
  invite:    { group: 'Community', label: 'Add the Bot',       url: 'https://discord.com/oauth2/authorize?client_id=1377894952935362630&permissions=8&integration_type=0&scope=bot+applications.commands' },
  privacy:   { group: 'Legal',     label: 'Privacy Policy',    url: `${BASE}/privacy` },
  terms:     { group: 'Legal',     label: 'Terms of Service',  url: `${BASE}/terms` },
  refund:    { group: 'Legal',     label: 'Refund Policy',     url: `${BASE}/refund` },
};

module.exports = { CLI_VERSION, BOT_VERSION, TAGLINE, BASE, MAIN, SITES, API, LINKS };
