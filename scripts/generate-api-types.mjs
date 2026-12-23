#!/usr/bin/env node
// Generates TypeScript types from the backend's published OpenAPI specs
// (API-04). The specs live in the sibling backend repository's docs/openapi/
// directory; run `scripts/generate-openapi-specs.sh` there first when the
// API changes, then re-run this script and commit the regenerated types.
//
// Output: src/app/api-types/<service>.ts — one `paths`/`components` module
// per service, importable from any TypeScript consumer and used as the
// typed contract for the JavaScript services in src/app/services/.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const specsDir = join(
  root,
  "..",
  "web-platform-for-games-server-microservices",
  "docs",
  "openapi",
);
const outDir = join(root, "src", "app", "api-types");

const services = [
  "user-service",
  "security-service",
  "hangman-service",
  "tictactoe-service",
  "dots-and-boxes-service",
  "data-aggregation-service",
];

if (!existsSync(specsDir)) {
  console.error(
    `Published specs not found at ${specsDir}. Run scripts/generate-openapi-specs.sh in the backend repository first.`,
  );
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });

for (const service of services) {
  const spec = join(specsDir, `${service}.json`);
  const out = join(outDir, `${service}.ts`);
  execFileSync(
    join(root, "node_modules", ".bin", "openapi-typescript"),
    [spec, "-o", out],
    { stdio: "inherit" },
  );
  console.log(`generated ${out}`);
}
