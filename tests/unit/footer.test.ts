import { describe, expect, it } from "vitest";
import { footerText } from "../../src/lib/content/footer";

const block = (text: string) => ({
  _type: "block",
  _key: text,
  style: "normal",
  children: [{ _type: "span", text }],
});

describe("footerText", () => {
  it("joins the content widgets' text in order and ignores other widgets", () => {
    expect(
      footerText([
        { type: "content", content: [block("One")] },
        { type: "menu" },
        { type: "content", content: [block("Two")] },
        { type: "content" },
      ]),
    ).toEqual([block("One"), block("Two")]);
  });

  it("is empty when the area is missing", () => {
    expect(footerText(undefined)).toEqual([]);
  });
});
