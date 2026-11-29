import { strings } from "../../strings";

/** The site settings fields this module reads (a subset of EmDash's SiteSettings). */
export interface SiteIdentitySettings {
  readonly title?: string;
  readonly tagline?: string;
  readonly postsPerPage?: number;
  readonly timezone?: string;
}

export interface SiteIdentity {
  readonly title: string;
  readonly tagline: string | null;
  /** Essays per list page (EmDash's "posts per page" setting). */
  readonly postsPerPage: number;
  /** IANA time zone for dates, or undefined to use the default (see src/lib/format.ts). */
  readonly timeZone: string | undefined;
}

/** Essays per list page when the setting is missing or not a sensible whole number. */
export const DEFAULT_POSTS_PER_PAGE = 10;
const MAX_POSTS_PER_PAGE = 50;

function postsPerPage(value: number | undefined): number {
  return value !== undefined && Number.isInteger(value) && value >= 1 && value <= MAX_POSTS_PER_PAGE
    ? value
    : DEFAULT_POSTS_PER_PAGE;
}

function nonEmpty(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed === undefined || trimmed === "" ? null : trimmed;
}

/** Site title, tagline and list settings from EmDash's settings, with fallbacks for missing values. */
export function resolveSiteIdentity(settings: SiteIdentitySettings): SiteIdentity {
  return {
    title: nonEmpty(settings.title) ?? strings.site.titleFallback,
    tagline: nonEmpty(settings.tagline),
    postsPerPage: postsPerPage(settings.postsPerPage),
    timeZone: nonEmpty(settings.timezone) ?? undefined,
  };
}

/** The `<title>`: "Page — Site", or just the site title for the home page. */
export function documentTitle(pageTitle: string | undefined, siteTitle: string): string {
  const page = nonEmpty(pageTitle);
  return page === null || page === siteTitle ? siteTitle : `${page} — ${siteTitle}`;
}
