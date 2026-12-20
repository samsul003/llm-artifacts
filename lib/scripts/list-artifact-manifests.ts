import { existsSync } from "node:fs";
import path from "node:path";
import { ARTIFACT_MANIFESTS } from "../constants/index.ts";

/**
 * Lists the manifest files of an artifact folder, in a fixed order.
 * @returns The paths of the manifests that exist.
 */
export function listArtifactManifests(artifactDir: string): string[] {
  return ARTIFACT_MANIFESTS.map((manifest) => path.join(artifactDir, manifest)).filter((file) =>
    existsSync(file),
  );
}

if (import.meta.main) {
  const [, , artifactDir]: string[] = process.argv;

  if (!artifactDir) {
    console.error("Usage: list-artifact-manifests.ts <artifact-dir>");
    process.exit(1);
  }

  for (const file of listArtifactManifests(artifactDir)) console.log(file);
}
