#!/usr/bin/env node --experimental-strip-types
// Usage: node --experimental-strip-types set-plugin-version.ts <path-to-plugin.json> <version>
import fs from "node:fs";

export function setPluginVersion(jsonPath: string, version: string): void {
  const plugin = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

  plugin.version = version;

  fs.writeFileSync(jsonPath, JSON.stringify(plugin, null, 2) + "\n");
}

if (import.meta.main) {
  const [, , jsonPath, version]: string[] = process.argv;

  setPluginVersion(jsonPath, version);
}
