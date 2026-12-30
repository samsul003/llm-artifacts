import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkMarketplaceEntries } from "./checkMarketplaceEntries.ts";

let root: string;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "check-marketplace-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

function write(relative: string, content: unknown): void {
  const file = path.join(root, relative);

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(content));
}

function writePlugin(dir: string, name: string): void {
  write(`${dir}/.claude-plugin/plugin.json`, { name });
  write(`${dir}/package.json`, { name: `@scope/${name}` });
}

describe("checkMarketplaceEntries", () => {
  it("returns no errors when every plugin folder is listed", () => {
    writePlugin("skills/helix", "helix");
    writePlugin("extensions/claude-code/statusline", "statusline");
    write(".claude-plugin/marketplace.json", {
      plugins: [
        { name: "helix", source: "./skills/helix" },
        { name: "statusline", source: "./extensions/claude-code/statusline" }
      ]
    });

    expect(checkMarketplaceEntries(root)).toEqual([]);
  });

  it("reports a plugin folder that is not listed", () => {
    writePlugin("skills/helix", "helix");
    write(".claude-plugin/marketplace.json", { plugins: [] });

    expect(checkMarketplaceEntries(root)).toEqual([
      'skills/helix has a plugin.json but "helix" is not in marketplace.json'
    ]);
  });

  it("reports an entry whose source is not the plugin folder", () => {
    writePlugin("skills/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: "./skills/other" }]
    });

    expect(checkMarketplaceEntries(root)).toContain(
      '"helix" has source ./skills/other, but its folder is ./skills/helix'
    );
  });

  it("reports an entry that points at a folder without a plugin.json", () => {
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "gone", source: "./skills/gone" }]
    });

    expect(checkMarketplaceEntries(root)).toEqual([
      '"gone" points at ./skills/gone, which has no plugin.json'
    ]);
  });

  it("matches an entry pinned to a git ref by name only", () => {
    writePlugin("skills/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: { source: "github", ref: "feature" } }]
    });

    expect(checkMarketplaceEntries(root)).toEqual([]);
  });
});

describe("check-marketplace-entries command line", () => {
  const script = "lib/scripts/checkMarketplaceEntries.ts";

  it("exits with 0 when marketplace.json is consistent", () => {
    writePlugin("skills/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: "./skills/helix" }]
    });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stderr).toBe("");
  });

  it("prints each error and exits with 1 when marketplace.json is out of date", () => {
    writePlugin("skills/helix", "helix");
    write(".claude-plugin/marketplace.json", { plugins: [] });

    const result = spawnSync("node", [script, root], { encoding: "utf8" });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      'skills/helix has a plugin.json but "helix" is not in marketplace.json'
    );
  });
});
