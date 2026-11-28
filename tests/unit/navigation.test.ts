import { describe, expect, it } from "vitest";
import { toNavLinks } from "../../src/lib/content/navigation";

describe("toNavLinks", () => {
  it("keeps the editors' order and maps label and URL", () => {
    expect(
      toNavLinks([
        { label: "Books", url: "/books/" },
        { label: "Resources", url: "/resources/" },
      ]),
    ).toEqual([
      { label: "Books", href: "/books/" },
      { label: "Resources", href: "/resources/" },
    ]);
  });

  it("gives no links for a missing menu", () => {
    expect(toNavLinks(undefined)).toEqual([]);
  });

  it("skips items with an empty label or URL and trims whitespace", () => {
    expect(
      toNavLinks([
        { label: "  ", url: "/a/" },
        { label: "B", url: "" },
        { label: " Books ", url: " /books/ " },
      ]),
    ).toEqual([{ label: "Books", href: "/books/" }]);
  });
});
