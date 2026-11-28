// Runs before `astro preview` in Playwright's webServer (playwright.config.ts), after the build:
// - removes the e2e state folder, so each run starts from an empty local database;
// - removes the build's copy of .dev.vars, so personal dev vars never change e2e results.
// Paths are fixed here on purpose: this script deletes nothing else.
import { rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));

for (const target of [".wrangler/e2e-state", "dist/server/.dev.vars"]) {
  rmSync(path.join(root, target), { recursive: true, force: true });
}
