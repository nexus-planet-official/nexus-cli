# Nexus Planet CLI

[![CI](https://github.com/nexus-planet-official/nexus-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/nexus-planet-official/nexus-cli/actions/workflows/ci.yml)

See every Nexus Planet product, its status, live stats and version history, all from your keyboard.

## Install

Requires Node.js 18 or newer.

```bash
npm install -g @nexus-planet/cli
```

Then run:

```bash
nexus
```

Try it without installing:

```bash
npx @nexus-planet/cli
```

Update or remove:

```bash
npm update -g @nexus-planet/cli
npm uninstall -g @nexus-planet/cli
```

**Windows PowerShell says "running scripts is disabled"?** Run this once, then reopen PowerShell:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Or use Command Prompt (cmd), where it works without any change.

## Commands

```
nexus                      launch screen with every command
nexus products             pick a product: Main Website, Bot, Vanta City, Changelog
nexus status               status + ping of every product (exit code 1 if one is down)
nexus bot                  live bot view (ticking uptime, users, servers, rating, ping chart, comments)
nexus changelog            bot versions from the start, newest first
nexus changelog bot 8      what version 8 added
nexus changelog cli        CLI history
nexus links                official links
nexus legal                privacy, terms and refund policy
nexus open discord         open a link in your browser
nexus help [command]       help for a command
nexus -v                   CLI version
```

Add `--json` to `status`, `bot` or `changelog` for machine-readable output.

## Keyboard

Inside `nexus products` and `nexus bot`:

| Where | Keys |
|---|---|
| Menu | `↑/↓` or `j/k` move, `Enter` open, `1-4` jump, `q` quit |
| Product view | `r` refresh, `o` open website, `d` official Discord, `Esc` back, `q` quit |
| Changelog | `↑/↓` scroll, `Tab` bot/cli, type digits to filter by version, `Backspace`, `Esc` back |

The official Discord link is shown under every product.

## Versions

- CLI: `0.0.3`, read from `package.json`
- Bot: `10.3.0.1`, set in `src/config.js` as `BOT_VERSION`

## Notes

- The support page is not checked or pinged.
- Vanta City is always shown as offline: it is not an official release yet.
- Bot numbers come from `/api/public/stats`, `/api/reviews` and the live widget on bot.nexus-planet.com.

## Testing

```bash
npm test
```

The suite uses the built-in `node:test` runner, so there is nothing to install. It covers version matching, the text helpers, the module surface and the configured links. The same command runs in CI on Node 18, 20 and 22.

## Development

Run from source:

```bash
node bin/nexus.js
```

Or link it as a global command:

```bash
npm link
```

Where to edit:

- `src/changelog.js` bot and CLI version history
- `src/content.js` text of `nexus about`
- `src/config.js` products, links, bot version

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the local workflow, commit style and release steps.

## License

MIT
