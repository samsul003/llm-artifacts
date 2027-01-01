import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const OXLINT_BIN = path.resolve("node_modules/.bin/oxlint");
const OXLINT_CONFIG = path.resolve("oxlint.config.ts");

let dir: string;

/** Writes the files into the temporary folder, creating the folders they need. */
function writeFiles(files: Record<string, string>): void {
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(dir, file);

    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

/** Runs Oxlint with the repo config on a folder of the temporary folder, by default all of it. */
function runOxlint(target = "."): { status: number | null; output: string } {
  // Oxlint loads a TypeScript config as an ES module, so the folder needs `"type": "module"`
  fs.writeFileSync(path.join(dir, "package.json"), '{ "type": "module" }\n');
  fs.copyFileSync(OXLINT_CONFIG, path.join(dir, "oxlint.config.ts"));

  // Oxlint picks its output format from the environment, and the GitHub format has no help text
  const result = spawnSync(OXLINT_BIN, ["--format=default", target], {
    cwd: dir,
    encoding: "utf8"
  });

  return { status: result.status, output: result.stdout + result.stderr };
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "oxlint-config-"));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

const CORE_SRC = "packages/shared/statusline/src";

/** Two files of the statusline core: one that imports the other by the given specifier. */
function coreImport(from: string, specifier: string, target: string): Record<string, string> {
  return {
    [`${CORE_SRC}/${from}`]: `import { x } from "${specifier}";\n\nexport const y = x;\n`,
    [`${CORE_SRC}/${target}`]: "export const x = 1;\n"
  };
}

