import { describe, expect, it } from "vitest";
import { contentHeadings, headingId } from "../../src/lib/content/headings";

const block = (text: string, style: string): unknown => ({
  _type: "block",
  style,
  children: [{ _type: "span", text }],
});

describe("headingId", () => {
  it("makes readable anchors", () => {
    expect(headingId("Format your submission")).toBe("format-your-submission");
    expect(headingId("  Q&A: Responses — and Expectations! ")).toBe("q-a-responses-and-expectations");
    expect(headingId("Café über")).toBe("cafe-uber");
    expect(headingId("!!!")).toBe("section");
  });
});

describe("contentHeadings", () => {
  it("lists h2 headings in order, skipping other styles and empty ones", () => {
    expect(
      contentHeadings([
        block("Intro", "normal"),
        block("Find a venue", "h2"),
        block("Sub", "h3"),
        block(" ", "h2"),
      ]),
    ).toEqual([{ id: "find-a-venue", text: "Find a venue" }]);
  });
});
