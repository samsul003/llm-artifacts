# CI Troubleshooting

Failures in the CI pipeline. Each entry starts with the symptom you see in the log.

## A shell step fails and the log does not show which command

| Part  | Detail                                                                                                                                                           |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cause | The log shows only the exit code of the step                                                                                                                     |
| Check | Add `set -x` at the top of the `run` block to print every command and its arguments before it runs. The last printed line before the exit is the failing command |
| Fix   | Fix that command, then remove `set -x`, because it leaks environment variable values into logs                                                                   |

## The push in the release job is rejected with `GH013`

| Part  | Detail                                                                                       |
| ----- | -------------------------------------------------------------------------------------------- |
| Cause | A ruleset blocked the push                                                                   |
| Check | The release GitHub App is in the `llm-artifacts-protect-main` bypass list with mode "Always" |
| Fix   | Add the App to the bypass list. See [Branch Protection](branch-protection.md)                |

## The push in the release job is rejected with `GH006`

| Part  | Detail                                                                                           |
| ----- | ------------------------------------------------------------------------------------------------ |
| Cause | A classic branch protection rule blocked the push                                                |
| Check | A classic rule exists for `main`                                                                 |
| Fix   | Remove the classic rule and keep only the ruleset. See [Branch Protection](branch-protection.md) |

## The push in the release job is rejected with neither code

| Part  | Detail                                                                         |
| ----- | ------------------------------------------------------------------------------ |
| Cause | The release GitHub App has no token or is not installed                        |
| Check | The `generate app token` step succeeded, and the App is installed on this repo |
| Fix   | Fix the failing step, or install the App on this repo                          |

## The `test` job fails

The steps run in order, and the first failing step stops the job, so the jobs after it are skipped. Find the failing step in the log:

| Failing step               | What the log shows                                                                                                           | Fix                                                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `restore node_modules`     | A cache miss, because the `install` job did not save the cache                                                               | Re-run the workflow from the `install` job                                                                                                  |
| `lint files`               | The files Prettier would change                                                                                              | Run `npm run repair:files` and commit the result                                                                                            |
| `lint workflows`           | The workflow file, the line and the rule                                                                                     | Fix the workflow file, then run `npm run lint:workflows`                                                                                    |
| `validate marketplace`     | The error or warning that `claude plugin validate` prints, such as a reserved plugin name                                    | Rename the plugin or fix the field it names, then run `npx claude plugin validate . --strict`                                               |
| `lint source code`         | The file, the line and the rule that Oxlint reports                                                                          | Fix the import or the function order, then run `npm run lint:source-code`                                                                   |
| `lint marketplace`         | The plugin folder or entry that does not match                                                                               | Add or fix its entry in `.claude-plugin/marketplace.json`, then run `node tooling/artifacts/checkMarketplaceEntries.ts`                     |
| `lint package visibility`  | The package that is private outside `packages/shared`, or public inside it                                                   | Set `"private": true` on a shared package and remove it from any other package, then run `node tooling/artifacts/checkPackageVisibility.ts` |
| `lint shared dependencies` | The package and the shared package it lists                                                                                  | Move the shared package from `dependencies` to `devDependencies`, then run `node tooling/artifacts/checkSharedDependencies.ts`              |
| `verify extension build`   | The diff of a bundle that is out of date                                                                                     | Run `npm run build:extensions` and commit the result                                                                                        |
| `run tests`                | The failing test and the expected and received values, or a `TypeCheckError` with the file and line, then the coverage table | Run `npm test` locally                                                                                                                      |
| `run claude plugin tests`  | The plugin tests that fail                                                                                                   | Run `npm run test:claude` locally                                                                                                           |
