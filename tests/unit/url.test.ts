import { describe, expect, it } from "vitest";
import { absoluteUrl, sitePath } from "../../src/lib/url";

describe("sitePath", () => {
  it("is / with no segments", () => {
    expect(sitePath()).toBe("/");
    expect(sitePath("")).toBe("/");
  });

  it("joins segments with a trailing slash, like WordPress URLs", () => {
    expect(sitePath("a-post-slug")).toBe("/a-post-slug/");
    expect(sitePath("author", "jane-doe")).toBe("/author/jane-doe/");
    expect(sitePath("category", "faith", "page", "2")).toBe("/category/faith/page/2/");
  });

  it("ignores stray slashes", () => {
    expect(sitePath("/author/", "/jane/")).toBe("/author/jane/");
  });

  it("encodes characters that aren't safe in a path", () => {
    expect(sitePath("tag", "c'est la vie")).toBe("/tag/c'est%20la%20vie/");
    expect(sitePath("x?y#z")).toBe("/x%3Fy%23z/");
  });
});

describe("absoluteUrl", () => {
  it("resolves a path against an origin", () => {
    expect(absoluteUrl("/feed/", "https://thepostcalvin.com")).toBe("https://thepostcalvin.com/feed/");
    expect(absoluteUrl("/", new URL("http://localhost:4321/some/page/"))).toBe("http://localhost:4321/");
  });
});
