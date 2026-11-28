import { describe, expect, it } from "vitest";
import { documentTitle, resolveSiteIdentity } from "../../src/lib/content/site-identity";
import { strings } from "../../src/strings";

describe("resolveSiteIdentity", () => {
  it("uses the editors' title and tagline", () => {
    expect(resolveSiteIdentity({ title: "the post calvin", tagline: "Essays by Calvin alumni" })).toEqual({
      title: "the post calvin",
      tagline: "Essays by Calvin alumni",
    });
  });

  it("falls back when the title is missing or blank, and drops a blank tagline", () => {
    expect(resolveSiteIdentity({})).toEqual({ title: strings.site.titleFallback, tagline: null });
    expect(resolveSiteIdentity({ title: "  ", tagline: "" })).toEqual({
      title: strings.site.titleFallback,
      tagline: null,
    });
  });

  it("trims whitespace", () => {
    expect(resolveSiteIdentity({ title: " Site ", tagline: " Tag " })).toEqual({
      title: "Site",
      tagline: "Tag",
    });
  });
});

describe("documentTitle", () => {
  it("is the site title on the home page", () => {
    expect(documentTitle(undefined, "Site")).toBe("Site");
    expect(documentTitle("Site", "Site")).toBe("Site");
  });

  it("puts the page first", () => {
    expect(documentTitle("About", "Site")).toBe("About — Site");
  });
});
