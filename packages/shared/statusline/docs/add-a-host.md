# Add a host

Goal: show the shared statusline row in a new host, with code only for what depends on that host.

A host writes four things: a profile row, `buildHostRecord`, `createHostPainter` and the wiring. The library is not changed. The folder layout and the names below follow the Pi package, `packages/extensions/pi/statusline`.

## Steps

1. **Create the package.** Make the folder `packages/extensions/<host>/statusline` with a `package.json` that has the script `build`. The folder matches the workspace pattern `packages/extensions/*/*`, so `npm run build:extensions` builds it. The TypeScript and Vite config files of a harness sit one level up, in `packages/extensions/<host>/`, as in `packages/extensions/pi/`.

2. **Write the profile row** in `src/session/constants.ts`. One `FieldRule` for each field of the snapshot: required, optional or not allowed. `directory` is always required.

   ```typescript
   export const PROFILE = {
     name: "<host>",
     rules: { directory: FIELD_RULE.REQUIRED /* and one rule for each other field */ }
   } as const satisfies HostProfile;
   ```

3. **Write `buildHostRecord`** in `src/session/buildHostRecord.ts`. It takes what the host reports, in a `BuildHostRecordOptions` type from `src/session/types.ts`, and returns `ProfileRecord<typeof PROFILE>`. It reshapes what is host-specific and leaves out a value the host does not give.

4. **Write `createHostPainter`** in `src/painter/`. It takes what one render gives, such as a width or the components of the host, and returns a `HostPainter<Output>` with `paintText`, `joinSpans`, `joinSegments` and `placeSides`. Handle the three `SpanColor` kinds in `paintText`, and close the `switch` with `color satisfies never`.

5. **Wire it** where the host renders. Read the host into a record with `buildHostRecord`, make the painter for this render, and draw what `statusline` returns.

   ```typescript
   import { statusline } from "@llm-artifacts/statusline";

   const output = statusline(buildHostRecord(options), createHostPainter(renderOptions));
   ```

6. **Write the tests first,** one file beside each function, named `<file>.test.ts`. Test the type rules with `expectTypeOf`, because a type comment such as `@ts-expect-error` is forbidden by lint.

7. **Add the import rule** for the new harness in `oxlint.config.ts`, as a block like `piPackage`, so the package cannot import another harness and imports shared code by name.

## How to check

Build the bundles, and keep them:

```bash
npm run build:extensions
```

Run the tests and the type check:

```bash
npm test
npm run lint:types
```

Run the source and file checks:

```bash
npm run lint:source-code
npm run lint:files
```

The host is done when all four commands pass and the row shows in the host with the same text and colors as in Pi and Claude Code.
