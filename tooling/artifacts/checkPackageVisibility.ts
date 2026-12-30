import { SHARED_DIR } from "./constants/index.ts";
import { isSharedDir } from "./isSharedDir.ts";
import { listWorkspacePackages } from "./listWorkspacePackages.ts";

/**
 * Checks that every package under `packages/shared` is private and no other package is.
 * A private package outside it would be skipped by the release without notice.
 * @returns One error message per package with the wrong visibility, or an empty list.
 */
export function checkPackageVisibility(root: string): string[] {
  return listWorkspacePackages(root).flatMap(({ dir, name, isPrivate }) => {
    const label = name ?? dir;
    const isShared = isSharedDir(dir);

    if (isShared && !isPrivate) {
      return [`${dir}: "${label}" is under ${SHARED_DIR} but is not private`];
    }

    if (!isShared && isPrivate) {
      return [
        `${dir}: "${label}" is private but is not under ${SHARED_DIR}, so it is never published`
      ];
    }

    return [];
  });
}

if (import.meta.main) {
  const [, , root = "."]: string[] = process.argv;
  const errors = checkPackageVisibility(root);

  for (const error of errors) console.error(error);

  if (errors.length > 0) process.exit(1);
}
