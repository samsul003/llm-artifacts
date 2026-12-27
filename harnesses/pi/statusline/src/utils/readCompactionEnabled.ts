import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads `compaction.enabled` from the `settings.json` in `agentDir`.
 * @returns False only when the setting is `false`. True if the file or the key is missing.
 */
export function readCompactionEnabled(agentDir: string): boolean {
  try {
    const settings = JSON.parse(readFileSync(join(agentDir, "settings.json"), "utf8"));

    return settings.compaction?.enabled !== false;
  } catch {
    return true;
  }
}
