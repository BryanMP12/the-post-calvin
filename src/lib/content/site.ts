import { getSiteSettingsWithCacheHint, type CacheHint } from "emdash";
import { resolveSiteIdentity, type SiteIdentity } from "./site-identity";

export interface SiteIdentityResult {
  readonly identity: SiteIdentity;
  /** Pass to `Astro.cache.set()` when `Astro.cache.enabled`. */
  readonly cacheHint: CacheHint;
}

/** The site's title and tagline, as editors set them in EmDash's settings. */
export async function getSiteIdentity(): Promise<SiteIdentityResult> {
  const { data, cacheHint } = await getSiteSettingsWithCacheHint();
  return { identity: resolveSiteIdentity(data), cacheHint };
}
