import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { MARKETPLACE_MANIFEST, PLUGIN_MANIFEST } from "../constants/index.ts";
import type { MarketplacePlugin } from "../types/index.ts";
import { listArtifacts } from "./listArtifacts.ts";

/**
 * Checks that `marketplace.json` lists every plugin folder and points only at folders that exist.
 * The name in a `plugin.json` must equal the artifact name, which the release flow matches by name.
 * An entry pinned to a git ref (an object `source`) is matched by name only.
 * @returns One error message per mismatch, or an empty list when the file is consistent.
 */
export function checkMarketplaceEntries(root: string): string[] {
  const { plugins = [] } = JSON.parse(readFileSync(path.join(root, MARKETPLACE_MANIFEST), "utf8"));
  const entries: MarketplacePlugin[] = plugins;

  const folderErrors = listArtifacts(root)
    .filter(({ dir }) => existsSync(path.join(root, dir, PLUGIN_MANIFEST)))
    .flatMap(({ dir, name: artifactName }) => {
      const { name } = JSON.parse(readFileSync(path.join(root, dir, PLUGIN_MANIFEST), "utf8"));
      const entry = entries.find(candidate => candidate.name === name);
      const nameErrors =
        name !== artifactName
          ? [`${dir}: plugin.json name "${name}" differs from artifact name "${artifactName}"`]
          : [];

      if (!entry) {
        return [...nameErrors, `${dir} has a plugin.json but "${name}" is not in marketplace.json`];
      }

      if (typeof entry.source === "string" && entry.source !== `./${dir}`) {
        return [...nameErrors, `"${name}" has source ${entry.source}, but its folder is ./${dir}`];
      }

      return nameErrors;
    });

  const entryErrors = entries
    .filter(
      ({ source }) =>
        typeof source === "string" && !existsSync(path.join(root, source, PLUGIN_MANIFEST))
    )
    .map(({ name, source }) => `"${name}" points at ${source}, which has no plugin.json`);

  return [...folderErrors, ...entryErrors];
}

if (import.meta.main) {
  const [, , root = "."]: string[] = process.argv;
  const errors = checkMarketplaceEntries(root);

  for (const error of errors) console.error(error);

  if (errors.length > 0) process.exit(1);
}
