/** Manifest files of an artifact folder. The first one found gives the base version. */
export const ARTIFACT_MANIFESTS = [
  ".claude-plugin/plugin.json",
  "plugin.json",
  "package.json",
] as const;

/** Folder that holds artifacts such as the helix plugin. The artifact name is the folder name. */
export const ARTIFACTS_DIR = "artifacts";

/** Folder that holds per-tool packages, as `harnesses/<tool>/<package>/`. */
export const HARNESSES_DIR = "harnesses";

/** Matches the `@scope/` prefix of an npm package name. */
export const PACKAGE_SCOPE_REGEX = /^@[^/]+\//;
