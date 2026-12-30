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

/** Folder that holds artifacts such as the helix plugin. The artifact name is the folder name. */
export const SKILLS_DIR = "packages/skills";

/** Folder that holds per-tool packages, as `packages/extensions/<tool>/<package>/`. */
export const EXTENSIONS_DIR = "packages/extensions";

/** Matches the `@scope/` prefix of an npm package name. */
export const PACKAGE_SCOPE_REGEX = /^@[^/]+\//;
