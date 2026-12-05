# Changelog

All notable changes to `@nexus-planet/cli` are documented here.
Versions follow Semantic Versioning.

## [0.0.2] - 2026-12-05

### Added
- Repository and issues links, so the npm page points to GitHub
- `CHANGELOG.md` and `LICENSE` (MIT) shipped with the package
- Install, update and Windows PowerShell notes in the README

### Changed
- The CLI version is now read from `package.json`
- `nexus changelog cli` matches the published versions

## [0.0.1] - 2026-12-05

First public release.

### Added
- `nexus products`: keyboard menu for Main Website, Bot, Vanta City and Changelog
- `nexus bot`: live view with ticking uptime, users, servers, rating, ping chart and latest comments
- `nexus status`: status and ping of every product, exit code 1 if one is down
- `nexus changelog [bot|cli] [version]`: version history as a dotted timeline
- `nexus links`, `nexus legal`, `nexus open <name>` and `nexus about`
- Official Discord link under every product
- `--json` output for `status`, `bot` and `changelog`
