import { getEmDashCollection, getEmDashEntry, type CacheHint, type PortableTextBlock } from "emdash";
import type { Journal as JournalData } from "../../../emdash-env";
import { strings } from "../../strings";
import { isWebUrl, sitePath } from "../url";

/** The genre and medium options, as in the seed (docs/content-model.md). */
export const JOURNAL_GENRES = ["Fiction", "Nonfiction", "Poetry", "Review"] as const;
export type JournalGenre = (typeof JOURNAL_GENRES)[number];
/** The Media filter's choices; "Print and online" journals match both. */
export const JOURNAL_MEDIA_FILTERS = ["Print", "Online"] as const;
export type JournalMediaFilter = (typeof JOURNAL_MEDIA_FILTERS)[number];

/** Journals per table page ("Next 12"). */
export const JOURNALS_PER_PAGE = 12;
/** Upper bound on journals loaded for the table (the archive has about 65). */
const MAX_JOURNALS = 500;
/** Longest search text accepted. */
const MAX_QUERY_LENGTH = 100;

export interface Journal {
  readonly slug: string;
  /** The journal's notes page, `/{slug}/` (its old WordPress URL). */
  readonly path: string;
  readonly title: string;
  readonly genres: readonly JournalGenre[];
  readonly medium: string | null;
  readonly frequency: string | null;
  readonly length: string | null;
  readonly tagline: string | null;
  readonly established: string | null;
  readonly circulation: string | null;
  readonly payment: string | null;
  /** Only http(s) links. */
  readonly website: string | null;
  readonly about: string | null;
  readonly notes: readonly PortableTextBlock[];
}

export interface JournalEntryLike {
  readonly id: string;
  readonly data: Omit<JournalData, "id" | "slug" | "status" | "createdAt" | "updatedAt" | "publishedAt">;
}

function text(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

function isGenre(value: string): value is JournalGenre {
  return JOURNAL_GENRES.some((genre) => genre === value);
}

export function toJournal(entry: JournalEntryLike): Journal {
  const { data } = entry;
  const website = text(data.website);
  return {
    slug: entry.id,
    path: sitePath(entry.id),
    title: data.title,
    genres: (data.genres ?? []).filter(isGenre),
    medium: text(data.medium),
    frequency: text(data.frequency),
    length: text(data.length),
    tagline: text(data.tagline),
    established: text(data.established),
    circulation: text(data.circulation),
    payment: text(data.payment),
    website: website !== null && isWebUrl(website) ? website : null,
    about: text(data.about),
    notes: data.notes ?? [],
  };
}

/** The table's filters, read from the query string (`?journal=&genre=&media=&page=`). */
export interface JournalFilters {
  readonly query: string;
  readonly genre: JournalGenre | null;
  readonly media: JournalMediaFilter | null;
  readonly page: number;
}

/** Parses the filters; unknown or malformed values are ignored rather than rejected. */
export function parseJournalFilters(params: URLSearchParams): JournalFilters {
  const query = (params.get("journal") ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_QUERY_LENGTH);
  const genre = params.get("genre") ?? "";
  const media = params.get("media") ?? "";
  const page = params.get("page") ?? "";
  return {
    query,
    genre: isGenre(genre) ? genre : null,
    media: JOURNAL_MEDIA_FILTERS.find((option) => option === media) ?? null,
    page: /^[1-9][0-9]{0,3}$/.test(page) ? Number(page) : 1,
  };
}

/** Whether a journal's medium includes the filter (e.g. "Print and online" matches Print and Online). */
function matchesMedia(medium: string | null, filter: JournalMediaFilter): boolean {
  return medium?.toLowerCase().includes(filter.toLowerCase()) === true;
}

export function matchesFilters(journal: Journal, filters: Omit<JournalFilters, "page">): boolean {
  if (filters.genre !== null && !journal.genres.includes(filters.genre)) return false;
  if (filters.media !== null && !matchesMedia(journal.medium, filters.media)) return false;
  if (filters.query === "") return true;
  const needle = filters.query.toLowerCase();
  return [journal.title, journal.about, journal.tagline].some((field) =>
    field?.toLowerCase().includes(needle),
  );
}

/** The query string for a filtered table page (empty filters left out), ending at the table's anchor. */
export function journalTableHref(basePath: string, filters: JournalFilters, anchor: string): string {
  const params = new URLSearchParams();
  if (filters.query !== "") params.set("journal", filters.query);
  if (filters.genre !== null) params.set("genre", filters.genre);
  if (filters.media !== null) params.set("media", filters.media);
  if (filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return `${basePath}${query === "" ? "" : `?${query}`}#${anchor}`;
}

export interface JournalTablePage {
  readonly rows: readonly Journal[];
  /** Matching journals in all. */
  readonly total: number;
  /** 1-based positions of the first and last row shown (0 and 0 when nothing matches). */
  readonly from: number;
  readonly to: number;
  readonly previous: JournalFilters | null;
  readonly next: JournalFilters | null;
}

/** Filters and pages the table. A page past the end falls back to the last page. */
export function journalTablePage(journals: readonly Journal[], filters: JournalFilters): JournalTablePage {
  const matching = journals.filter((journal) => matchesFilters(journal, filters));
  const pages = Math.max(1, Math.ceil(matching.length / JOURNALS_PER_PAGE));
  const page = Math.min(filters.page, pages);
  const start = (page - 1) * JOURNALS_PER_PAGE;
  const rows = matching.slice(start, start + JOURNALS_PER_PAGE);
  return {
    rows,
    total: matching.length,
    from: rows.length === 0 ? 0 : start + 1,
    to: start + rows.length,
    previous: page > 1 ? { ...filters, page: page - 1 } : null,
    next: page < pages ? { ...filters, page: page + 1 } : null,
  };
}

export type JournalsResult =
  | { readonly kind: "ok"; readonly journals: readonly Journal[]; readonly cacheHint: CacheHint }
  | { readonly kind: "error"; readonly error: Error };

/** Every published journal, alphabetical. */
export async function getJournals(): Promise<JournalsResult> {
  const { entries, error, cacheHint } = await getEmDashCollection("journals", {
    status: "published",
    limit: MAX_JOURNALS,
    orderBy: { title: "asc" },
  });
  if (error !== undefined) return { kind: "error", error };
  return { kind: "ok", journals: entries.map(toJournal), cacheHint };
}

export type JournalResult =
  | { readonly kind: "ok"; readonly journal: Journal; readonly cacheHint: CacheHint }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

/** A published journal by slug, for its notes page. */
export async function getJournal(slug: string): Promise<JournalResult> {
  const { entry, error, cacheHint } = await getEmDashEntry("journals", slug);
  if (error !== undefined) return { kind: "error", error };
  if (entry === null) return { kind: "not-found" };
  return { kind: "ok", journal: toJournal(entry), cacheHint };
}

/** A labelled fact on a journal's page. */
export interface JournalFact {
  readonly label: string;
  readonly value: string;
}

/** The journal's facts in display order; empty ones are left out. */
export function journalFacts(journal: Journal): readonly JournalFact[] {
  const labels = strings.journal.facts;
  const facts: readonly (readonly [string, string | null])[] = [
    [labels.genres, journal.genres.length === 0 ? null : journal.genres.join(", ")],
    [labels.medium, journal.medium],
    [labels.frequency, journal.frequency],
    [labels.length, journal.length],
    [labels.established, journal.established],
    [labels.circulation, journal.circulation],
    [labels.payment, journal.payment],
  ];
  return facts.flatMap(([label, value]) => (value === null ? [] : [{ label, value }]));
}
