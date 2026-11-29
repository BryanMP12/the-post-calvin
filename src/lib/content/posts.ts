import { getEmDashCollection, type CacheHint, type ContentBylineCredit } from "emdash";
import type { Post } from "../../../emdash-env";
import { pageOffset } from "../pagination";
import { sitePath } from "../url";
import { resolveExcerpt } from "./excerpt";

/** A writer credited on an essay, linked to their writer page. */
export interface BylineLink {
  readonly name: string;
  readonly href: string;
}

/** Everything an essay card needs, already shaped for rendering. */
export interface PostCard {
  readonly href: string;
  readonly title: string;
  readonly bylines: readonly BylineLink[];
  readonly publishedAt: Date | null;
  readonly excerpt: string | null;
  readonly image: NonNullable<Post["featured_image"]> | null;
}

/** The entry fields a card reads (EmDash's `ContentEntry<Post>` has more). */
export interface PostEntryLike {
  readonly id: string;
  readonly data: Pick<Post, "title" | "excerpt" | "content" | "featured_image" | "publishedAt" | "bylines">;
}

/** Writers in credit order, each linking to `/author/{slug}/`. Credits without a name are skipped. */
export function toBylineLinks(credits: readonly ContentBylineCredit[] | undefined): readonly BylineLink[] {
  return (credits ?? [])
    .toSorted((a, b) => a.sortOrder - b.sortOrder)
    .filter((credit) => credit.byline.displayName.trim() !== "")
    .map((credit) => ({
      name: credit.byline.displayName.trim(),
      href: sitePath("author", credit.byline.slug),
    }));
}

/** Maps an essay entry to a card. `entry.id` is the slug, so it's the URL. */
export function toPostCard(entry: PostEntryLike): PostCard {
  return {
    href: sitePath(entry.id),
    title: entry.data.title,
    bylines: toBylineLinks(entry.data.bylines),
    publishedAt: entry.data.publishedAt,
    excerpt: resolveExcerpt(entry.data.excerpt, entry.data.content),
    image: entry.data.featured_image ?? null,
  };
}

export type PostListResult =
  | {
      readonly kind: "ok";
      readonly cards: readonly PostCard[];
      /** Whether an older page exists. */
      readonly hasMore: boolean;
      /** Pass to `Astro.cache.set()` when `Astro.cache.enabled`. */
      readonly cacheHint: CacheHint;
    }
  | { readonly kind: "error"; readonly error: Error };

/** One page of published essays, newest first. */
export async function getPostList(options: {
  readonly page: number;
  readonly perPage: number;
}): Promise<PostListResult> {
  const { entries, error, hasMore, cacheHint } = await getEmDashCollection("posts", {
    status: "published",
    limit: options.perPage,
    offset: pageOffset(options.page, options.perPage),
    orderBy: { published_at: "desc" },
  });
  if (error !== undefined) return { kind: "error", error };
  return { kind: "ok", cards: entries.map(toPostCard), hasMore: hasMore === true, cacheHint };
}
