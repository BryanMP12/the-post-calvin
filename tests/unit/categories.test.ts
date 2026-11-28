import { describe, expect, it } from "vitest";
import { categoryPath, totalPages } from "../../src/lib/content/categories";

describe("totalPages", () => {
  it("rounds up and is at least 1", () => {
    expect(totalPages(0, 8)).toBe(1);
    expect(totalPages(8, 8)).toBe(1);
    expect(totalPages(9, 8)).toBe(2);
    expect(totalPages(2897, 10)).toBe(290);
  });
});

describe("categoryPath", () => {
  it("keeps the WordPress category URL", () => {
    expect(categoryPath("grand-rapids")).toBe("/category/grand-rapids/");
  });
});
