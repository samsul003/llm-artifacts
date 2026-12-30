import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { listWorkspacePackages } from "./listWorkspacePackages.ts";

let root: string;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "list-workspace-packages-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

function write(relative: string, content: unknown): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content));
}

describe("listWorkspacePackages", () => {
  it("reads the name, the private flag and the dependency names of each package", () => {
    write("package.json", { workspaces: ["packages/*/*"] });
    write("packages/shared/core/package.json", { name: "@scope/core", private: true });
    write("packages/ext/pi/package.json", {
      name: "@scope/pi",
      dependencies: { "@scope/core": "*", zod: "^4.0.0" },
      devDependencies: { vite: "*" }
    });

    expect(listWorkspacePackages(root)).toEqual([
      {
        dir: "packages/ext/pi",
        name: "@scope/pi",
        isPrivate: false,
        dependencies: ["@scope/core", "zod"]
      },
      { dir: "packages/shared/core", name: "@scope/core", isPrivate: true, dependencies: [] }
    ]);
  });

  it("gives a package without a name a null name", () => {
    write("package.json", { workspaces: ["packages/*"] });
    write("packages/unnamed/package.json", { version: "1.0.0" });

    expect(listWorkspacePackages(root)).toEqual([
      { dir: "packages/unnamed", name: null, isPrivate: false, dependencies: [] }
    ]);
  });

  it("returns an empty list without a root manifest or without workspaces", () => {
    expect(listWorkspacePackages(root)).toEqual([]);

    write("package.json", { name: "root" });

    expect(listWorkspacePackages(root)).toEqual([]);
  });

  it("skips a folder without package.json", () => {
    write("package.json", { workspaces: ["packages/*"] });
    fs.mkdirSync(path.join(root, "packages/empty"), { recursive: true });

    expect(listWorkspacePackages(root)).toEqual([]);
  });
});
