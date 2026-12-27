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
    encoding: "utf8",
  });

  return { status: result.status, output: result.stdout + result.stderr };
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "oxlint-config-"));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("the Oxlint config", () => {
  const violations: [string, Record<string, string>, string][] = [
    [
      "a circular import between two files",
      {
        "lib/scripts/one.ts": 'import { two } from "./two.ts";\nexport const one = () => two();\n',
        "lib/scripts/two.ts": 'import { one } from "./one.ts";\nexport const two = () => one();\n',
      },
      "import(no-cycle)",
    ],
    [
      "a circular import through three files",
      {
        "lib/scripts/a.ts":
          'import { b } from "./b.ts";\nexport const a = (): number => b() + 1;\n',
        "lib/scripts/b.ts":
          'import { c } from "./c.ts";\nexport const b = (): number => c() + 1;\n',
        "lib/scripts/c.ts":
          'import { a } from "./a.ts";\nexport const c = (): number => a() + 1;\n',
      },
      "import(no-cycle)",
    ],
    [
      "a circular import through a barrel file",
      {
        "lib/scripts/index.ts": 'export { x } from "./x.ts";\nexport { y } from "./y.ts";\n',
        "lib/scripts/x.ts":
          'import { y } from "./index.ts";\nexport const x = (): number => y();\n',
        "lib/scripts/y.ts": "export const y = (): number => 1;\n",
      },
      "import(no-cycle)",
    ],
    [
      "a function used above its declaration",
      {
        "lib/scripts/order.ts":
          "export function exported(): number {\n  return helper();\n}\n\nfunction helper(): number {\n  return 1;\n}\n",
      },
      "no-use-before-define",
    ],
    [
      "lib importing a harness",
      {
        "harnesses/claude-code/y/src/b.ts": "export const y = 1;\n",
        "lib/scripts/up.ts":
          'import { y } from "../../harnesses/claude-code/y/src/b.ts";\nexport const up = y;\n',
      },
      "lib must not import harnesses",
    ],
    [
      "constants importing code above them",
      {
        "lib/scripts/one.ts": "export const one = 1;\n",
        "lib/constants/c.ts": 'import { one } from "../scripts/one.ts";\nexport const c = one;\n',
      },
      "import no code above them",
    ],
    [
      "a Pi package importing a Claude Code package",
      {
        "harnesses/claude-code/y/src/b.ts": "export const y = 1;\n",
        "harnesses/pi/x/src/a.ts":
          'import { y } from "../../../claude-code/y/src/b.ts";\nexport const x = y;\n',
      },
      "a Pi package must not import a Claude Code package",
    ],
    [
      "a Claude Code package importing a Pi package",
      {
        "harnesses/pi/x/src/a.ts": "export const x = 1;\n",
        "harnesses/claude-code/y/src/b.ts":
          'import { x } from "../../../pi/x/src/a.ts";\nexport const y = x;\n',
      },
      "a Claude Code package must not import a Pi package",
    ],
    [
      "a file in lib importing lib/index.ts",
      {
        "lib/index.ts": "export const root = 1;\n",
        "lib/scripts/idx.ts": 'import { root } from "../index.ts";\nexport const idx = root;\n',
      },
      "not lib/index.ts",
    ],
    [
      "a file in a lib topic folder importing lib/index.ts",
      {
        "lib/index.ts": "export const root = 1;\n",
        "lib/statusline/utils/u.ts":
          'import { root } from "../../index.ts";\nexport const u = root;\n',
      },
      "not lib/index.ts",
    ],
    [
      "two imports from one module",
      {
        "lib/scripts/m.ts": "export const a = 1;\nexport const b = 2;\n",
        "lib/scripts/d.ts":
          'import { a } from "./m.ts";\nimport { b } from "./m.ts";\nexport const d = a + b;\n',
      },
      "no-duplicates",
    ],
    [
      "an import after another statement",
      {
        "lib/scripts/m.ts": "export const a = 1;\n",
        "lib/scripts/f.ts":
          'export const f = 1;\nimport { a } from "./m.ts";\nexport const g = a;\n',
      },
      "import(first)",
    ],
    [
      "a file importing itself",
      {
        "lib/scripts/self.ts":
          'import { s } from "./self.ts";\nexport const s = 1;\nexport const t = s;\n',
      },
      "no-self-import",
    ],
    [
      "an inline type import that leaves a side-effect import",
      {
        "lib/scripts/m.ts": "export type A = number;\n",
        "lib/scripts/t.ts": 'import { type A } from "./m.ts";\nexport const x: A = 1;\n',
      },
      "no-import-type-side-effects",
    ],
    ["var", { "lib/scripts/v.ts": "var v = 1;\nexport { v };\n" }, "no-var"],
    [
      "let that is never reassigned",
      { "lib/scripts/l.ts": "let l = 1;\nexport const m = l;\n" },
      "prefer-const",
    ],
    [
      "a name that shadows an outer one",
      {
        "lib/scripts/s.ts":
          "const a = 1;\nexport function f(a: number): number {\n  return a;\n}\nexport const b = a;\n",
      },
      "no-shadow",
    ],
    [
      "a parameter that is reassigned",
      {
        "lib/scripts/p.ts": "export function f(a: number): number {\n  a = 2;\n  return a;\n}\n",
      },
      "no-param-reassign",
    ],
    [
      "new Array with elements",
      { "lib/scripts/arr.ts": "export const a = new Array(1, 2);\n" },
      "no-array-constructor",
    ],
    [
      "a nested ternary",
      {
        "lib/scripts/n.ts":
          "export const f = (a: number): number => (a > 1 ? 1 : a > 0 ? 2 : 3);\n",
      },
      "no-nested-ternary",
    ],
    [
      "a ternary that returns true and false",
      { "lib/scripts/u.ts": "export const f = (a: boolean): boolean => (a ? true : false);\n" },
      "no-unneeded-ternary",
    ],
    [
      "an else after a return",
      {
        "lib/scripts/e.ts":
          "export function f(a: boolean): number {\n  if (a) {\n    return 1;\n  } else {\n    return 2;\n  }\n}\n",
      },
      "no-else-return",
    ],
    [
      "an if alone in an else",
      {
        "lib/scripts/i.ts":
          "export function f(a: boolean, b: boolean): number {\n  if (a) {\n    return 0;\n  } else {\n    if (b) {\n      return 1;\n    }\n  }\n  return 2;\n}\n",
      },
      "no-lonely-if",
    ],
    [
      "an import renamed to its own name",
      {
        "lib/scripts/m.ts": "export const a = 1;\n",
        "lib/scripts/r.ts": 'import { a as a } from "./m.ts";\nexport const x = a;\n',
      },
      "no-useless-rename",
    ],
    [
      "a loose equality check",
      { "lib/scripts/q.ts": "export const f = (a: number): boolean => a == 1;\n" },
      "eqeqeq",
    ],
    [
      "an if whose body spans lines without braces",
      {
        "lib/scripts/c.ts":
          "export function f(a: boolean): number {\n  let r = 0;\n  if (a)\n    r = 1;\n  return r;\n}\n",
      },
      "curly",
    ],
    [
      "a comment at the end of a line",
      { "lib/scripts/cm.ts": "export const a = 1; // the answer\n" },
      "no-inline-comments",
    ],
    [
      "a kebab-case file name outside types and constants",
      { "lib/scripts/some-name.ts": "export const a = 1;\n" },
      "filename-case",
    ],
    [
      "a camelCase file name in types",
      { "lib/types/someType.ts": "export type SomeType = number;\n" },
      "filename-case",
    ],
    ["the any type", { "lib/scripts/any.ts": "export const a: any = 1;\n" }, "no-explicit-any"],
    [
      "a non-null assertion",
      { "lib/scripts/nn.ts": "export const f = (a?: number): number => a!;\n" },
      "no-non-null-assertion",
    ],
  ];

  it.each(violations)("fails on %s", (_name, files, message) => {
    writeFiles(files);

    const { status, output } = runOxlint();

    expect(status).toBe(1);
    expect(output).toContain(message);
  });

  it("passes on files that follow the rules", () => {
    writeFiles({
      "lib/statusline/index.ts": "export const topic = 1;\n",
      "lib/statusline/utils/ok.ts":
        'import { topic } from "../index.ts";\n\nfunction helper(): number {\n  return 1;\n}\n\nexport function ok(): number {\n  return helper() + topic;\n}\n',
    });

    expect(runOxlint().status).toBe(0);
  });

  const ifs = (count: number): string =>
    Array.from({ length: count }, (_, i) => `  if (a > ${i}) {\n    r += 1;\n  }\n`).join("");

  const longFunction = (lines: number): string =>
    `export function f(a: number): number {\n  let r = a;\n${"  r += 1;\n".repeat(lines)}  return r;\n}\n`;

  const warnings: [string, Record<string, string>, string][] = [
    [
      "a property read that could be destructured",
      { "lib/scripts/de.ts": "const o = { a: 1 };\nexport const a = o.a;\n" },
      "prefer-destructuring",
    ],
    [
      "a function with too many branches",
      {
        "lib/scripts/cx.ts": `export function f(a: number): number {\n  let r = 0;\n${ifs(9)}  return r;\n}\n`,
      },
      "complexity",
    ],
    [
      "blocks nested four deep",
      {
        "lib/scripts/dp.ts":
          "export function f(a: number): number {\n  let r = 0;\n  if (a > 0) {\n    if (a > 1) {\n      if (a > 2) {\n        if (a > 3) {\n          r = 1;\n        }\n      }\n    }\n  }\n  return r;\n}\n",
      },
      "max-depth",
    ],
    [
      "a function over 60 lines",
      { "lib/scripts/ln.ts": longFunction(62) },
      "max-lines-per-function",
    ],
  ];

  it.each(warnings)("warns about %s, and still passes", (_name, files, rule) => {
    writeFiles(files);

    const { status, output } = runOxlint();

    expect(status).toBe(0);
    expect(output).toContain(rule);
  });

  it("does not apply the function length limit to a test file", () => {
    writeFiles({ "lib/scripts/ln.test.ts": longFunction(62) });

    const { status, output } = runOxlint();

    expect(status).toBe(0);
    expect(output).not.toContain("max-lines-per-function");
  });

  it("passes on kebab-case file names in types and constants, and on camelCase elsewhere", () => {
    writeFiles({
      "lib/types/some-type.ts": "export type SomeType = number;\n",
      "lib/constants/some-constant.ts": "export const SOME = 1;\n",
      "lib/scripts/someScript.ts": "export const some = 1;\n",
    });

    expect(runOxlint().status).toBe(0);
  });

  it("passes on a cycle made only of type imports, which is gone at run time", () => {
    writeFiles({
      "lib/scripts/ta.ts": 'import type { B } from "./tb.ts";\nexport type A = { b?: B };\n',
      "lib/scripts/tb.ts": 'import type { A } from "./ta.ts";\nexport type B = { a?: A };\n',
    });

    expect(runOxlint().status).toBe(0);
  });

  it("fails when it finds no files, so it cannot pass on an empty run", () => {
    fs.mkdirSync(path.join(dir, "empty"));

    expect(runOxlint("empty").status).toBe(1);
  });
});
