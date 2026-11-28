/**
 * The only place site URLs are built. Paths end in a slash, like the WordPress URLs they preserve.
 * Astro serves both forms (`trailingSlash: "ignore"`, see astro.config.ts), so the slashed form is
 * canonical only because every link is built here.
 */

/** Joins path segments into a site path: `sitePath("author", "jane")` → `/author/jane/`. */
export function sitePath(...segments: readonly string[]): string {
  const parts = segments.flatMap((segment) => segment.split("/")).filter((part) => part !== "");
  if (parts.length === 0) {
    return "/";
  }
  return `/${parts.map((part) => encodeURIComponent(part)).join("/")}/`;
}

/** Resolves a site path against the site's origin, e.g. for canonical and Open Graph URLs. */
export function absoluteUrl(path: string, origin: URL | string): string {
  return new URL(path, origin).href;
}
