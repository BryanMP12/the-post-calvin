import { describe, expect, it } from "vitest";
import { toBylineLinks, toPostCard } from "../../src/lib/content/posts";
import { credit } from "./fixtures/emdash";

describe("toBylineLinks", () => {
  it("orders writers by credit order and links to their writer pages", () => {
    expect(toBylineLinks([credit("ben-okafor", "Ben Okafor", 1), credit("ada", "Ada", 0)])).toEqual([
      { name: "Ada", href: "/author/ada/" },
      { name: "Ben Okafor", href: "/author/ben-okafor/" },
    ]);
  });

  it("skips credits without a name and handles none", () => {
    expect(toBylineLinks([credit("x", "  ", 0)])).toEqual([]);
    expect(toBylineLinks(undefined)).toEqual([]);
  });
});

describe("toPostCard", () => {
  const publishedAt = new Date("2026-11-28T15:00:00.000Z");

  it("uses the slug as the URL and the editor's excerpt", () => {
    expect(
      toPostCard({
        id: "missing-the-bus",
        data: {
          title: "Missing the Bus",
          excerpt: "A winter of timetables.",
          content: [],
          publishedAt,
          bylines: [credit("ada", "Ada", 0)],
        },
      }),
    ).toEqual({
      href: "/missing-the-bus/",
      title: "Missing the Bus",
      bylines: [{ name: "Ada", href: "/author/ada/" }],
      publishedAt,
      excerpt: "A winter of timetables.",
      image: null,
    });
  });

  it("falls back to the first paragraph when there is no excerpt", () => {
    const card = toPostCard({
      id: "no-excerpt",
      data: {
        title: "T",
        content: [
          {
            _type: "block",
            _key: "b1",
            style: "normal",
            children: [{ _type: "span", text: "First words." }],
          },
        ],
        publishedAt: null,
      },
    });
    expect(card.excerpt).toBe("First words.");
    expect(card.bylines).toEqual([]);
  });
});
