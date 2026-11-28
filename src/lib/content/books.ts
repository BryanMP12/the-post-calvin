import { getEmDashCollection, type CacheHint, type ImageValue } from "emdash";
import type { Book as BookData } from "../../../emdash-env";
import { strings } from "../../strings";
import { isWebUrl, sitePath } from "../url";

export interface BookEdition {
  readonly format: string;
  readonly price: string | null;
}

export interface BookRetailer {
  readonly name: string;
  readonly url: string;
}

/** A book as the Books page and footer show it. */
export interface Book {
  /** Slug: the anchor on /books/ (old WordPress book pages redirect to /books/#{slug}). */
  readonly slug: string;
  readonly href: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly cover: ImageValue | null;
  readonly coverAlt: string;
  readonly years: string | null;
  readonly description: string | null;
  readonly credits: string | null;
  readonly sizeNote: string | null;
  readonly editions: readonly BookEdition[];
  readonly retailers: readonly BookRetailer[];
  readonly contributors: string | null;
}

function text(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export interface BookEntryLike {
  readonly id: string;
  readonly data: Pick<
    BookData,
    | "title"
    | "short_title"
    | "cover"
    | "years"
    | "description"
    | "credits"
    | "size_note"
    | "editions"
    | "retailers"
    | "contributors"
  >;
}

/** Maps a book entry. Editions without a format and stores without a name or a web link are dropped. */
export function toBook(entry: BookEntryLike): Book {
  const { data } = entry;
  const shortTitle = text(data.short_title) ?? data.title;
  const coverAlt = text(data.cover?.alt) ?? strings.books.coverAlt(shortTitle);
  return {
    slug: entry.id,
    href: `${sitePath("books")}#${encodeURIComponent(entry.id)}`,
    title: data.title,
    shortTitle,
    cover: data.cover ?? null,
    coverAlt,
    years: text(data.years),
    description: text(data.description),
    credits: text(data.credits),
    sizeNote: text(data.size_note),
    editions: (data.editions ?? []).flatMap((edition) => {
      const format = text(edition.format);
      return format === null ? [] : [{ format, price: text(edition.price) }];
    }),
    retailers: (data.retailers ?? []).flatMap((retailer) => {
      const name = text(retailer.name);
      const url = retailer.url.trim();
      return name === null || !isWebUrl(url) ? [] : [{ name, url }];
    }),
    contributors: text(data.contributors),
  };
}

export type BooksResult =
  | { readonly kind: "ok"; readonly books: readonly Book[]; readonly cacheHint: CacheHint }
  | { readonly kind: "error"; readonly error: Error };

/** All published books, in the editors' order. */
export async function getBooks(): Promise<BooksResult> {
  const { entries, error, cacheHint } = await getEmDashCollection("books", {
    status: "published",
    orderBy: { sort_order: "asc", title: "asc" },
  });
  if (error !== undefined) return { kind: "error", error };
  return { kind: "ok", books: entries.map(toBook), cacheHint };
}
