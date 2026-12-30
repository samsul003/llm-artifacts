import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { EXTENSIONS_DIR, PACKAGE_SCOPE_REGEX, SKILLS_DIR } from "../constants/index.ts";
import type { ArtifactEntry } from "../types/index.ts";

/**
 * Lists the folders in a directory.
 * @returns The folder names, sorted, or an empty list if the directory does not exist.
 */
function listFolders(directory: string): string[] {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();
}

/**
 * Reads the name of a package.json.
 * @returns The name without its scope, or null if the file or the name is missing.
 */
function readPackageName(packageJson: string): string | null {
  try {
    const { name } = JSON.parse(readFileSync(packageJson, "utf8"));

    return typeof name === "string" && name.length > 0
      ? name.replace(PACKAGE_SCOPE_REGEX, "")
      : null;
  } catch {
    return null;
  }
}

/**
 * Lists the artifacts in `packages/skills/` and the packages in `packages/extensions/<tool>/`.
 * An artifact is named after its folder, an extension after its package name without the scope.
 * @returns `{ name, dir }` for each one, sorted by `dir`.
 */
export function listArtifacts(root: string): ArtifactEntry[] {
  const entries: ArtifactEntry[] = [];

  for (const name of listFolders(path.join(root, SKILLS_DIR))) {
    entries.push({ name, dir: `${SKILLS_DIR}/${name}` });
  }

  for (const tool of listFolders(path.join(root, EXTENSIONS_DIR))) {
    for (const folder of listFolders(path.join(root, EXTENSIONS_DIR, tool))) {
      const dir = `${EXTENSIONS_DIR}/${tool}/${folder}`;
      const name = readPackageName(path.join(root, dir, "package.json"));

      if (name) entries.push({ name, dir });
    }
  }

  return entries.sort((a, b) => a.dir.localeCompare(b.dir));
}

if (import.meta.main) {
  const [, , root = "."]: string[] = process.argv;

  console.log(JSON.stringify(listArtifacts(root)));
}
