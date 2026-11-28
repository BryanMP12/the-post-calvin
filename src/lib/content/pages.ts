import { getEmDashEntry, type CacheHint, type PortableTextBlock } from "emdash";
import type { Page } from "../../../emdash-env";
import { sitePath } from "../url";

/** A standalone page (About, Donate, …). */
export interface SitePage {
  /** Database id. */
  readonly id: string;
  readonly slug: string;
  readonly path: string;
  readonly title: string;
  readonly intro: string | null;
  readonly content: readonly PortableTextBlock[];
  readonly updatedAt: Date;
}

export interface PageEntryLike {
  readonly id: string;
  readonly data: Pick<Page, "id" | "title" | "intro" | "content" | "updatedAt">;
}

export function toSitePage(entry: PageEntryLike): SitePage {
  const intro = entry.data.intro?.trim() ?? "";
  return {
    id: entry.data.id,
    slug: entry.id,
    path: sitePath(entry.id),
    title: entry.data.title,
    intro: intro === "" ? null : intro,
    content: entry.data.content ?? [],
    updatedAt: entry.data.updatedAt,
  };
}

export type SitePageResult =
  | { readonly kind: "ok"; readonly page: SitePage; readonly cacheHint: CacheHint }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

/** A published page by slug. */
export async function getSitePage(slug: string): Promise<SitePageResult> {
  const { entry, error, cacheHint } = await getEmDashEntry("pages", slug);
  if (error !== undefined) return { kind: "error", error };
  if (entry === null) return { kind: "not-found" };
  return { kind: "ok", page: toSitePage(entry), cacheHint };
}
