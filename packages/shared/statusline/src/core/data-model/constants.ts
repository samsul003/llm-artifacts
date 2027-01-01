import type { TokenUsage } from "../types.ts";

/** How full a share of an allowance is: the context window or a rate limit. */
export const LEVEL = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
  FULL: "full"
} as const;

/** The levels that rise with the share, from the share that must be exceeded: 25% is still low. Ascending. */
export const LEVEL_ABOVE = [
  { level: LEVEL.MEDIUM, above: 25 },
  { level: LEVEL.HIGH, above: 50 },
  { level: LEVEL.CRITICAL, above: 75 }
] as const;

/** Share, in percent, from which the level is full. */
export const LEVEL_FULL_PERCENT = 100;

/** The token usage of a session that has not sent anything yet. */
export const ZERO_TOKEN_USAGE: Readonly<TokenUsage> = {
  input: 0,
  output: 0,
  cacheRead: 0,
  cacheWrite: 0
};

/** Tags that Hugging Face repo names end with. They say how the weights are stored, not which model it is. */
export const MODEL_FORMAT_SUFFIX = {
  GGUF: "GGUF",
  AWQ: "AWQ",
  GPTQ: "GPTQ",
  EXL2: "EXL2",
  EXL3: "EXL3",
  FP8: "FP8",
  FP16: "FP16",
  FP32: "FP32",
  BF16: "BF16",
  INT4: "INT4",
  INT8: "INT8",
  ONNX: "ONNX"
} as const;

/** One or more format tags, or a bit width such as `-4bit` (MLX repos), at the end of a model name. */
export const MODEL_FORMAT_SUFFIX_REGEX = new RegExp(
  `(-(${Object.values(MODEL_FORMAT_SUFFIX).join("|")}|\\d+bit))+$`,
  "i"
);
