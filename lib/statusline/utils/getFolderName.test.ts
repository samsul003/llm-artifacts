import { describe, expect, it } from "vitest";
import { getFolderName } from "./getFolderName.ts";

describe("getFolderName", () => {
  it("returns the last part of the path", () => {
    expect(getFolderName("/Users/me/projects/llm-artifacts")).toBe("llm-artifacts");
  });

  it("ignores a trailing slash", () => {
    expect(getFolderName("/Users/me/projects/llm-artifacts/")).toBe("llm-artifacts");
  });

  it("handles a Windows path", () => {
    expect(getFolderName("C:\\Users\\me\\llm-artifacts")).toBe("llm-artifacts");
  });

  it("returns an empty string for the root", () => {
    expect(getFolderName("/")).toBe("");
  });
});
