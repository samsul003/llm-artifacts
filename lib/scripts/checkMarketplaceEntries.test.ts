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
    writePlugin("artifacts/helix", "helix");
    writePlugin("harnesses/claude-code/statusline", "statusline");
    write(".claude-plugin/marketplace.json", {
      plugins: [
        { name: "helix", source: "./artifacts/helix" },
        { name: "statusline", source: "./harnesses/claude-code/statusline" },
      ],
    });

    expect(checkMarketplaceEntries(root)).toEqual([]);
  });

  it("reports a plugin folder that is not listed", () => {
    writePlugin("artifacts/helix", "helix");
    write(".claude-plugin/marketplace.json", { plugins: [] });

    expect(checkMarketplaceEntries(root)).toEqual([
      'artifacts/helix has a plugin.json but "helix" is not in marketplace.json',
    ]);
  });

  it("reports an entry whose source is not the plugin folder", () => {
    writePlugin("artifacts/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: "./artifacts/other" }],
    });

    expect(checkMarketplaceEntries(root)).toContain(
      '"helix" has source ./artifacts/other, but its folder is ./artifacts/helix',
    );
  });

  it("reports an entry that points at a folder without a plugin.json", () => {
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "gone", source: "./artifacts/gone" }],
    });

    expect(checkMarketplaceEntries(root)).toEqual([
      '"gone" points at ./artifacts/gone, which has no plugin.json',
    ]);
  });

  it("matches an entry pinned to a git ref by name only", () => {
    writePlugin("artifacts/helix", "helix");
    write(".claude-plugin/marketplace.json", {
      plugins: [{ name: "helix", source: { source: "github", ref: "feature" } }],
    });

    expect(checkMarketplaceEntries(root)).toEqual([]);
  });
});
