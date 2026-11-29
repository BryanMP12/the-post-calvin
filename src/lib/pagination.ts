import { sitePath } from "./url";

/**
 * The `{n}` in a WordPress-style `/page/{n}/` URL. Page 1 has no `/page/1/` URL of its own (it's the
 * archive's first URL), so it's reported separately for a redirect.
 */
export type PageParam =
  | { readonly kind: "page"; readonly page: number }
  | { readonly kind: "first" }
  | { readonly kind: "invalid" };

/** Largest page number accepted (far beyond the archive; stops absurd offsets). */
const MAX_PAGE = 10_000;

export function parsePageParam(raw: string | undefined): PageParam {
  if (raw === undefined || !/^[1-9][0-9]*$/.test(raw)) return { kind: "invalid" };
  const page = Number(raw);
  if (page > MAX_PAGE) return { kind: "invalid" };
  return page === 1 ? { kind: "first" } : { kind: "page", page };
}

/** URL of page `page` of an archive whose first page is `base` (e.g. `[]` for home, `["author", slug]`). */
export function archivePagePath(base: readonly string[], page: number): string {
  return page <= 1 ? sitePath(...base) : sitePath(...base, "page", String(page));
}

export interface PageLinks {
  readonly page: number;
  /** Total pages, when the archive knows its size (categories do; EmDash gives no count for others). */
  readonly totalPages: number | null;
  /** Link to the newer page (lower number), if any. */
  readonly newer: string | null;
  /** Link to the older page (higher number), if any. */
  readonly older: string | null;
}

/** Newer/older links for a newest-first archive page. */
export function pageLinks(
  base: readonly string[],
  page: number,
  hasMore: boolean,
  totalPages: number | null = null,
): PageLinks {
  return {
    page,
    totalPages,
    newer: page > 1 ? archivePagePath(base, page - 1) : null,
    older: hasMore ? archivePagePath(base, page + 1) : null,
  };
}

/** Query offset for a 1-based page. */
export function pageOffset(page: number, perPage: number): number {
  return (page - 1) * perPage;
}
