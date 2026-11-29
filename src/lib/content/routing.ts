import type { CacheHint } from "emdash";
import { getEssay, type Essay, type EssayResult } from "./essay";
import { getJournal, type Journal, type JournalResult } from "./journals";
import { getSitePage, type SitePage, type SitePageResult } from "./pages";

/**
 * What `/{slug}/` shows. Essays, pages and journal notes share the namespace (WordPress "post name"
 * permalinks), so a slug must belong to only one of them (docs/content-model.md, "URL rules").
 */
export type SlugTarget =
  | { readonly kind: "essay"; readonly essay: Essay; readonly cacheHint: CacheHint }
  | { readonly kind: "page"; readonly page: SitePage; readonly cacheHint: CacheHint }
  | { readonly kind: "journal"; readonly journal: Journal; readonly cacheHint: CacheHint }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

export interface SlugChoice {
  readonly target: SlugTarget;
  /** True when more than one kind uses the slug: an editorial mistake to fix in the admin. */
  readonly collision: boolean;
}

/**
 * Picks what a slug shows from the three lookups. If more than one exists (which shouldn't happen), the
 * essay wins, then the page (most inbound links are to essays), and the collision is reported.
 */
export function chooseSlugTarget(
  essay: EssayResult,
  page: SitePageResult,
  journal: JournalResult,
): SlugChoice {
  for (const result of [essay, page, journal]) {
    if (result.kind === "error") return { target: result, collision: false };
  }
  const found = [essay, page, journal].filter((result) => result.kind === "ok").length;
  const collision = found > 1;
  if (essay.kind === "ok")
    return { target: { kind: "essay", essay: essay.essay, cacheHint: essay.cacheHint }, collision };
  if (page.kind === "ok")
    return { target: { kind: "page", page: page.page, cacheHint: page.cacheHint }, collision };
  if (journal.kind === "ok") {
    return { target: { kind: "journal", journal: journal.journal, cacheHint: journal.cacheHint }, collision };
  }
  return { target: { kind: "not-found" }, collision: false };
}

/** Resolves `/{slug}/`. Logs a warning (the slug only) on a collision. */
export async function resolveSlug(slug: string): Promise<SlugTarget> {
  const [essay, page, journal] = await Promise.all([getEssay(slug), getSitePage(slug), getJournal(slug)]);
  const { target, collision } = chooseSlugTarget(essay, page, journal);
  if (collision) {
    console.warn(
      `[routing] "${slug}" is used by more than one essay, page or journal; rename one in the admin.`,
    );
  }
  return target;
}
