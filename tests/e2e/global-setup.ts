// Runs once before the e2e tests, against the fresh preview server (empty database, see reset-state.ts).
// It performs EmDash's setup step the way the admin wizard does, with "include sample content", so the
// seed's fixture content is what tests read. The seed is applied in chunks (Workers request budgets), so
// the call repeats until EmDash reports `seedComplete`; already-created items are skipped each time.
// The admin-account step is not needed: public pages render once the site step is done.
import { z } from "astro/zod";
import type { FullConfig } from "@playwright/test";
import { strings } from "../../src/strings.ts";

const setupResponse = z.object({
  success: z.literal(true),
  data: z.object({ seedComplete: z.boolean() }),
});

// The full seed takes a handful of chunks; this bound only stops an endless loop.
const MAX_SETUP_CALLS = 50;

export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0]?.use.baseURL;
  if (baseURL === undefined) throw new Error("playwright.config.ts must set use.baseURL");

  for (let call = 1; call <= MAX_SETUP_CALLS; call++) {
    const response = await fetch(new URL("/_emdash/api/setup", baseURL), {
      method: "POST",
      // EmDash's CSRF check for API calls.
      headers: { "Content-Type": "application/json", "X-EmDash-Request": "1" },
      body: JSON.stringify({ title: strings.site.titleFallback, includeContent: true }),
    });
    const body: unknown = await response.json();
    if (!response.ok) {
      throw new Error(`EmDash setup failed (HTTP ${String(response.status)}): ${JSON.stringify(body)}`);
    }
    if (setupResponse.parse(body).data.seedComplete) return;
  }
  throw new Error(`EmDash setup did not finish seeding after ${String(MAX_SETUP_CALLS)} calls`);
}
