# Contributing

## Requirements

- Node.js 18 or newer
- No other dependencies

## Local workflow

```bash
git clone https://github.com/nexus-planet-official/nexus-cli.git
cd nexus-cli
npm test
```

Run the CLI from source with `node bin/nexus.js`, or link it as a global command with `npm link`.

## Making a change

1. Create a branch from `main`.
2. Keep the change focused on one thing.
3. Run `npm test` before opening a pull request.
4. Explain what changed and why in the pull request.

## Commit messages

Use conventional commit prefixes:

- `feat:` a new command or option
- `fix:` a bug fix
- `docs:` documentation only
- `test:` tests only
- `ci:` workflows
- `chore:` tooling and metadata

## Releases

1. Update `package.json`, `CHANGELOG.md`, `src/changelog.js` and the version in the README.
2. Merge to `main` and wait for CI.
3. Tag the release with the version number, for example `0.0.3`.
4. Run `npm publish`.
5. Publish the GitHub release with the changelog entry.
