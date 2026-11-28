import { getMenuWithCacheHint, type CacheHint } from "emdash";

/** A top-level link in a site menu. */
export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export interface NavigationResult {
  readonly links: readonly NavLink[];
  /** Pass to `Astro.cache.set()` when `Astro.cache.enabled`. */
  readonly cacheHint: CacheHint;
}

/** The menu fields this site uses; EmDash's `MenuItem` has more. */
interface MenuItemLike {
  readonly label: string;
  readonly url: string;
}

/**
 * Top-level links of a menu, in the editors' order. Items without a label or URL are skipped (a half-filled
 * item in the admin shouldn't render as an empty link); nested items are ignored, since the design's menus are
 * flat. A missing menu gives no links.
 */
export function toNavLinks(items: readonly MenuItemLike[] | undefined): readonly NavLink[] {
  return (items ?? [])
    .map((item) => ({ label: item.label.trim(), href: item.url.trim() }))
    .filter((link) => link.label !== "" && link.href !== "");
}

/**
 * The links of an EmDash menu, by its name in the admin (e.g. `"primary"` for the header).
 * Editors create and edit menus under Menus; until a menu exists, it has no links.
 */
export async function getNavigation(menuName: string): Promise<NavigationResult> {
  const { data, cacheHint } = await getMenuWithCacheHint(menuName);
  return { links: toNavLinks(data?.items), cacheHint };
}
