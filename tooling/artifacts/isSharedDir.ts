import { SHARED_DIR } from "./constants/index.ts";

/**
 * Tells whether a package folder is under `packages/shared`.
 * @param dir The folder relative to the repo root, with forward slashes.
 */
export function isSharedDir(dir: string): boolean {
  return dir.startsWith(`${SHARED_DIR}/`);
}
