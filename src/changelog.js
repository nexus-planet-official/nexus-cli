'use strict';
module.exports = {
  bot: [
    { version: '10.3.0.1', date: null, title: 'Current release', items: [
      ['note', 'The version running today on bot.nexus-planet.com'],
      ['improved', 'Everything below, managed from one dashboard in Arabic or English'],
    ] },
    { version: '10.0', date: null, title: 'The Smart Era', items: [
      ['added', 'Smart AI assistant and learning knowledge base'],
      ['added', 'Neural Shield, Captcha verification and Auto-Quarantine'],
    ] },
    { version: '9.0', date: null, title: 'Teams & Operations', items: [
      ['added', 'Staff Center: attendance, shifts, leave and devices'],
      ['added', 'Scheduler, reminders, temp channels and backups'],
      ['added', 'Embed maker, analytics and billing'],
    ] },
    { version: '8.0', date: null, title: 'The Dashboard', items: [
      ['added', 'Web dashboard: manage the whole bot from your browser'],
      ['added', 'Protection, tickets, levels, economy, welcome and giveaways as dashboard modules'],
      ['improved', 'Settings no longer live only inside slash commands'],
    ] },
    { version: '7.0', date: null, title: 'More in chat', items: [
      ['added', 'Games, voice tools and polls'],
      ['note', 'Still no dashboard: everything ran through / commands'],
    ] },
    { version: '5.0', date: null, title: 'Community tools', items: [
      ['added', 'Levels & XP, economy and welcome messages'],
      ['added', 'Tickets and auto-responder'],
    ] },
    { version: '3.0', date: null, title: 'Protection', items: [
      ['added', 'Moderation commands'],
      ['added', 'Anti-Nuke and Anti-Raid'],
    ] },
    { version: '1.0', date: null, title: 'Launch', items: [
      ['note', 'First release of the Nexus Planet Discord bot. Slash commands only.'],
    ] },
  ],
  cli: [
    { version: '0.0.3', date: '2026-12-09', title: 'Stability & tests', items: [
      ['fixed', 'nexus changelog failed to start because of a stray token in src/timeline.js'],
      ['added', 'A dependency-free test suite, run with npm test'],
      ['added', 'CI on Node 18, 20 and 22'],
      ['improved', 'The version shown in the README now matches package.json'],
    ] },
    { version: '0.0.2', date: '2026-12-05', title: 'Docs & links', items: [
      ['added', 'Repository and issues links on the npm page'],
      ['added', 'CHANGELOG.md and LICENSE (MIT) shipped with the package'],
      ['improved', 'README: install, update and Windows PowerShell notes'],
      ['improved', 'CLI version is read from package.json'],
    ] },
    { version: '0.0.1', date: '2026-12-05', title: 'First release', items: [
      ['added', 'Keyboard menu: pick Main Website, Bot or Vanta City'],
      ['added', 'Live bot view: ticking uptime, users, servers, rating, ping chart and latest comments'],
      ['added', 'Official Discord link under every product'],
      ['added', 'Changelog by project and version (nexus changelog bot 8)'],
      ['added', 'Status checks, links and legal pages'],
    ] },
  ],
};
