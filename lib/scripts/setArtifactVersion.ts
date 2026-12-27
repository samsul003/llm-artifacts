import fs from "node:fs";

/** Sets the `version` field of the JSON manifest at `jsonPath` and writes the file back with 2-space indent. */
export function setArtifactVersion(jsonPath: string, version: string): void {
  const manifest = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

  manifest.version = version;

  fs.writeFileSync(jsonPath, JSON.stringify(manifest, null, 2) + "\n");
}

if (import.meta.main) {
  const [, , jsonPath, version]: string[] = process.argv;

  if (!jsonPath || !version) {
    console.error("Usage: setArtifactVersion.ts <manifest.json> <version>");
    process.exit(1);
  }

  setArtifactVersion(jsonPath, version);
}
