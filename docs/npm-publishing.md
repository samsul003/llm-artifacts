# npm Publishing

The release and prerelease jobs publish each artifact and harness package to npm with `npm publish`. The jobs authenticate with the repository secret `LLM_ARTIFACTS_NPM_TOKEN`, a granular npm token with Bypass 2FA and the `@llm-artifacts` scope.

**Rules**

- A version that is already on npm is skipped, so a rerun does not fail.
- A prerelease is published under the `canary` dist-tag, never `latest`.
- A failed publish does not rerun on its own, because `pipeline-on-production.yml` skips a push whose commit message starts with `chore(release):`.

To recover from a failed publish, run `manual-npm-publish-on-failure.yml` by hand. It publishes every artifact whose current version is not on npm.
