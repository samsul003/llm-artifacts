import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkPackageVisibility } from "./checkPackageVisibility.ts";

let root: string;

function write(relative: string, content: unknown): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content));
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "check-visibility-"));
  write("package.json", { workspaces: ["packages/skills/*", "packages/shared/*"] });
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("checkPackageVisibility", () => {
  it("returns no errors for a public skill and a private shared package", () => {
    write("packages/skills/helix/package.json", { name: "@scope/helix" });
    write("packages/shared/core/package.json", { name: "@scope/core", private: true });

    expect(checkPackageVisibility(root)).toEqual([]);
  });

  it("reports a private package outside packages/shared", () => {
    write("packages/skills/helix/package.json", { name: "@scope/helix", private: true });

    expect(checkPackageVisibility(root)).toEqual([
      'packages/skills/helix: "@scope/helix" is private but is not under packages/shared, so it is never published'
    ]);
  });

  it("reports a public package under packages/shared", () => {
    write("packages/shared/core/package.json", { name: "@scope/core" });

    expect(checkPackageVisibility(root)).toEqual([
      'packages/shared/core: "@scope/core" is under packages/shared but is not private'
    ]);
  });

  it("names a package without a name by its folder", () => {
    write("packages/shared/core/package.json", {});

    expect(checkPackageVisibility(root)).toEqual([
      'packages/shared/core: "packages/shared/core" is under packages/shared but is not private'
    ]);
  });
});

describe("check-package-visibility command line", () => {
  const script = "tooling/artifacts/checkPackageVisibility.ts";

  it("exits with 0 when every package has the right visibility", () => {
    write("packages/skills/helix/package.json", { name: "@scope/helix" });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
  });

  it("prints each error and exits with 1", () => {
    write("packages/shared/core/package.json", { name: "@scope/core" });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("is under packages/shared but is not private");
  });
});
