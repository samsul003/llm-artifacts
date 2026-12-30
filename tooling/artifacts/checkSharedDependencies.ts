import { isSharedDir } from "./isSharedDir.ts";
import { listWorkspacePackages } from "./listWorkspacePackages.ts";

/**
 * Checks that no package outside `packages/shared` lists a shared package in `dependencies`.
 * A publishable package bundles its shared code, so a listed shared package would be installed
 * from npm, where it does not exist.
 * @returns One error message per shared package listed, or an empty list.
 */
export function checkSharedDependencies(root: string): string[] {
  const packages = listWorkspacePackages(root);
  const sharedNames = new Set(
    packages.filter(({ dir }) => isSharedDir(dir)).flatMap(({ name }) => (name ? [name] : []))
  );

  return packages
    .filter(({ dir }) => !isSharedDir(dir))
    .flatMap(({ dir, name, dependencies }) =>
      dependencies
        .filter(dependency => sharedNames.has(dependency))
        .map(
          dependency =>
            `${dir}: "${name ?? dir}" lists the shared package "${dependency}" in dependencies, so it is not bundled`
        )
    );
}

if (import.meta.main) {
  const [, , root = "."]: string[] = process.argv;
  const errors = checkSharedDependencies(root);

  for (const error of errors) console.error(error);

  if (errors.length > 0) process.exit(1);
}
