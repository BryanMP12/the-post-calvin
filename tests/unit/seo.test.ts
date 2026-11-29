import { describe, expect, it } from "vitest";
import { pageContextInput } from "../../src/lib/seo";

const url = new URL("https://thepostcalvin.com/missing-the-bus/");
const base = { url, siteTitle: "the post calvin", siteTagline: "Essays.", path: "/missing-the-bus/" };

describe("pageContextInput", () => {
  it("describes an ordinary page as a website, with the tagline as the default description", () => {
    expect(pageContextInput({ ...base, title: "About", description: undefined })).toMatchObject({
      kind: "custom",
      pageType: "website",
      title: "About — the post calvin",
      description: "Essays.",
      canonical: "https://thepostcalvin.com/missing-the-bus/",
    });
  });

  it("describes an essay as an article with absolute image URL, dates and the first writer", () => {
    const input = pageContextInput({
      ...base,
      title: "Missing the Bus",
      description: "Timetables.",
      article: {
        collection: "posts",
        id: "01ULID",
        slug: "missing-the-bus",
        image: "/_emdash/api/media/file/x.jpg",
        publishedAt: new Date("2026-11-28T15:00:00.000Z"),
        updatedAt: new Date("2026-11-29T15:00:00.000Z"),
        authors: ["Ada", "Ben"],
      },
    });
    expect(input).toMatchObject({
      kind: "content",
      pageType: "article",
      description: "Timetables.",
      image: "https://thepostcalvin.com/_emdash/api/media/file/x.jpg",
      content: { collection: "posts", id: "01ULID", slug: "missing-the-bus" },
      articleMeta: {
        publishedTime: "2026-11-28T15:00:00.000Z",
        modifiedTime: "2026-11-29T15:00:00.000Z",
        author: "Ada",
      },
    });
  });

  it("marks a page noindex when asked", () => {
    expect(pageContextInput({ ...base, title: "Not found", description: null, noindex: true })).toMatchObject(
      {
        seo: { robots: "noindex" },
      },
    );
    expect(pageContextInput({ ...base, title: "About", description: null })).not.toHaveProperty("seo");
  });
});
