import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Finds Pi's agent directory: `PI_CODING_AGENT_DIR` if set, else `~/.pi/agent`.
 * @returns The absolute path.
 */
export function resolveAgentDir(): string {
  return process.env.PI_CODING_AGENT_DIR ?? join(homedir(), ".pi", "agent");
}
