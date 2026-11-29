import { describe, expect, it } from "vitest";
import { EXCERPT_MAX_LENGTH, resolveExcerpt, truncateAtWord } from "../../src/lib/content/excerpt";

const para = (text: string, style = "normal"): unknown => ({
  _type: "block",
  style,
  children: [{ _type: "span", text }],
});

describe("resolveExcerpt", () => {
  it("prefers the editor's excerpt, trimmed", () => {
    expect(resolveExcerpt("  Own words. ", [para("Body")])).toBe("Own words.");
  });

  it("falls back to the first normal paragraph, skipping headings and empty blocks", () => {
    expect(
      resolveExcerpt("", [para("A heading", "h2"), para("   "), para("The first  real\nparagraph.")]),
    ).toBe("The first real paragraph.");
  });

  it("joins a paragraph's spans and ignores non-text children", () => {
    const block = {
      _type: "block",
      children: [{ _type: "span", text: "Half " }, { _type: "image" }, { _type: "span", text: "and half." }],
    };
    expect(resolveExcerpt(undefined, [block])).toBe("Half and half.");
  });

  it("is null when there is nothing to show", () => {
    expect(resolveExcerpt(undefined, undefined)).toBeNull();
    expect(resolveExcerpt(undefined, [{ _type: "image" }, "junk", null])).toBeNull();
  });

  it("trims a long first paragraph", () => {
    const long = "word ".repeat(100);
    const excerpt = resolveExcerpt(undefined, [para(long)]);
    expect(excerpt?.endsWith("…")).toBe(true);
    expect(excerpt?.length).toBeLessThanOrEqual(EXCERPT_MAX_LENGTH + 1);
  });
});

describe("truncateAtWord", () => {
  it("keeps short text and cuts long text at a word boundary without trailing punctuation", () => {
    expect(truncateAtWord("short", 10)).toBe("short");
    expect(truncateAtWord("one two, three four", 9)).toBe("one two…");
  });
});
