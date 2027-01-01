import { MODEL_FORMAT_SUFFIX_REGEX } from "../constants.ts";

/**
 * Shortens a model id to the name of the model: drops the organisation before the last `/`, the quant after `:` and the format tags at the end, such as `-GGUF` or `-4bit`.
 * @returns For example `Qwen3.5-35B-A3B`, or null when there is no model.
 */
export function enrichModelName(model: string | null): string | null {
  if (!model) return null;

  const [name = model] = model.split("/").pop()?.split(":") ?? [];

  return name.replace(MODEL_FORMAT_SUFFIX_REGEX, "") || null;
}
