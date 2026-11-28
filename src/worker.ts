// EmDash's Worker entry point, re-exported unchanged. Its default export already combines Astro's
// fetch handler with `scheduled: createScheduledHandler()`, which runs on the cron in wrangler.jsonc
// (scheduled publishing, backups, maintenance). PluginBridge is harmless without sandboxed plugins and
// keeps them possible later. Co-editing room classes are not exported: EMDASH_ROOMS is not bound.
export { default, PluginBridge } from "@emdash-cms/cloudflare/worker";
