# Layers

The three layers of the library `@llm-artifacts/statusline` behind one facade, and which part depends on which.

## Diagram

```mermaid
flowchart TB
  subgraph hosts["Hosts, outside the library"]
    direction LR
    pi["Pi extension"]
    cc["Claude Code extension"]
  end
  subgraph lib["@llm-artifacts/statusline"]
    facade["facade: statusline<br/>one entry point, runs the layers in order"]
    subgraph layers["layers"]
      adapter["adapter/<br/>host record to snapshot"]
      renderer["renderer/<br/>view model to painted row"]
      subgraph core["core/: snapshot to view model"]
        direction LR
        dataModel["data-model/<br/>enrich"]
        viewModel["view-model/<br/>transform"]
        dataModel --> viewModel
      end
      adapter --> core
      renderer --> core
    end
  end
  pi --> facade
  cc --> facade
  facade --> layers
  classDef box fill:#f4f4f4,stroke:#555,color:#111
  class pi,cc,facade,adapter,renderer,dataModel,viewModel box
```

**Legend**

- Arrow: "depends on".
- A box inside a box: a part of it.
- Outside the `@llm-artifacts/statusline` box: code that is not in the library.

Neither `adapter/` nor `renderer/` imports the other, and the library imports no host. `oxlint.config.ts` enforces both.

## Principles

- **Facade:** one small interface over three layers, so a host knows one function.
- **Dependency rule:** the inner layers do not know the outer ones, so the core works with no host.
- **Functional core, imperative shell:** the layers are pure functions over plain data, and the host does the effects, reading and drawing.
