/** A workspace package as the repo checks need it: its folder, name, visibility and runtime dependencies. */
export type WorkspacePackage = {
  dir: string;
  /** The full name with its scope, or null if the package has none. */
  name: string | null;
  isPrivate: boolean;
  /** Names listed in `dependencies`, not in `devDependencies`. */
  dependencies: string[];
};
