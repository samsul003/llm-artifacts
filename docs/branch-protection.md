# Branch Protection

`main` is protected by the ruleset `llm-artifacts-protect-main`, set in GitHub repo settings under Rulesets. A ruleset has a bypass list, and the release workflow needs it to push straight to `main`.

**Rules in the ruleset**

| Rule                            | Setting                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Require PR before merge         | Enable — 0 approving reviews (solo repo; bump to 1 when adding collaborators)                                             |
| Require conversation resolution | Enable — all review comments on a PR must be resolved before merge                                                        |
| Require status checks to pass   | Enable — the `test` job (from GitHub Actions) must pass before a PR can merge. "Require branches to be up to date" is off |
| Restrict deletions              | Enable — prevents branch deletion                                                                                         |
| Block force pushes              | Enable — prevents force pushes                                                                                            |

**Bypass list**

- **Repository admin** — allows admins to merge PRs
- **Repo owner** — allows the owner to push to `main`
- **The release GitHub App** — allows the release workflow to push the release commit and tags directly to `main`

The bypass list also lets the owner and admins merge a PR whose `test` check failed. The check is enforced for everyone else.

**Settings to avoid**

- Do not add a separate classic branch protection rule for `main`, because it is enforced on top of the ruleset and ignores the ruleset bypass list, which blocks the release push.
- Do not enable **Restrict updates** on personal repos. GitHub does not honour role-based bypasses for that rule on personal accounts, which blocks PR merges even for the repo owner.
