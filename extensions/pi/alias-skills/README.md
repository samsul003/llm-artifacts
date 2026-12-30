# @llm-artifacts/pi-alias-skills

A Pi extension that aliases the skills of installed packages as `/<package>:<skill>`.

Pi starts a package skill with:

```
/skill:review-code
```

With `@llm-artifacts/helix` installed, the extension aliases that skill as:

```
/helix:review-code
```

Install the extension:

```bash
pi install npm:@llm-artifacts/pi-alias-skills
```

Remove the extension:

```bash
pi remove npm:@llm-artifacts/pi-alias-skills
```
