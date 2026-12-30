import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { PACKAGE_MANIFEST } from "./constants/index.ts";
import type { WorkspacePackage } from "./types/index.ts";

/**
 * Reads a package.json, or returns an empty object if the file is missing or not valid JSON.
 */
function readManifest(file: string): Record<string, unknown> {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

/**
 * Reads the workspace patterns of the root package.json.
 * @returns The patterns, or an empty list if there are none.
 */
function readWorkspacePatterns(root: string): string[] {
  const { workspaces } = readManifest(path.join(root, PACKAGE_MANIFEST));

  return Array.isArray(workspaces) ? workspaces.filter(item => typeof item === "string") : [];
}

/**
 * Reads the manifest of one workspace folder.
 */
function toWorkspacePackage(root: string, dir: string): WorkspacePackage {
  const {
    name,
    private: isPrivate,
    dependencies
  } = readManifest(path.join(root, dir, PACKAGE_MANIFEST));

  return {
    dir,
    name: typeof name === "string" && name.length > 0 ? name : null,
    isPrivate: isPrivate === true,
    dependencies:
      typeof dependencies === "object" && dependencies !== null ? Object.keys(dependencies) : []
  };
}

/**
 * Lists every package of the workspaces in the root package.json, private or not.
 * @returns One entry per `package.json` that a workspace pattern matches, sorted by `dir`.
 */
export function listWorkspacePackages(root: string): WorkspacePackage[] {
  return readWorkspacePatterns(root)
    .flatMap(pattern => globSync(`${pattern}/${PACKAGE_MANIFEST}`, { cwd: root }))
    .map(manifest => path.posix.dirname(manifest.split(path.sep).join(path.posix.sep)))
    .map(dir => toWorkspacePackage(root, dir))
    .sort((a, b) => a.dir.localeCompare(b.dir));
}
