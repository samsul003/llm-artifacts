import { CONTEXT_USAGE_LEVEL, type StatusDisplay } from "@llm-artifacts/statusline-core";
import { describe, expect, it } from "vitest";
import { renderFooter } from "./renderFooter.ts";
import type { RenderFooterOptions } from "./types.ts";

function plain(_color: string, text: string): string {
  return text;
}

const display: StatusDisplay = {
  folder: "llm-artifacts",
  branch: "main",
  model: "Qwen3.5-35B-A3B",
  tokens: "↑57.1k ↓45.0k",
  cache: "♻2.1M ✔97.4%",
  cost: null,
  context: { text: "43k/82k ◑52.5%", level: CONTEXT_USAGE_LEVEL.HIGH },
  rateLimits: []
};

const options: RenderFooterOptions = { width: 100, autoCompaction: true, colorize: plain };

// Removes the 256-color codes that `renderFooter` writes itself
function stripColors(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, "");
}

describe("renderFooter", () => {
  it("puts the folder, branch and model on the left and the stats on the right", () => {
    const line = stripColors(renderFooter(display, options));

    expect(line.startsWith("llm-artifacts main Qwen3.5-35B-A3B")).toBe(true);
    expect(line.endsWith("↑57.1k ↓45.0k ♻2.1M ✔97.4% 43k/82k ◑52.5% ▶")).toBe(true);
  });

  it("fills the width", () => {
    expect(stripColors(renderFooter(display, options))).toHaveLength(100);
  });

  it("cuts the line to the width", () => {
    expect(stripColors(renderFooter(display, { ...options, width: 30 }))).toHaveLength(30);
  });

  it("paints the folder in a hex 256-color code, whatever the theme is", () => {
    expect(renderFooter(display, options)).toContain("\x1b[38;5;147mllm-artifacts\x1b[39m");
  });

  it("paints the context in the color of its level", () => {
    const low = { ...display, context: { ...display.context, level: CONTEXT_USAGE_LEVEL.LOW } };
    const full = { ...display, context: { ...display.context, level: CONTEXT_USAGE_LEVEL.FULL } };

    expect(renderFooter(low, options)).not.toBe(renderFooter(full, options));
  });

  it("hands the theme colors to `colorize`: text for the tokens, muted for the cache", () => {
    const calls: string[] = [];

    function colorize(color: string, text: string): string {
      calls.push(`${color}:${text}`);

      return text;
    }

    renderFooter(display, { ...options, colorize });

    expect(calls).toContain("text:↑57.1k ↓45.0k");
    expect(calls).toContain("muted:♻2.1M ✔97.4%");
  });

  it("leaves out the branch outside a repository", () => {
    const line = stripColors(renderFooter({ ...display, branch: null }, options));

    expect(line.startsWith("llm-artifacts Qwen3.5-35B-A3B")).toBe(true);
  });

  it("leaves out the model when there is none", () => {
    const line = stripColors(renderFooter({ ...display, model: null }, options));

    expect(line.startsWith("llm-artifacts main ")).toBe(true);
    expect(line).not.toContain("Qwen");
  });

  it("shows the cost after the cache stats, and none when there is none", () => {
    const withCost = stripColors(renderFooter({ ...display, cost: "~$0.42" }, options));

    expect(withCost.endsWith("♻2.1M ✔97.4% ~$0.42 43k/82k ◑52.5% ▶")).toBe(true);
    expect(stripColors(renderFooter(display, options))).not.toContain("~");
  });

  it("shows the manual icon when automatic compaction is off", () => {
    const line = stripColors(renderFooter(display, { ...options, autoCompaction: false }));

    expect(line.endsWith("⏸")).toBe(true);
  });
});