describe("the Oxlint config", () => {
  const violations: [string, Record<string, string>, string][] = [
    [
      "a circular import between two files",
      {
        "tooling/release/one.ts":
          'import { two } from "./two.ts";\nexport const one = () => two();\n',
        "tooling/release/two.ts":
          'import { one } from "./one.ts";\nexport const two = () => one();\n'
      },
      "import(no-cycle)"
    ],
    [
      "a circular import through three files",
      {
        "tooling/release/a.ts":
          'import { b } from "./b.ts";\nexport const a = (): number => b() + 1;\n',
        "tooling/release/b.ts":
          'import { c } from "./c.ts";\nexport const b = (): number => c() + 1;\n',
        "tooling/release/c.ts":
          'import { a } from "./a.ts";\nexport const c = (): number => a() + 1;\n'
      },
      "import(no-cycle)"
    ],
    [
      "a circular import through a barrel file",
      {
        "tooling/release/index.ts": 'export { x } from "./x.ts";\nexport { y } from "./y.ts";\n',
        "tooling/release/x.ts":
          'import { y } from "./index.ts";\nexport const x = (): number => y();\n',
        "tooling/release/y.ts": "export const y = (): number => 1;\n"
      },
      "import(no-cycle)"
    ],
    [
      "a function used above its declaration",
      {
        "tooling/release/order.ts":
          "export function exported(): number {\n  return helper();\n}\n\nfunction helper(): number {\n  return 1;\n}\n"
      },
      "no-use-before-define"
    ],
    [
      "shared code importing an extension",
      {
        "packages/extensions/claude-code/y/src/b.ts": "export const y = 1;\n",
        "packages/shared/statusline/src/up.ts":
          'import { y } from "../../../extensions/claude-code/y/src/b.ts";\nexport const up = y;\n'
      },
      "shared code must not import extensions or skills"
    ],
    [
      "shared code importing a skill",
      {
        "packages/skills/helix/src/s.ts": "export const s = 1;\n",
        "packages/shared/statusline/src/up.ts":
          'import { s } from "../../../skills/helix/src/s.ts";\nexport const up = s;\n'
      },
      "shared code must not import extensions or skills"
    ],
    [
      "a Pi package importing shared code by path",
      {
        "packages/shared/statusline/src/index.ts": "export const z = 1;\n",
        "packages/extensions/pi/x/src/a.ts":
          'import { z } from "../../../../shared/statusline/src/index.ts";\nexport const x = z;\n'
      },
      "import a shared package by name"
    ],
    [
      "a Claude Code package importing shared code by path",
      {
        "packages/shared/statusline/src/index.ts": "export const z = 1;\n",
        "packages/extensions/claude-code/y/src/b.ts":
          'import { z } from "../../../../shared/statusline/src/index.ts";\nexport const y = z;\n'
      },
      "import a shared package by name"
    ],
    [
      "tooling importing a package",
      {
        "packages/extensions/claude-code/y/src/b.ts": "export const y = 1;\n",
        "tooling/artifacts/up.ts":
          'import { y } from "../../packages/extensions/claude-code/y/src/b.ts";\nexport const up = y;\n'
      },
      "tooling must not import packages"
    ],
    [
      "constants importing code above them",
      {
        "tooling/release/one.ts": "export const one = 1;\n",
        "tooling/release/constants/c.ts":
          'import { one } from "../one.ts";\nexport const c = one;\n'
      },
      "import no code above them"
    ],
    [
      "types importing code above them",
      {
        "tooling/release/one.ts": "export const one = 1;\n",
        "tooling/release/types/t.ts":
          'import { one } from "../one.ts";\nexport type T = typeof one;\n'
      },
      "import no code above them"
    ],
    [
      "a Pi package importing a Claude Code package",
      {
        "packages/extensions/claude-code/y/src/b.ts": "export const y = 1;\n",
        "packages/extensions/pi/x/src/a.ts":
          'import { y } from "../../../claude-code/y/src/b.ts";\nexport const x = y;\n'
      },
      "a Pi package must not import a Claude Code package"
    ],
    [
      "a Claude Code package importing a Pi package",
      {
        "packages/extensions/pi/x/src/a.ts": "export const x = 1;\n",
        "packages/extensions/claude-code/y/src/b.ts":
          'import { x } from "../../../pi/x/src/a.ts";\nexport const y = x;\n'
      },
      "a Claude Code package must not import a Pi package"
    ],
    [
      "two imports from one module",
      {
        "tooling/release/m.ts": "export const a = 1;\nexport const b = 2;\n",
        "tooling/release/d.ts":
          'import { a } from "./m.ts";\nimport { b } from "./m.ts";\nexport const d = a + b;\n'
      },
      "no-duplicates"
    ],
    [
      "two exports from one module",
      {
        "tooling/release/m.ts": "export const a = 1;\nexport const b = 2;\n",
        "tooling/release/index.ts": 'export { a } from "./m.ts";\nexport { b } from "./m.ts";\n'
      },
      "export is duplicated"
    ],
    [
      "a type export split from a value export of one module",
      {
        "tooling/release/m.ts": "export const a = 1;\nexport type B = number;\n",
        "tooling/release/index.ts":
          'export { a } from "./m.ts";\nexport type { B } from "./m.ts";\n'
      },
      "export is duplicated"
    ],
    [
      "an export from a module that is also imported",
      {
        "tooling/release/m.ts": "export const a = 1;\nexport const b = 2;\n",
        "tooling/release/f.ts":
          'import { a } from "./m.ts";\nexport { b } from "./m.ts";\nexport const c = a;\n'
      },
      "duplicated"
    ],
    [
      "an import after another statement",
      {
        "tooling/release/m.ts": "export const a = 1;\n",
        "tooling/release/f.ts":
          'export const f = 1;\nimport { a } from "./m.ts";\nexport const g = a;\n'
      },
      "import(first)"
    ],
    [
      "a file importing itself",
      {
        "tooling/release/self.ts":
          'import { s } from "./self.ts";\nexport const s = 1;\nexport const t = s;\n'
      },
      "no-self-import"
    ],
    [
      "an inline type import that leaves a side-effect import",
      {
        "tooling/release/m.ts": "export type A = number;\n",
        "tooling/release/t.ts": 'import { type A } from "./m.ts";\nexport const x: A = 1;\n'
      },
      "no-import-type-side-effects"
    ],
    ["var", { "tooling/release/v.ts": "var v = 1;\nexport { v };\n" }, "no-var"],
    [
      "let that is never reassigned",
      { "tooling/release/l.ts": "let l = 1;\nexport const m = l;\n" },
      "prefer-const"
    ],
    [
      "a name that shadows an outer one",
      {
        "tooling/release/s.ts":
          "const a = 1;\nexport function f(a: number): number {\n  return a;\n}\nexport const b = a;\n"
      },
      "no-shadow"
    ],
    [
      "a parameter that is reassigned",
      {
        "tooling/release/p.ts": "export function f(a: number): number {\n  a = 2;\n  return a;\n}\n"
      },
      "no-param-reassign"
    ],
    [
      "new Array with elements",
      { "tooling/release/arr.ts": "export const a = new Array(1, 2);\n" },
      "no-array-constructor"
    ],
    [
      "a nested ternary",
      {
        "tooling/release/n.ts":
          "export const f = (a: number): number => (a > 1 ? 1 : a > 0 ? 2 : 3);\n"
      },
      "no-nested-ternary"
    ],
    [
      "a ternary that returns true and false",
      { "tooling/release/u.ts": "export const f = (a: boolean): boolean => (a ? true : false);\n" },
      "no-unneeded-ternary"
    ],
    [
      "an else after a return",
      {
        "tooling/release/e.ts":
          "export function f(a: boolean): number {\n  if (a) {\n    return 1;\n  } else {\n    return 2;\n  }\n}\n"
      },
      "no-else-return"
    ],
    [
      "an if alone in an else",
      {
        "tooling/release/i.ts":
          "export function f(a: boolean, b: boolean): number {\n  if (a) {\n    return 0;\n  } else {\n    if (b) {\n      return 1;\n    }\n  }\n  return 2;\n}\n"
      },
      "no-lonely-if"
    ],
    [
      "an import renamed to its own name",
      {
        "tooling/release/m.ts": "export const a = 1;\n",
        "tooling/release/r.ts": 'import { a as a } from "./m.ts";\nexport const x = a;\n'
      },
      "no-useless-rename"
    ],
    [
      "a loose equality check",
      { "tooling/release/q.ts": "export const f = (a: number): boolean => a == 1;\n" },
      "eqeqeq"
    ],
    [
      "an if whose body spans lines without braces",
      {
        "tooling/release/c.ts":
          "export function f(a: boolean): number {\n  let r = 0;\n  if (a)\n    r = 1;\n  return r;\n}\n"
      },
      "curly"
    ],
    [
      "a function stored in a constant",
      { "tooling/release/fn.ts": "export const f = (a: number): number => a;\n" },
      "func-style"
    ],
    [
      "a switch without a default case",
      {
        "tooling/release/sw.ts":
          "export function f(a: number): number {\n  switch (a) {\n    case 1:\n      return 1;\n  }\n  return 0;\n}\n"
      },
      "default-case"
    ],
    [
      "a kebab-case file name outside types and constants",
      { "tooling/release/some-name.ts": "export const a = 1;\n" },
      "filename-case"
    ],
    [
      "a camelCase file name in types",
      { "tooling/release/types/someType.ts": "export type SomeType = number;\n" },
      "filename-case"
    ],
    [
      "a camelCase file name in components",
      { "packages/extensions/claude-code/y/src/components/paintX.tsx": "export const a = 1;\n" },
      "filename-case"
    ],
    ["the any type", { "tooling/release/any.ts": "export const a: any = 1;\n" }, "no-explicit-any"],
    [
      "a non-null assertion",
      { "tooling/release/nn.ts": "export const f = (a?: number): number => a!;\n" },
      "no-non-null-assertion"
    ],
    [
      "a file of core/ importing adapter/",
      coreImport("core/a.ts", "../adapter/index.ts", "adapter/index.ts"),
      "core/ must not import adapter or renderer/"
    ],
    [
      "a file of core/ importing renderer/",
      coreImport("core/snapshot/a.ts", "../../renderer/index.ts", "renderer/index.ts"),
      "core/ must not import adapter or renderer/"
    ],
    [
      "a file of adapter/ importing renderer/",
      coreImport("adapter/a.ts", "../renderer/index.ts", "renderer/index.ts"),
      "adapter/ must not import renderer/"
    ],
    [
      "a file of renderer/ importing adapter/",
      coreImport("renderer/utils/a.ts", "../../adapter/index.ts", "adapter/index.ts"),
      "renderer/ must not import adapter/"
    ]
  ];

  it.each(violations)("fails on %s", (_name, files, message) => {
    writeFiles(files);

    const { status, output } = runOxlint();

    expect(status).toBe(1);
    expect(output).toContain(message);
  });

  it("passes on files that follow the rules", () => {
    writeFiles({
      "packages/shared/statusline/src/index.ts": "export const topic = 1;\n",
      "packages/shared/statusline/src/constants/topic.ts": "export const TOPIC = 1;\n",
      "packages/shared/statusline/src/utils/ok.ts":
        'import { TOPIC } from "../constants/topic.ts";\n\nfunction helper(): number {\n  return 1;\n}\n\nexport function ok(): number {\n  return helper() + TOPIC;\n}\n'
    });

    expect(runOxlint().status).toBe(0);
  });

  it("passes on layers of the statusline library that import only core/", () => {
    writeFiles({
      ...coreImport("adapter/a.ts", "../core/index.ts", "core/index.ts"),
      ...coreImport("renderer/utils/a.ts", "../../core/index.ts", "core/index.ts"),
      ...coreImport("core/view-model/a.ts", "../data-model/index.ts", "core/data-model/index.ts")
    });

    expect(runOxlint().status).toBe(0);
  });

  function ifs(count: number): string {
    return Array.from({ length: count }, (_, i) => `  if (a > ${i}) {\n    r += 1;\n  }\n`).join(
      ""
    );
  }

  function longFunction(lines: number): string {
    return `export function f(a: number): number {\n  let r = a;\n${"  r += 1;\n".repeat(lines)}  return r;\n}\n`;
  }

  const warnings: [string, Record<string, string>, string][] = [
    [
      "a property read that could be destructured",
      { "tooling/release/de.ts": "const o = { a: 1 };\nexport const a = o.a;\n" },
      "prefer-destructuring"
    ],
    [
      "a function with too many branches",
      {
        "tooling/release/cx.ts": `export function f(a: number): number {\n  let r = 0;\n${ifs(9)}  return r;\n}\n`
      },
      "complexity"
    ],
    [
      "blocks nested four deep",
      {
        "tooling/release/dp.ts":
          "export function f(a: number): number {\n  let r = 0;\n  if (a > 0) {\n    if (a > 1) {\n      if (a > 2) {\n        if (a > 3) {\n          r = 1;\n        }\n      }\n    }\n  }\n  return r;\n}\n"
      },
      "max-depth"
    ],
    [
      "a function over 60 lines",
      { "tooling/release/ln.ts": longFunction(62) },
      "max-lines-per-function"
    ]
  ];

  it.each(warnings)("warns about %s, and still passes", (_name, files, rule) => {
    writeFiles(files);

    const { status, output } = runOxlint();

    expect(status).toBe(0);
    expect(output).toContain(rule);
  });

  it("does not apply the function length limit to a test file", () => {
    writeFiles({ "tooling/release/ln.test.ts": longFunction(62) });

    const { status, output } = runOxlint();

    expect(status).toBe(0);
    expect(output).not.toContain("max-lines-per-function");
  });

  it("passes on kebab-case file names in types and constants, and on camelCase elsewhere", () => {
    writeFiles({
      "tooling/release/types/some-type.ts": "export type SomeType = number;\n",
      "tooling/release/constants/some-constant.ts": "export const SOME = 1;\n",
      "tooling/release/someScript.ts": "export const some = 1;\n"
    });

    expect(runOxlint().status).toBe(0);
  });

  it("passes on a PascalCase file name in components", () => {
    writeFiles({
      "packages/extensions/claude-code/y/src/components/PaintX.tsx": "export const a = 1;\n"
    });

    expect(runOxlint().status).toBe(0);
  });

  it("passes on a cycle made only of type imports, which is gone at run time", () => {
    writeFiles({
      "tooling/release/ta.ts": 'import type { B } from "./tb.ts";\nexport type A = { b?: B };\n',
      "tooling/release/tb.ts": 'import type { A } from "./ta.ts";\nexport type B = { a?: A };\n'
    });

    expect(runOxlint().status).toBe(0);
  });

  it("fails when it finds no files, so it cannot pass on an empty run", () => {
    fs.mkdirSync(path.join(dir, "empty"));

    expect(runOxlint("empty").status).toBe(1);
  });
});
