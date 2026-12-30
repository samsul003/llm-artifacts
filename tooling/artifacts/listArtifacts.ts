import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { PACKAGE_MANIFEST, PACKAGE_SCOPE_REGEX } from "./constants/index.ts";
import type { ArtifactEntry } from "./types/index.ts";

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
 * Turns the manifest of a workspace folder into an artifact.
 * @returns The entry, or null for a private package or a package without a name.
 */
function toArtifact(root: string, dir: string): ArtifactEntry | null {
  const { name, private: isPrivate } = readManifest(path.join(root, dir, PACKAGE_MANIFEST));

  return typeof name === "string" && name.length > 0 && isPrivate !== true
    ? { name: name.replace(PACKAGE_SCOPE_REGEX, ""), dir }
    : null;
}

/**
 * Lists the publishable packages of the workspaces in the root package.json.
 * A package is named after its package name without the scope. A private package is skipped.
 * @returns `{ name, dir }` for each one, sorted by `dir`.
 */
export function listArtifacts(root: string): ArtifactEntry[] {
  return readWorkspacePatterns(root)
    .flatMap(pattern => globSync(`${pattern}/${PACKAGE_MANIFEST}`, { cwd: root }))
    .map(manifest => path.posix.dirname(manifest.split(path.sep).join(path.posix.sep)))
    .map(dir => toArtifact(root, dir))
    .filter(entry => entry !== null)
    .sort((a, b) => a.dir.localeCompare(b.dir));
}

if (import.meta.main) {
  const [, , root = "."]: string[] = process.argv;

  console.log(JSON.stringify(listArtifacts(root)));
}
