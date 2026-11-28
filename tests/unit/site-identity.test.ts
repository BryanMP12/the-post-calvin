import { describe, expect, it } from "vitest";
import {
  DEFAULT_POSTS_PER_PAGE,
  documentTitle,
  resolveSiteIdentity,
} from "../../src/lib/content/site-identity";
import { strings } from "../../src/strings";

describe("resolveSiteIdentity", () => {
  it("uses the editors' title and tagline", () => {
    expect(
      resolveSiteIdentity({ title: "the post calvin", tagline: "Essays by Calvin alumni" }),
    ).toMatchObject({
      title: "the post calvin",
      tagline: "Essays by Calvin alumni",
    });
  });

  it("falls back when the title is missing or blank, and drops a blank tagline", () => {
    expect(resolveSiteIdentity({})).toMatchObject({ title: strings.site.titleFallback, tagline: null });
    expect(resolveSiteIdentity({ title: "  ", tagline: "" })).toMatchObject({
      title: strings.site.titleFallback,
      tagline: null,
    });
  });

  it("trims whitespace", () => {
    expect(resolveSiteIdentity({ title: " Site ", tagline: " Tag " })).toMatchObject({
      title: "Site",
      tagline: "Tag",
    });
  });
});

describe("resolveSiteIdentity list settings", () => {
  it("uses the editors' posts per page and time zone", () => {
    expect(resolveSiteIdentity({ postsPerPage: 8, timezone: "America/Chicago" })).toMatchObject({
      postsPerPage: 8,
      timeZone: "America/Chicago",
    });
  });

  it("falls back for a missing, fractional, zero or huge posts per page", () => {
    for (const postsPerPage of [undefined, 2.5, 0, -3, 500]) {
      expect(resolveSiteIdentity(postsPerPage === undefined ? {} : { postsPerPage }).postsPerPage).toBe(
        DEFAULT_POSTS_PER_PAGE,
      );
    }
  });

  it("leaves a blank time zone undefined", () => {
    expect(resolveSiteIdentity({ timezone: " " }).timeZone).toBeUndefined();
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
