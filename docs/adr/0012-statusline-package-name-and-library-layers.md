# 0012 — Statusline package name and library layers

## Table of Contents

- [Status](#status)
- [Context](#context)
- [Decisions](#decisions)
- [Consequences](#consequences)

## Status

Accepted — replaces the package name `@llm-artifacts/statusline-core`, which [0011](0011-workspace-packages-layout.md) decision 2 gives as its example of a shared package. The rest of 0011 is unchanged.

## Context

The shared package `packages/shared/statusline` started as `statusline-core`, a set of format helpers. It is now a library with three layers, `adapter/`, `core/` and `renderer/`, behind one function. The name `core` no longer fits, because `core/` is one of its layers. Two things follow:

- The package name in the example of 0011 decision 2 is out of date.
- The layers only work if they stay apart, and nothing in 0011 says how a library package is checked for that.

Rejected alternatives:

- **Keep `statusline-core`** — rejected. The name says the package is the core, and the core is one layer inside it.
- **Edit 0011** — rejected. An accepted ADR is not edited.
- **One subpath export for each layer** — rejected. A host needs only the function `statusline` and its types, so the package exports only its root.

## Decisions

| #   | Decision                                                                                                                                                                                                                | Status   | Reason                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| 1   | The shared package of the statuslines is named `@llm-artifacts/statusline`                                                                                                                                              | Accepted | The name no longer claims to be one layer of itself                                       |
| 2   | A shared library package may have layers as top-level folders of `src/`. Lint fails when an inner layer imports an outer one: `core/` imports neither `adapter/` nor `renderer/`, and those two never import each other | Accepted | The dependency direction is checked, as the import rule is                                |
| 3   | A host imports only the root of a library package, and the `exports` map lists only that root                                                                                                                           | Accepted | The layers are private to the package, and a host cannot skip the function that runs them |

## Consequences

- The import in both statusline extensions is `@llm-artifacts/statusline`. The release names of the plugins and npm packages do not change.
- The layer rule is in `oxlint.config.ts` as `LIBRARY_LAYERS`. A new library with layers adds one entry.
- Moving a layer's code to another layer is a lint error when it breaks the direction, so a design change shows in review.
