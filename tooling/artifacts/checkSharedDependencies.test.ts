import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkSharedDependencies } from "./checkSharedDependencies.ts";

let root: string;

function write(relative: string, content: unknown): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content));
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "check-shared-deps-"));
  write("package.json", { workspaces: ["packages/skills/*", "packages/shared/*"] });
  write("packages/shared/core/package.json", { name: "@scope/core", private: true });
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("checkSharedDependencies", () => {
  it("returns no errors when a publishable package lists a shared package only in devDependencies", () => {
    write("packages/skills/helix/package.json", {
      name: "@scope/helix",
      devDependencies: { "@scope/core": "*" }
    });

    expect(checkSharedDependencies(root)).toEqual([]);
  });

  it("returns no errors when a publishable package lists only outside packages", () => {
    write("packages/skills/helix/package.json", {
      name: "@scope/helix",
      dependencies: { zod: "^4.0.0" }
    });

    expect(checkSharedDependencies(root)).toEqual([]);
  });

  it("reports a shared package in dependencies", () => {
    write("packages/skills/helix/package.json", {
      name: "@scope/helix",
      dependencies: { "@scope/core": "*" }
    });

    expect(checkSharedDependencies(root)).toEqual([
      'packages/skills/helix: "@scope/helix" lists the shared package "@scope/core" in dependencies, so it is not bundled'
    ]);
  });

  it("allows a shared package to list another shared package", () => {
    write("packages/shared/more/package.json", {
      name: "@scope/more",
      private: true,
      dependencies: { "@scope/core": "*" }
    });

    expect(checkSharedDependencies(root)).toEqual([]);
  });
});

describe("check-shared-dependencies command line", () => {
  const script = "tooling/artifacts/checkSharedDependencies.ts";

  it("exits with 0 when no publishable package depends on a shared package", () => {
    write("packages/skills/helix/package.json", { name: "@scope/helix" });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
  });

  it("prints each error and exits with 1", () => {
    write("packages/skills/helix/package.json", {
      name: "@scope/helix",
      dependencies: { "@scope/core": "*" }
    });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('lists the shared package "@scope/core" in dependencies');
  });
});
