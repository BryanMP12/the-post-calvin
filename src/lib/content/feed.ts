import {
  getBylineBySlug,
  getEmDashCollection,
  getTerm,
  type CacheHint,
  type ContentBylineCredit,
} from "emdash";
import type { Post } from "../../../emdash-env";
import { strings } from "../../strings";
import { figureHtml, portableTextToHtml } from "../feed/html";
import type { FeedChannel, FeedItem } from "../feed/rss";
import { absoluteUrl, sitePath } from "../url";
import { CATEGORY_TAXONOMY } from "./categories";
import { resolveExcerpt } from "./excerpt";
import { toBylineLinks } from "./posts";

/** Essays per feed (WordPress's default, which subscribers' readers are used to). */
export const FEED_ITEM_COUNT = 10;
const TAG_TAXONOMY = "tag";

/** Which feed: the whole site, one category, or one writer (all at the old WordPress feed URLs). */
export type FeedScope =
  | { readonly kind: "site" }
  | { readonly kind: "category"; readonly slug: string }
  | { readonly kind: "writer"; readonly slug: string };

/** The site path of a feed: `/feed/`, `/category/{slug}/feed/`, `/author/{slug}/feed/`. */
export function feedPath(scope: FeedScope): string {
  switch (scope.kind) {
    case "site":
      return sitePath("feed");
    case "category":
      return sitePath("category", scope.slug, "feed");
    case "writer":
      return sitePath("author", scope.slug, "feed");
    default: {
      const unexpected: never = scope;
      return unexpected;
    }
  }
}

export interface FeedEntryLike {
  readonly id: string;
  readonly data: Pick<
    Post,
    "title" | "excerpt" | "content" | "featured_image" | "publishedAt" | "bylines" | "terms"
  >;
}

function termLabels(entry: FeedEntryLike, taxonomy: string): readonly string[] {
  return (entry.data.terms?.[taxonomy] ?? []).map((term) => term.label);
}

/** An essay as a feed item: full content with the featured image first. Unpublished essays are skipped. */
export function toFeedItem(entry: FeedEntryLike, origin: string): FeedItem | null {
  const { data } = entry;
  if (data.publishedAt === null) return null;
  const image = data.featured_image?.src === undefined ? null : absoluteUrl(data.featured_image.src, origin);
  const imageHtml =
    image === null
      ? ""
      : figureHtml(image, data.featured_image?.alt ?? "", data.featured_image?.caption ?? null);
  const credits: readonly ContentBylineCredit[] = data.bylines ?? [];
  return {
    title: data.title,
    link: absoluteUrl(sitePath(entry.id), origin),
    publishedAt: data.publishedAt,
    authors: toBylineLinks(credits).map((link) => link.name),
    categories: [...termLabels(entry, CATEGORY_TAXONOMY), ...termLabels(entry, TAG_TAXONOMY)],
    description: resolveExcerpt(data.excerpt, data.content),
    html: imageHtml + portableTextToHtml(data.content, origin),
    image,
  };
}

export type FeedResult =
  | { readonly kind: "ok"; readonly channel: FeedChannel; readonly cacheHint: CacheHint }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

/** The heading and filter for a scope, or null when its category or writer doesn't exist. */
async function scopeDetails(
  scope: FeedScope,
  site: { readonly title: string; readonly tagline: string | null },
): Promise<{
  readonly title: string;
  readonly description: string;
  readonly pagePath: string;
  readonly where?: Record<string, string>;
} | null> {
  const description = site.tagline ?? site.title;
  switch (scope.kind) {
    case "site":
      return { title: site.title, description, pagePath: sitePath() };
    case "category": {
      const term = await getTerm(CATEGORY_TAXONOMY, scope.slug, { includeCounts: false });
      if (term === null) return null;
      return {
        title: strings.feed.channelTitle(term.label, site.title),
        description,
        pagePath: sitePath("category", term.slug),
        where: { [CATEGORY_TAXONOMY]: term.slug },
      };
    }
    case "writer": {
      const byline = await getBylineBySlug(scope.slug);
      if (byline === null) return null;
      return {
        title: strings.feed.channelTitle(byline.displayName.trim(), site.title),
        description,
        pagePath: sitePath("author", byline.slug),
        where: { byline: byline.translationGroup ?? byline.id },
      };
    }
    default: {
      const unexpected: never = scope;
      return unexpected;
    }
  }
}

/** A feed's channel and its latest published essays, newest first. */
export async function getFeed(
  scope: FeedScope,
  site: { readonly title: string; readonly tagline: string | null },
  origin: string,
): Promise<FeedResult> {
  const details = await scopeDetails(scope, site);
  if (details === null) return { kind: "not-found" };
  const { entries, error, cacheHint } = await getEmDashCollection("posts", {
    status: "published",
    limit: FEED_ITEM_COUNT,
    orderBy: { published_at: "desc" },
    ...(details.where === undefined ? {} : { where: details.where }),
  });
  if (error !== undefined) return { kind: "error", error };
  return {
    kind: "ok",
    channel: {
      title: details.title,
      link: absoluteUrl(details.pagePath, origin),
      self: absoluteUrl(feedPath(scope), origin),
      description: details.description,
      items: entries.flatMap((entry) => toFeedItem(entry, origin) ?? []),
    },
    cacheHint,
  };
}
