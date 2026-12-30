import { PACKAGE_SCOPE_REGEX } from "./constants/index.ts";
import { listWorkspacePackages } from "./listWorkspacePackages.ts";
import type { ArtifactEntry } from "./types/index.ts";

/**
 * Lists the publishable packages of the workspaces in the root package.json.
 * A package is named after its package name without the scope. A private package is skipped.
 * @returns `{ name, dir }` for each one, sorted by `dir`.
 */
export function listArtifacts(root: string): ArtifactEntry[] {
  return listWorkspacePackages(root).flatMap(({ dir, name, isPrivate }) =>
    name && !isPrivate ? [{ name: name.replace(PACKAGE_SCOPE_REGEX, ""), dir }] : []
  );
}

if (import.meta.main) {
  const [, , root = "."]: string[] = process.argv;

  console.log(JSON.stringify(listArtifacts(root)));
}
