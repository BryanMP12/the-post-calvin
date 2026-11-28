import { getEmDashCollection, getTerm, type CacheHint } from "emdash";
import { pageOffset } from "../pagination";
import { sitePath } from "../url";
import { toPostCard, type PostCard } from "./posts";

/** The taxonomy name in the seed (AGENTS.md: query taxonomies by their exact name). */
export const CATEGORY_TAXONOMY = "category";

export interface Category {
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  /** Published essays in the category. */
  readonly count: number;
}

/** Number of list pages for `count` essays (at least 1, so an empty category still has its page). */
export function totalPages(count: number, perPage: number): number {
  return Math.max(1, Math.ceil(count / perPage));
}

export type CategoryPageResult =
  | {
      readonly kind: "ok";
      readonly category: Category;
      readonly cards: readonly PostCard[];
      readonly hasMore: boolean;
      readonly totalPages: number;
      readonly cacheHint: CacheHint;
    }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

/** A category and one page of its published essays, newest first. Not found past the last page. */
export async function getCategoryPage(options: {
  readonly slug: string;
  readonly page: number;
  readonly perPage: number;
}): Promise<CategoryPageResult> {
  const term = await getTerm(CATEGORY_TAXONOMY, options.slug);
  if (term === null) return { kind: "not-found" };
  const category: Category = {
    name: term.label,
    slug: term.slug,
    description: term.description?.trim() === "" ? null : (term.description?.trim() ?? null),
    count: term.count ?? 0,
  };
  const pages = totalPages(category.count, options.perPage);
  if (options.page > pages) return { kind: "not-found" };

  const { entries, error, hasMore, cacheHint } = await getEmDashCollection("posts", {
    status: "published",
    where: { [CATEGORY_TAXONOMY]: term.slug },
    limit: options.perPage,
    offset: pageOffset(options.page, options.perPage),
    orderBy: { published_at: "desc" },
  });
  if (error !== undefined) return { kind: "error", error };
  return {
    kind: "ok",
    category,
    cards: entries.map(toPostCard),
    hasMore: hasMore === true,
    totalPages: pages,
    cacheHint,
  };
}

/** The base path segments of a category archive, for pagination links. */
export function categoryArchiveBase(slug: string): readonly string[] {
  return ["category", slug];
}

/** `/category/{slug}/`. */
export function categoryPath(slug: string): string {
  return sitePath(...categoryArchiveBase(slug));
}
