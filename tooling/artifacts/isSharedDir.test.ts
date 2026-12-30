import { describe, expect, it } from "vitest";
import { isSharedDir } from "./isSharedDir.ts";

describe("isSharedDir", () => {
  it("is true for a folder under packages/shared", () => {
    expect(isSharedDir("packages/shared/statusline")).toBe(true);
  });

  it("is false for a folder in another cluster", () => {
    expect(isSharedDir("packages/skills/helix")).toBe(false);
  });

  it("is false for a folder whose name only starts with shared", () => {
    expect(isSharedDir("packages/shared-tools/core")).toBe(false);
  });
});
