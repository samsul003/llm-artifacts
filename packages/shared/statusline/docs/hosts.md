# Hosts

What a host owns, and why the library never imports a host.

## Diagram

```mermaid
flowchart TB
  subgraph host["Host package: Pi or Claude Code"]
    profile["profile row"]
    buildHostRecord["buildHostRecord"]
    createHostPainter["createHostPainter"]
    wiring["wiring: when to read,<br/>where to draw"]
  end
  subgraph library["@llm-artifacts/statusline"]
    hostProfile["HostProfile"]
    profileRecord["ProfileRecord"]
    hostPainter["HostPainter"]
    statusline["statusline"]
  end

  profile --> hostProfile
  buildHostRecord --> profileRecord
  createHostPainter --> hostPainter
  wiring --> statusline

  classDef box fill:#f4f4f4,stroke:#555,color:#111
  class profile,buildHostRecord,createHostPainter,wiring,hostProfile,profileRecord,hostPainter,statusline box
```

**Legend**

- Arrow: "depends on". Each thing the host owns depends on the one library thing below it: its type, or the function it calls.
- Box in the host package: something the host owns.
- Box in the library: something the library offers.
- No arrow runs from the library to a host.

**What a host owns:**

| What                                                    | Pi                               | Claude Code                          |
| ------------------------------------------------------- | -------------------------------- | ------------------------------------ |
| The profile row: which fields the host gives            | `PI_PROFILE`                     | `CLAUDE_CODE_PROFILE`                |
| The function that reads the host into a `ProfileRecord` | `buildHostRecord`                | `buildHostRecord`                    |
| The function that makes the `HostPainter` of one render | `createHostPainter`              | `createHostPainter`                  |
| The wiring: when to read and where to draw              | `src/index.ts`, with `setFooter` | `src/register.tsx`, with `ui.render` |

**What the library offers:** the vocabulary that a host types its own code with, and the one function `statusline` that turns a record and a painter into the host output.

**Why the library imports no host:** the layers work with no host, so a new host adds only what depends on it. `oxlint.config.ts` forbids a shared package from importing an extension, and it forbids an extension from importing shared code by path. The `exports` map of the library lists only the root entry, so a host imports that entry by name.
