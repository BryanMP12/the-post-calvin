import { describe, expect, it } from "vitest";
import {
  JOURNALS_PER_PAGE,
  journalFacts,
  journalTableHref,
  journalTablePage,
  matchesFilters,
  parseJournalFilters,
  toJournal,
  type Journal,
} from "../../src/lib/content/journals";

function journal(title: string, overrides: Partial<Journal> = {}): Journal {
  return {
    ...toJournal({ id: title.toLowerCase().replaceAll(" ", "-"), data: { title } }),
    ...overrides,
  };
}

describe("toJournal", () => {
  it("keeps known genres, trims text and drops non-web links", () => {
    const j = toJournal({
      id: "the-iowa-review",
      data: {
        title: "The Iowa Review",
        genres: ["Fiction", "Poetry"],
        medium: "Print",
        about: "  Three a year. ",
        website: "javascript:alert(1)",
      },
    });
    expect(j).toMatchObject({
      path: "/the-iowa-review/",
      genres: ["Fiction", "Poetry"],
      medium: "Print",
      about: "Three a year.",
      website: null,
      notes: [],
    });
  });
});

describe("parseJournalFilters", () => {
  it("reads known values", () => {
    expect(
      parseJournalFilters(new URLSearchParams("journal= iowa  review &genre=Poetry&media=Online&page=3")),
    ).toEqual({
      query: "iowa review",
      genre: "Poetry",
      media: "Online",
      page: 3,
    });
  });

  it("ignores unknown or malformed values", () => {
    expect(parseJournalFilters(new URLSearchParams("genre=Drama&media=Radio&page=0"))).toEqual({
      query: "",
      genre: null,
      media: null,
      page: 1,
    });
    expect(
      parseJournalFilters(new URLSearchParams(`journal=${"x".repeat(300)}&page=abc`)).query,
    ).toHaveLength(100);
  });
});

describe("matchesFilters", () => {
  const both = journal("Both Ways", {
    medium: "Print and online",
    genres: ["Poetry"],
    about: "Faith and verse",
  });
  const none = { query: "", genre: null, media: null } as const;

  it("matches media inclusively and genres exactly", () => {
    expect(matchesFilters(both, { ...none, media: "Print" })).toBe(true);
    expect(matchesFilters(both, { ...none, media: "Online" })).toBe(true);
    expect(matchesFilters(both, { ...none, genre: "Poetry" })).toBe(true);
    expect(matchesFilters(both, { ...none, genre: "Fiction" })).toBe(false);
    expect(matchesFilters(journal("No Medium"), { ...none, media: "Print" })).toBe(false);
  });

  it("searches title, about and tagline, ignoring case", () => {
    expect(matchesFilters(both, { ...none, query: "both" })).toBe(true);
    expect(matchesFilters(both, { ...none, query: "VERSE" })).toBe(true);
    expect(matchesFilters(both, { ...none, query: "prose" })).toBe(false);
  });
});

describe("journalTablePage", () => {
  const journals = Array.from({ length: 30 }, (_, i) => journal(`Journal ${String(i + 1).padStart(2, "0")}`));
  const filters = { query: "", genre: null, media: null, page: 1 } as const;

  it("shows 12 rows a page with previous/next", () => {
    const first = journalTablePage(journals, filters);
    expect(first.rows).toHaveLength(JOURNALS_PER_PAGE);
    expect(first).toMatchObject({ total: 30, from: 1, to: 12, previous: null });
    expect(first.next?.page).toBe(2);

    const last = journalTablePage(journals, { ...filters, page: 3 });
    expect(last).toMatchObject({ from: 25, to: 30, next: null });
    expect(last.previous?.page).toBe(2);
  });

  it("falls back to the last page when the page is past the end, and handles no matches", () => {
    expect(journalTablePage(journals, { ...filters, page: 99 }).from).toBe(25);
    expect(journalTablePage(journals, { ...filters, query: "nothing" })).toMatchObject({
      rows: [],
      total: 0,
      from: 0,
      to: 0,
      previous: null,
      next: null,
    });
  });
});

describe("journalTableHref", () => {
  it("keeps only the filters in use and the table anchor", () => {
    expect(
      journalTableHref("/resources/", { query: "", genre: null, media: null, page: 1 }, "recommend"),
    ).toBe("/resources/#recommend");
    expect(
      journalTableHref(
        "/resources/",
        { query: "iowa review", genre: "Poetry", media: null, page: 2 },
        "recommend",
      ),
    ).toBe("/resources/?journal=iowa+review&genre=Poetry&page=2#recommend");
  });
});

describe("journalFacts", () => {
  it("lists the filled-in facts in order", () => {
    expect(
      journalFacts(
        journal("Iowa", { genres: ["Fiction", "Poetry"], medium: "Print", payment: "$25 a page" }),
      ),
    ).toEqual([
      { label: "Genres", value: "Fiction, Poetry" },
      { label: "Medium", value: "Print" },
      { label: "Payment", value: "$25 a page" },
    ]);
    expect(journalFacts(journal("Empty"))).toEqual([]);
  });
});
