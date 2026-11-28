import { describe, expect, it } from "vitest";
import type { Essay, EssayResult } from "../../src/lib/content/essay";
import type { JournalResult } from "../../src/lib/content/journals";
import { toJournal } from "../../src/lib/content/journals";
import type { SitePage, SitePageResult } from "../../src/lib/content/pages";
import { chooseSlugTarget } from "../../src/lib/content/routing";

const cacheHint = {};
const essay: Essay = {
  id: "e1",
  slug: "x",
  path: "/x/",
  title: "Essay",
  writers: [],
  publishedAt: null,
  updatedAt: new Date(0),
  image: null,
  description: null,
  content: [],
};
const page: SitePage = {
  id: "p1",
  slug: "x",
  path: "/x/",
  title: "Page",
  intro: null,
  content: [],
  updatedAt: new Date(0),
};
const essayOk: EssayResult = { kind: "ok", essay, cacheHint };
const pageOk: SitePageResult = { kind: "ok", page, cacheHint };
const journal = toJournal({ id: "x", data: { title: "Journal" } });
const journalOk: JournalResult = { kind: "ok", journal, cacheHint };
const missing = { kind: "not-found" } as const;
const failed = { kind: "error", error: new Error("db") } as const;

describe("chooseSlugTarget", () => {
  it("shows whichever exists", () => {
    expect(chooseSlugTarget(essayOk, missing, missing)).toEqual({
      target: { kind: "essay", essay, cacheHint },
      collision: false,
    });
    expect(chooseSlugTarget(missing, pageOk, missing)).toEqual({
      target: { kind: "page", page, cacheHint },
      collision: false,
    });
    expect(chooseSlugTarget(missing, missing, missing)).toEqual({
      target: { kind: "not-found" },
      collision: false,
    });
  });

  it("shows a journal when only it exists", () => {
    expect(chooseSlugTarget(missing, missing, journalOk)).toEqual({
      target: { kind: "journal", journal, cacheHint },
      collision: false,
    });
  });

  it("prefers a page over a journal and reports the collision", () => {
    expect(chooseSlugTarget(missing, pageOk, journalOk)).toEqual({
      target: { kind: "page", page, cacheHint },
      collision: true,
    });
  });

  it("prefers the essay and reports a collision", () => {
    expect(chooseSlugTarget(essayOk, pageOk, missing)).toEqual({
      target: { kind: "essay", essay, cacheHint },
      collision: true,
    });
  });

  it("surfaces lookup errors instead of guessing", () => {
    expect(chooseSlugTarget(failed, pageOk, missing).target.kind).toBe("error");
    expect(chooseSlugTarget(essayOk, failed, missing).target.kind).toBe("error");
  });
});
