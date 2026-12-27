# Contributing

Contributions are welcome: a new artifact, a harness package, or a fix to one.

**Create a branch**

Fork the repo. Name the branch `<issue-number>-<short-description>`, for example:

```bash
git switch -c 45-contributing-guidelines
```

**Check your change**

Run the tests with coverage:

```bash
npm test
```

Run the Claude Code plugin tests:

```bash
npm run test:claude
```

Run every `lint:*` script with `npm run <script>`: `lint:files`, `lint:workflows`, `lint:source-code` and `lint:types`. Check that `marketplace.json` matches the plugin folders:

```bash
node lib/scripts/checkMarketplaceEntries.ts
```

After a change to a harness package or to the code in `lib/` that a harness package imports, rebuild the bundles and commit them:

```bash
npm run build:harnesses
```

Validate the helix plugin:

```bash
claude plugin validate artifacts/helix
```

**Open a pull request**

Open the PR against `main`. A squash merge uses the PR title as the commit subject, and its type decides the release: `feat:` releases a minor version, `fix:` a patch and a breaking change a major. A title with no type releases nothing.

**What happens to your change**

- A push to your branch runs `pipeline-on-stage`. It publishes a prerelease of each changed artifact to npm under `canary`.
- A merge into `main` runs `pipeline-on-production`. It releases each artifact that has a `feat`, `fix` or breaking commit since its last tag.

**Read more**

- [Artifact Versioning](docs/artifact-versioning.md)
- [CI workflows](docs/ci-workflows.md)
- [CI troubleshooting](docs/ci-troubleshooting.md)
- [Branch protection](docs/branch-protection.md)
- [npm publishing](docs/npm-publishing.md)
- [Testing and linting](docs/testing-and-linting.md)
- [TypeScript and Vite config](docs/typescript-config.md)
- [Good to Know](docs/good-to-know.md)
- [Code conventions](AGENTS.md#code)
- [Writing style](docs/writing-style.md)
