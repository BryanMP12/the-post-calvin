import { strings } from "../../strings";

/** The site settings fields this module reads (a subset of EmDash's SiteSettings). */
export interface SiteIdentitySettings {
  readonly title?: string;
  readonly tagline?: string;
}

export interface SiteIdentity {
  readonly title: string;
  readonly tagline: string | null;
}

function nonEmpty(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === "" ? null : trimmed;
}

/** Site title and tagline from EmDash's settings, with the fallback title if none is set. */
export function resolveSiteIdentity(settings: SiteIdentitySettings): SiteIdentity {
  return {
    title: nonEmpty(settings.title) ?? strings.site.titleFallback,
    tagline: nonEmpty(settings.tagline),
  };
}

/** The `<title>`: "Page — Site", or just the site title for the home page. */
export function documentTitle(pageTitle: string | undefined, siteTitle: string): string {
  const page = nonEmpty(pageTitle);
  return page === null || page === siteTitle ? siteTitle : `${page} — ${siteTitle}`;
}
