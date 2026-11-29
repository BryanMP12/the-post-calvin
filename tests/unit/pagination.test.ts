import { describe, expect, it } from "vitest";
import { archivePagePath, pageLinks, pageOffset, parsePageParam } from "../../src/lib/pagination";

describe("parsePageParam", () => {
  it("accepts page numbers from 2 and reports page 1 separately", () => {
    expect(parsePageParam("2")).toEqual({ kind: "page", page: 2 });
    expect(parsePageParam("117")).toEqual({ kind: "page", page: 117 });
    expect(parsePageParam("1")).toEqual({ kind: "first" });
  });

  it("rejects anything that isn't a plain positive number", () => {
    for (const raw of [undefined, "", "0", "01", "-2", "2.5", "two", " 2", "1e3", "99999"]) {
      expect(parsePageParam(raw)).toEqual({ kind: "invalid" });
    }
  });
});

describe("archivePagePath", () => {
  it("uses the WordPress URL shapes", () => {
    expect(archivePagePath([], 1)).toBe("/");
    expect(archivePagePath([], 3)).toBe("/page/3/");
    expect(archivePagePath(["author", "ada"], 1)).toBe("/author/ada/");
    expect(archivePagePath(["author", "ada"], 2)).toBe("/author/ada/page/2/");
  });
});

describe("pageLinks", () => {
  it("links newer and older pages when they exist", () => {
    expect(pageLinks([], 1, true)).toEqual({ page: 1, totalPages: null, newer: null, older: "/page/2/" });
    expect(pageLinks([], 2, true)).toEqual({ page: 2, totalPages: null, newer: "/", older: "/page/3/" });
    expect(pageLinks([], 3, false)).toEqual({ page: 3, totalPages: null, newer: "/page/2/", older: null });
  });

  it("carries the total when the archive knows it", () => {
    expect(pageLinks(["category", "x"], 1, true, 4).totalPages).toBe(4);
  });
});

describe("pageOffset", () => {
  it("skips the earlier pages", () => {
    expect(pageOffset(1, 8)).toBe(0);
    expect(pageOffset(3, 8)).toBe(16);
  });
});
