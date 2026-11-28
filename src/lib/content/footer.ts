import { getWidgetAreaWithCacheHint, type CacheHint, type PortableTextBlock } from "emdash";
import { getBooks, type Book } from "./books";
import { getNavigation, type NavLink } from "./navigation";

/** The widget area and menu the footer reads (docs/content-model.md). */
export const FOOTER_WIDGET_AREA = "footer";
export const FOOTER_MENU = "footer";

/** The footer's CMS content. */
export interface FooterContent {
  /** The editors' short text beside the logo ("Published with the …"). */
  readonly text: readonly PortableTextBlock[];
  readonly links: readonly NavLink[];
  readonly books: readonly Book[];
  readonly cacheHints: readonly CacheHint[];
}

/** The widget fields read here; EmDash's widgets have more. */
interface WidgetLike {
  readonly type: string;
  readonly content?: readonly PortableTextBlock[];
}

/** The rich text of the area's content widgets, in order (other widget types are ignored). */
export function footerText(widgets: readonly WidgetLike[] | undefined): readonly PortableTextBlock[] {
  return (widgets ?? []).flatMap((widget) => (widget.type === "content" ? (widget.content ?? []) : []));
}

/**
 * Everything the footer shows from EmDash. The footer is on every page, so a failed books query leaves the
 * book list empty rather than breaking the page.
 */
export async function getFooterContent(): Promise<FooterContent> {
  const [area, links, books] = await Promise.all([
    getWidgetAreaWithCacheHint(FOOTER_WIDGET_AREA),
    getNavigation(FOOTER_MENU),
    getBooks(),
  ]);
  return {
    text: footerText(area.data?.widgets),
    links: links.links,
    books: books.kind === "ok" ? books.books : [],
    cacheHints: [area.cacheHint, links.cacheHint, ...(books.kind === "ok" ? [books.cacheHint] : [])],
  };
}
