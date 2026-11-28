import {
  getBylineBySlug,
  getEmDashCollection,
  type BylineSummary,
  type CacheHint,
  type ImageValue,
} from "emdash";
import { pageOffset } from "../pagination";
import { strings } from "../../strings";
import { sitePath } from "../url";
import { bylinePhoto } from "./essay";
import { toPostCard, type PostCard } from "./posts";

/** A writer's page header. */
export interface WriterProfile {
  readonly name: string;
  readonly slug: string;
  /** Group used to find their essays (any credit position). */
  readonly bylineGroup: string;
  readonly bio: string | null;
  readonly website: string | null;
  readonly photo: ImageValue | null;
  /** From the admin-created "Class year" byline field (docs/content-model.md), if set. */
  readonly classYear: number | null;
}

/**
 * The class year from a byline's custom fields. EmDash byline fields can't be numbers, so "Class year" is a
 * text field; only a plausible four-digit year counts.
 */
export function classYearFrom(customFields: BylineSummary["customFields"]): number | null {
  const value = customFields?.["class_year"];
  if (typeof value !== "string" || !/^\d{4}$/.test(value.trim())) return null;
  const year = Number(value.trim());
  return year >= 1900 && year <= 2100 ? year : null;
}

/** A website as readers see it: no protocol, no "www.", no trailing slash. Null if it isn't http(s). */
export function displayWebsite(url: string | null): string | null {
  if (url === null || !URL.canParse(url)) return null;
  const parsed = new URL(url);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");
  return `${parsed.host.replace(/^www\./, "")}${path}`;
}

function nonEmpty(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export function toWriterProfile(byline: BylineSummary): WriterProfile {
  const website = nonEmpty(byline.websiteUrl);
  return {
    name: byline.displayName.trim(),
    slug: byline.slug,
    bylineGroup: byline.translationGroup ?? byline.id,
    bio: nonEmpty(byline.bio),
    website: displayWebsite(website) === null ? null : website,
    photo: bylinePhoto(byline),
    classYear: classYearFrom(byline.customFields),
  };
}

export type WriterPageResult =
  | {
      readonly kind: "ok";
      readonly writer: WriterProfile;
      readonly cards: readonly PostCard[];
      readonly hasMore: boolean;
      readonly cacheHint: CacheHint;
    }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

/**
 * A writer and one page of their published essays, newest first. Not found when there's no such writer,
 * or the page is past their last essay (page 1 of a writer with no essays still renders).
 */
export async function getWriterPage(options: {
  readonly slug: string;
  readonly page: number;
  readonly perPage: number;
}): Promise<WriterPageResult> {
  const byline = await getBylineBySlug(options.slug);
  if (byline === null) return { kind: "not-found" };
  const writer = toWriterProfile(byline);

  const { entries, error, hasMore, cacheHint } = await getEmDashCollection("posts", {
    status: "published",
    where: { byline: writer.bylineGroup },
    limit: options.perPage,
    offset: pageOffset(options.page, options.perPage),
    orderBy: { published_at: "desc" },
  });
  if (error !== undefined) return { kind: "error", error };
  if (options.page > 1 && entries.length === 0) return { kind: "not-found" };
  return { kind: "ok", writer, cards: entries.map(toPostCard), hasMore: hasMore === true, cacheHint };
}

/** The base path segments of a writer's archive, for pagination links. */
export function writerArchiveBase(slug: string): readonly string[] {
  return ["author", slug];
}

/** `/author/{slug}/`. */
export function writerPath(slug: string): string {
  return sitePath(...writerArchiveBase(slug));
}

/** Alt text for a writer's photo: the media library's alt text, or "Photo of {name}". */
export function writerPhotoAlt(name: string, photo: ImageValue): string {
  const alt = photo.alt?.trim() ?? "";
  return alt === "" ? strings.writer.photoAlt(name) : alt;
}
