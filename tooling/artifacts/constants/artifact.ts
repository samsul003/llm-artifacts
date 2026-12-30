/** Manifest files of an artifact folder. The first one found gives the base version. */
export const ARTIFACT_MANIFESTS = [
  ".claude-plugin/plugin.json",
  "plugin.json",
  "package.json"
] as const;

/** Manifest of a Claude Code plugin, relative to its folder. */
export const PLUGIN_MANIFEST = ".claude-plugin/plugin.json";

/** The list of plugins Claude Code can install from this repository, relative to the repo root. */
export const MARKETPLACE_MANIFEST = ".claude-plugin/marketplace.json";

/** Folder of the private packages that publishable packages bundle. Nothing in it is published. */
export const SHARED_DIR = "packages/shared";

/** Manifest of an npm package, relative to its folder. */
export const PACKAGE_MANIFEST = "package.json";

/** Matches the `@scope/` prefix of an npm package name. */
export const PACKAGE_SCOPE_REGEX = /^@[^/]+\//;
