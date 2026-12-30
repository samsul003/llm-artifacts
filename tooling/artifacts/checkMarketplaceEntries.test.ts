import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkMarketplaceEntries } from "./checkMarketplaceEntries.ts";

let root: string;

function write(relative: string, content: unknown): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content));
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "check-marketplace-"));
  write("package.json", { workspaces: ["packages/skills/*", "packages/extensions/*/*"] });
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

function writePlugin(dir: string, name: string): void {
  write(`${dir}/.claude-plugin/plugin.json`, { name });
  write(`${dir}/package.json`, { name: `@scope/${name}` });
}

describe("checkMarketplaceEntries", () => {
  it("returns no errors when every plugin folder is listed", () => {
    writePlugin("packages/skills/helix", "helix");
    writePlugin("packages/extensions/claude-code/statusline", "statusline");
    write(".claude-plugin/marketplace.json", {
      plugins: [
        { name: "helix", source: "./packages/skills/helix" },
        { name: "statusline", source: "./packages/extensions/claude-code/statusline" }
      ]
    });

    expect(checkMarketplaceEntries(root)).toEqual([]);
  });

  it("reports a plugin folder that is not listed", () => {
    writePlugin("packages/skills/helix", "helix");
    write(".claude-plugin/marketplace.json", { plugins: [] });

    expect(checkMarketplaceEntries(root)).toEqual([
      'packages/skills/helix has a plugin.json but "helix" is not in marketplace.json'
    ]);
  });

  it("reports an entry whose source is not the plugin folder", () => {
    writePlugin("packages/skills/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: "./packages/skills/other" }]
    });

    expect(checkMarketplaceEntries(root)).toContain(
      '"helix" has source ./packages/skills/other, but its folder is ./packages/skills/helix'
    );
  });

  it("reports an entry that points at a folder without a plugin.json", () => {
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "gone", source: "./packages/skills/gone" }]
    });

    expect(checkMarketplaceEntries(root)).toEqual([
      '"gone" points at ./packages/skills/gone, which has no plugin.json'
    ]);
  });

  it("reports a plugin whose name differs from its artifact name", () => {
    write("packages/extensions/claude-code/statusline/.claude-plugin/plugin.json", {
      name: "cc-statusline"
    });
    write("packages/extensions/claude-code/statusline/package.json", {
      name: "@scope/claude-code-statusline"
    });
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "cc-statusline", source: "./packages/extensions/claude-code/statusline" }]
    });

    expect(checkMarketplaceEntries(root)).toEqual([
      'packages/extensions/claude-code/statusline: plugin.json name "cc-statusline" differs from artifact name "claude-code-statusline"'
    ]);
  });

  it("matches an entry pinned to a git ref by name only", () => {
    writePlugin("packages/skills/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: { source: "github", ref: "feature" } }]
    });

    expect(checkMarketplaceEntries(root)).toEqual([]);
  });
});

describe("check-marketplace-entries command line", () => {
  const script = "tooling/artifacts/checkMarketplaceEntries.ts";

  it("exits with 0 when marketplace.json is consistent", () => {
    writePlugin("packages/skills/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: "./packages/skills/helix" }]
    });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
  });

  it("prints each error and exits with 1 when marketplace.json is out of date", () => {
    writePlugin("packages/skills/helix", "helix");
    write(".claude-plugin/marketplace.json", { plugins: [] });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'packages/skills/helix has a plugin.json but "helix" is not in marketplace.json'
    );
  });
});
