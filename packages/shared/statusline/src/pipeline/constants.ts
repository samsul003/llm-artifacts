import { CONTEXT_USAGE_LEVEL_COLOR } from "../context/index.ts";

/** Text colors of the status line, the same in every harness. A renderer looks them up by the meaning or the level of a text. */
export const DISPLAY_COLOR = {
  FOLDER: "#afafff",
  MODEL: "#87d7ff",
  /** For the context usage and the rate limits. */
  LEVEL: CONTEXT_USAGE_LEVEL_COLOR
} as const;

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
