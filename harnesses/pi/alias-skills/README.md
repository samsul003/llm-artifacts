# @llm-artifacts/pi-alias-skills

A Pi extension that registers `/<package>:<skill>` for the skills of installed Pi packages, so `/helix:review-code` runs the same skill as `/skill:review-code`.

```
pi install npm:@llm-artifacts/pi-alias-skills
```

Example: with `@llm-artifacts/helix` installed, `/helix:review-code` starts the `review-code` skill.

It registers nothing when no package with skills is installed.
