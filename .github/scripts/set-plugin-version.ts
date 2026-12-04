#!/usr/bin/env node --experimental-strip-types
// Usage: node --experimental-strip-types patch-plugin-version.ts <path-to-plugin.json> <version>
import fs from "node:fs";

const [, , jsonPath, version]: string[] = process.argv;
const plugin = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

plugin.version = version;

fs.writeFileSync(jsonPath, JSON.stringify(plugin, null, 2) + "\n");
