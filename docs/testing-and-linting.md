# Testing and Linting

Run the checks that CI runs on your own machine before you push. Use Node 26, and run every command from the repo root.

**Steps**

1. Install the dependencies and the git hooks:

   ```bash
   npm install
   ```

2. Install the two tools that are not npm packages:

   ```bash
   brew install actionlint betterleaks
   ```

   `actionlint` does not check the composite actions.

3. Run the checks. Each one passes when it exits with code 0:

   | Command                                             | What it does                                                                                              |
   | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
   | `npm run lint:files`                                | Checks the formatting of every file with Prettier                                                         |
   | `npm run repair:files`                              | Fixes what `lint:files` reports                                                                           |
   | `npm run lint:workflows`                            | Checks the files in `.github/workflows/` with `actionlint`                                                |
   | `npm run lint:source-code`                          | Finds import cycles, imports against the code layers and misordered functions with Oxlint                 |
   | `node tooling/artifacts/checkMarketplaceEntries.ts` | Checks that `marketplace.json` lists every plugin folder and points only at folders that exist            |
   | `node tooling/artifacts/checkPackageVisibility.ts`  | Checks that a package under `packages/shared` is private and no other package is                          |
   | `node tooling/artifacts/checkSharedDependencies.ts` | Checks that no publishable package lists a shared package in `dependencies`                               |
   | `npx claude plugin validate . --strict`             | Validates `marketplace.json` and every plugin manifest with the pinned Claude Code CLI, warnings included |
   | `npm run lint:types`                                | Quick local type check of every project with `tsc -b`. `npm test` runs the same check                     |
   | `npm run build:extensions`                          | Rebuilds the bundle of every extension that has a `build` script                                          |
   | `npm test`                                          | Runs the Vitest tests, type-checks every project and prints a coverage table                              |
   | `npm run test:claude`                               | Runs `claude plugin test` in each Claude Code plugin                                                      |

4. Confirm that the committed bundles are current. After `npm run build:extensions`, this command exits with code 0 when nothing in `packages/extensions/` changed:

   ```bash
   git diff --exit-code -- packages/extensions
   ```

**Git hooks**

| Hook         | Runs                                              | Stops the commit when                                                  |
| ------------ | ------------------------------------------------- | ---------------------------------------------------------------------- |
| `commit-msg` | commitlint                                        | the message is not a valid conventional commit                         |
| `pre-commit` | `betterleaks stdin --git-diff` on the staged diff | the staged changes contain a secret, or `betterleaks` is not installed |

- The `pre-commit` hook runs only the secret scan, so no lint runs at commit time. Run the commands above before you push.
- The enforced check is the required `test` status check in CI, which also scans the full history for secrets.
- `git commit --no-verify` skips both hooks, so the CI scan is the check that cannot be skipped.
