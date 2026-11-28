import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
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
  // Self-hosted at build time from Google Fonts; rendered with <Font> in BaseLayout. Tailwind's font tokens
  // (src/styles/global.css) point at these variables.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Newsreader",
      cssVariable: "--ff-newsreader",
      weights: [400, 600],
      styles: ["normal", "italic"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Inter",
      cssVariable: "--ff-inter",
      weights: [400, 500, 600],
      styles: ["normal"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  devToolbar: { enabled: false },
});
