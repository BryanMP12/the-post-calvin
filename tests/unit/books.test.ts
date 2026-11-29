import { describe, expect, it } from "vitest";
import { toBook } from "../../src/lib/content/books";
import { isWebUrl } from "../../src/lib/url";

describe("toBook", () => {
  it("maps a full book and anchors it on /books/", () => {
    expect(
      toBook({
        id: "essays-2016-2019",
        data: {
          title: "the post calvin: Essays 2016–2019",
          short_title: "Essays 2016–2019",
          cover: { id: "m1", alt: "A green cover" },
          years: "2016–2019",
          description: "Forty-four graduates.",
          credits: "Edited by …",
          size_note: "44 writers",
          editions: [{ format: "Hardcover", price: "$24.99" }, { format: "Paperback" }],
          retailers: [{ name: "Schuler Books", url: "https://example.com/schuler" }],
          contributors: "A\nB",
        },
      }),
    ).toEqual({
      slug: "essays-2016-2019",
      href: "/books/#essays-2016-2019",
      title: "the post calvin: Essays 2016–2019",
      shortTitle: "Essays 2016–2019",
      cover: { id: "m1", alt: "A green cover" },
      coverAlt: "A green cover",
      years: "2016–2019",
      description: "Forty-four graduates.",
      credits: "Edited by …",
      sizeNote: "44 writers",
      editions: [
        { format: "Hardcover", price: "$24.99" },
        { format: "Paperback", price: null },
      ],
      retailers: [{ name: "Schuler Books", url: "https://example.com/schuler" }],
      contributors: "A\nB",
    });
  });

  it("falls back for a missing short title and cover alt, and drops unsafe or empty rows", () => {
    const book = toBook({
      id: "b",
      data: {
        title: "Full Title",
        editions: [{ format: " " }],
        retailers: [
          { name: "Bad", url: "javascript:alert(1)" },
          { name: " ", url: "https://example.com" },
        ],
      },
    });
    expect(book.shortTitle).toBe("Full Title");
    expect(book.coverAlt).toBe("Cover of Full Title");
    expect(book.editions).toEqual([]);
    expect(book.retailers).toEqual([]);
    expect(book.cover).toBeNull();
  });
});

describe("isWebUrl", () => {
  it("accepts only http and https", () => {
    expect(isWebUrl("https://example.com")).toBe(true);
    expect(isWebUrl("http://example.com/x")).toBe(true);
    expect(isWebUrl("javascript:alert(1)")).toBe(false);
    expect(isWebUrl("mailto:a@example.com")).toBe(false);
    expect(isWebUrl("/books/")).toBe(false);
  });
});
