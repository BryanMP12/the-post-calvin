import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

// Set by playwright.config.ts: e2e runs keep their local D1/R2/KV in their own folder, never the dev data.
const e2eState = process.env["E2E_STATE_DIR"];

export default defineConfig({
  // CMS pages render on demand so editors' changes appear without a redeploy (AGENTS.md "Astro rules").
  output: "server",
  // WordPress URLs end in a slash (/{slug}/, /author/{slug}/, /feed/). "always" would enforce that, but it
  // 404s EmDash's own slash-less admin and API URLs (e.g. its redirect to /_emdash/admin/setup). So both
  // forms are served, and every link, canonical, sitemap and feed URL uses the slash via src/lib/url.ts.
  // Set only here.
  trailingSlash: "ignore",
  adapter: cloudflare(e2eState === undefined ? {} : { persistState: { path: e2eState } }),
  image: {
    layout: "constrained",
    responsiveStyles: true,
  },
  integrations: [
    // Only for EmDash's admin UI, which is built with React. Never use React in src/.
    react(),
    emdash({
      database: d1({ binding: "DB", session: "auto", coalesce: true }),
      storage: r2({ binding: "MEDIA" }),
    }),
  ],
  devToolbar: { enabled: false },
});
