import { describe, expect, it } from "vitest";
import type { Essay, EssayResult } from "../../src/lib/content/essay";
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
const missing = { kind: "not-found" } as const;
const failed = { kind: "error", error: new Error("db") } as const;

describe("chooseSlugTarget", () => {
  it("shows whichever exists", () => {
    expect(chooseSlugTarget(essayOk, missing)).toEqual({
      target: { kind: "essay", essay, cacheHint },
      collision: false,
    });
    expect(chooseSlugTarget(missing, pageOk)).toEqual({
      target: { kind: "page", page, cacheHint },
      collision: false,
    });
    expect(chooseSlugTarget(missing, missing)).toEqual({ target: { kind: "not-found" }, collision: false });
  });

  it("prefers the essay and reports a collision", () => {
    expect(chooseSlugTarget(essayOk, pageOk)).toEqual({
      target: { kind: "essay", essay, cacheHint },
      collision: true,
    });
  });

  it("surfaces lookup errors instead of guessing", () => {
    expect(chooseSlugTarget(failed, pageOk).target.kind).toBe("error");
    expect(chooseSlugTarget(essayOk, failed).target.kind).toBe("error");
  });
});
