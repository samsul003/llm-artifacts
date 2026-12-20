import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads the name of the package.json in `baseDir`.
 * @returns The name, or null if `baseDir`, the file or the name is missing.
 */
export function readPackageName(baseDir?: string): string | null {
  if (!baseDir) return null;

  try {
    const { name } = JSON.parse(readFileSync(join(baseDir, "package.json"), "utf8"));

    return typeof name === "string" ? name : null;
  } catch {
    return null;
  }
}
