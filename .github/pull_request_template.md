## Title and commits

- [ ] The PR title and each commit start with a conventional commit type, such as `feat:`, `fix:` or `chore:`.
- [ ] I know the commit type decides the release. `feat` and `fix` release an artifact, and other types do not.

## Checks

- [ ] `npm run lint:files`
- [ ] `npm run lint:workflows`
- [ ] `npm run lint:source-code`
- [ ] `node tooling/artifacts/checkMarketplaceEntries.ts`
- [ ] `npm test`
- [ ] `claude plugin validate packages/skills/helix`
