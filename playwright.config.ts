import { defineConfig, devices } from "@playwright/test";

const port = 4322;
// Local D1/R2/KV for e2e only (read by astro.config.ts); reset before every run by tests/e2e/reset-state.ts.
const e2eStateDir = ".wrangler/e2e-state";

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] === undefined ? 0 : 2,
  reporter: process.env["CI"] === undefined ? "list" : [["github"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${String(port)}`,
    // Pages must work without JavaScript; tests that need it (axe) opt in.
    javaScriptEnabled: false,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // Build, reset the e2e state, then preview in the foreground (--ignore-lock: Astro would otherwise
    // background the server when it detects an agent, and Playwright must own the process).
    command: `pnpm build && node tests/e2e/reset-state.ts && pnpm exec astro preview --port ${String(port)} --ignore-lock`,
    url: `http://localhost:${String(port)}/`,
    env: { E2E_STATE_DIR: e2eStateDir },
    // Never reuse a server that might be using the dev database.
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "pipe",
  },
});
