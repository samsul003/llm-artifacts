# Contributing

Contributions are welcome: a new artifact, a harness package, or a fix to one.

**Create a branch**

Fork the repo. Name the branch `<issue-number>-<short-description>`, for example:

```bash
git switch -c 45-contributing-guidelines
```

**Check your change**

Run the tests:

```bash
npm test
```

Check the formatting:

```bash
npm run lint:files
```

Check the workflow files:

```bash
npm run lint:workflows
```

Check the types:

```bash
npm run lint:types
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
- [Good to Know](docs/good-to-know.md)
- [Writing style](docs/writing-style.md)
