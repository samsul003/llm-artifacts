import { describe, expect, it } from "vitest";
import { CURRENCY, formatCost } from "../../../../../../lib/statusline/index.ts";
import { formatFooter } from "./formatFooter.ts";

const plain = (_color: string, text: string) => text;

const options = {
  width: 100,
  folder: "llm-artifacts",
  branch: "main",
  modelId: "unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M",
  totals: { input: 57_100, output: 45_000, cacheRead: 2_100_000, cacheWrite: 0 },
  context: { tokens: 43_000, contextWindow: 81_920, percent: null },
  autoCompaction: true,
  colorize: plain
};

// Removes the 256-color codes that `formatFooter` writes itself
const stripColors = (text: string) => text.replace(/\x1b\[[0-9;]*m/g, "");

describe("formatFooter", () => {
  it("puts the folder, branch and model on the left and the stats on the right", () => {
    const line = stripColors(formatFooter(options));

    expect(line.startsWith("llm-artifacts main Qwen3.5-35B-A3B")).toBe(true);
    expect(line.endsWith("↑57.1k ↓45.0k ♻2.1M ✔97.4% 43k/82k ◑52.5% ▶")).toBe(true);
  });

  it("fills the width", () => {
    expect(stripColors(formatFooter(options))).toHaveLength(100);
  });

  it("paints the folder in a fixed 256-color code, whatever the theme is", () => {
    expect(formatFooter(options)).toContain("\x1b[38;5;147mllm-artifacts\x1b[39m");
  });

  it("leaves out the branch outside a repository", () => {
    const line = stripColors(formatFooter({ ...options, branch: null }));

    expect(line.startsWith("llm-artifacts Qwen3.5-35B-A3B")).toBe(true);
  });

  it("leaves out the model when there is none", () => {
    const line = stripColors(formatFooter({ ...options, modelId: undefined }));

    expect(line.startsWith("llm-artifacts main ")).toBe(true);
    expect(line).not.toContain("Qwen");
  });

  it("keeps a model id that has nothing to drop", () => {
    const line = stripColors(formatFooter({ ...options, modelId: "claude-fable-5-1" }));

    expect(line.startsWith("llm-artifacts main claude-fable-5-1")).toBe(true);
  });

  it.each([
    ["mlx-community/Qwen3-4B-4bit", "Qwen3-4B"],
    ["Qwen/Qwen3-8B-AWQ", "Qwen3-8B"],
    ["TheBloke/Llama-2-7B-GPTQ", "Llama-2-7B"],
    ["turboderp/Llama-3-8B-exl2", "Llama-3-8B"],
    ["turboderp/Llama-3-8B-EXL3", "Llama-3-8B"],
    ["org/Model-FP8", "Model"],
    ["org/Model-fp16", "Model"],
    ["org/Model-BF16", "Model"],
    ["org/Model-FP32", "Model"],
    ["org/Model-int4", "Model"],
    ["org/Model-INT8", "Model"],
    ["onnx-community/Phi-3-onnx", "Phi-3"],
    ["org/Model-GPTQ-4bit", "Model"],
    ["org/Model-8B-Instruct", "Model-8B-Instruct"]
  ])("drops the format tags of %s", (modelId, name) => {
    const line = stripColors(formatFooter({ ...options, modelId }));

    expect(line.startsWith(`llm-artifacts main ${name} `)).toBe(true);
  });

  it("shows the estimated cost after the cache stats", () => {
    const cost = formatCost({ amount: 0.424, currency: CURRENCY.USD });
    const line = stripColors(formatFooter({ ...options, cost: 0.424 }));

    expect(line.endsWith(`♻2.1M ✔97.4% ${cost} 43k/82k ◑52.5% ▶`)).toBe(true);
  });

  it("shows no cost when it is 0", () => {
    const line = stripColors(formatFooter({ ...options, cost: 0 }));

    expect(line.endsWith("♻2.1M ✔97.4% 43k/82k ◑52.5% ▶")).toBe(true);
  });

  it("shows the manual icon when automatic compaction is off", () => {
    const line = stripColors(formatFooter({ ...options, autoCompaction: false }));

    expect(line.endsWith("⏸")).toBe(true);
  });
});
