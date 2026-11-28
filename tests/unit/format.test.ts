import { describe, expect, it } from "vitest";
import { formatDate, joinNames, nameSeparator } from "../../src/lib/format";

describe("formatDate", () => {
  it("formats like the design, in the site's time zone", () => {
    // 03:00 UTC on Nov 29 is still Nov 28 in Michigan.
    const date = new Date("2026-11-29T03:00:00.000Z");
    expect(formatDate(date, "America/Detroit")).toBe("Nov 28, 2026");
    expect(formatDate(date, "UTC")).toBe("Nov 29, 2026");
  });

  it("uses the default time zone when the setting is missing or invalid", () => {
    const date = new Date("2026-11-29T03:00:00.000Z");
    expect(formatDate(date)).toBe("Nov 28, 2026");
    expect(formatDate(date, "Not/AZone")).toBe("Nov 28, 2026");
  });
});

describe("joinNames", () => {
  it("joins one, two and three names", () => {
    expect(joinNames([])).toBe("");
    expect(joinNames(["Ada"])).toBe("Ada");
    expect(joinNames(["Ada", "Ben"])).toBe("Ada and Ben");
    expect(joinNames(["Ada", "Ben", "Cora"])).toBe("Ada, Ben and Cora");
  });
});

describe("nameSeparator", () => {
  it("matches joinNames when each name is rendered separately", () => {
    for (const names of [["Ada"], ["Ada", "Ben"], ["Ada", "Ben", "Cora"], ["A", "B", "C", "D"]]) {
      const rebuilt = names.map((name, i) => nameSeparator(i, names.length) + name).join("");
      expect(rebuilt).toBe(joinNames(names));
    }
  });
});
