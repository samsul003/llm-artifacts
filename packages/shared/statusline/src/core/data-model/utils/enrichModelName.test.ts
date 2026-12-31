import { describe, expect, it } from "vitest";
import { enrichModelName } from "./enrichModelName.ts";

describe("enrichModelName", () => {
  it("drops the organisation before the last slash and the quant after the colon", () => {
    expect(enrichModelName("unsloth/Qwen3.5-35B-A3B-GGUF:Q4_K_M")).toBe("Qwen3.5-35B-A3B");
  });

  it("keeps a model id that has nothing to drop", () => {
    expect(enrichModelName("claude-fable-5-1")).toBe("claude-fable-5-1");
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
  ])("drops the format tags of %s", (model, name) => {
    expect(enrichModelName(model)).toBe(name);
  });

  it("is null when the host gives no model, or an empty one", () => {
    expect(enrichModelName(null)).toBeNull();
    expect(enrichModelName("")).toBeNull();
  });
});
