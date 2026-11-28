import type { CacheHint } from "emdash";
import { getEssay, type Essay, type EssayResult } from "./essay";
import { getSitePage, type SitePage, type SitePageResult } from "./pages";

/**
 * What `/{slug}/` shows. Essays and pages share the namespace (WordPress "post name" permalinks), so a slug
 * must belong to only one of them (docs/content-model.md, "URL rules").
 */
export type SlugTarget =
  | { readonly kind: "essay"; readonly essay: Essay; readonly cacheHint: CacheHint }
  | { readonly kind: "page"; readonly page: SitePage; readonly cacheHint: CacheHint }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

export interface SlugChoice {
  readonly target: SlugTarget;
  /** True when both an essay and a page use the slug: an editorial mistake to fix in the admin. */
  readonly collision: boolean;
}

/**
 * Picks what a slug shows from the lookups. If both exist (which shouldn't happen), the essay wins, since
 * most of the archive's inbound links are to essays, and the collision is reported.
 */
export function chooseSlugTarget(essay: EssayResult, page: SitePageResult): SlugChoice {
  if (essay.kind === "error") return { target: essay, collision: false };
  if (page.kind === "error") return { target: page, collision: false };
  const collision = essay.kind === "ok" && page.kind === "ok";
  if (essay.kind === "ok")
    return { target: { kind: "essay", essay: essay.essay, cacheHint: essay.cacheHint }, collision };
  if (page.kind === "ok")
    return { target: { kind: "page", page: page.page, cacheHint: page.cacheHint }, collision };
  return { target: { kind: "not-found" }, collision: false };
}

/** Resolves `/{slug}/` to an essay or a page. Logs a warning (the slug only) on a collision. */
export async function resolveSlug(slug: string): Promise<SlugTarget> {
  const [essay, page] = await Promise.all([getEssay(slug), getSitePage(slug)]);
  const { target, collision } = chooseSlugTarget(essay, page);
  if (collision) {
    console.warn(
      `[routing] "${slug}" is used by both an essay and a page; showing the essay. Rename one in the admin.`,
    );
  }
  return target;
}
