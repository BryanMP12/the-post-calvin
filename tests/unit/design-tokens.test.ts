// WCAG 2.2 AA contrast for the color pairs the design actually uses (AGENTS.md "Styling").
// Colors are read from the @theme block in src/styles/global.css, so changing a token re-checks every pair
// it appears in. Add a pair here when a new text/background combination is introduced.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../src/styles/global.css", import.meta.url), "utf8");

/** `--color-<name>: #rrggbb` declarations from global.css. */
function readColorTokens(source: string): ReadonlyMap<string, string> {
  const tokens = new Map<string, string>();
  for (const match of source.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    const [, name, hex] = match;
    if (name !== undefined && hex !== undefined) tokens.set(name, hex.toLowerCase());
  }
  return tokens;
}

/** Relative luminance (WCAG 2.x) of a #rrggbb color. */
function luminance(hex: string): number {
  const channel = (offset: number): number => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

const TEXT = 4.5; // body-size text
const NON_TEXT = 3; // input borders, focus rings

/** [foreground, background, minimum ratio, where it's used] */
const pairs: readonly (readonly [string, string, number, string])[] = [
  ["ink", "white", TEXT, "headings and body text"],
  ["ink-soft", "white", TEXT, "excerpts"],
  ["muted", "white", TEXT, "dates, meta, captions"],
  ["brand-red", "white", TEXT, "links"],
  ["brand-maroon", "white", TEXT, "wordmark, kickers, pull quotes"],
  ["white", "brand-red", TEXT, "button text"],
  ["white", "brand-maroon", TEXT, "footer text"],
  ["brand-gold", "brand-maroon", TEXT, "footer headings"],
  ["on-gold", "brand-gold", TEXT, "Subscribe button"],
  ["ink", "tint", TEXT, "text in tinted panels"],
  ["muted", "tint", TEXT, "meta in tinted panels"],
  ["brand-red", "tint", TEXT, "links in tinted panels"],
  ["muted", "placeholder", TEXT, "image placeholder labels"],
  ["ink", "highlight", TEXT, "search-match highlight"],
  ["border", "white", NON_TEXT, "input borders"],
  ["brand-red", "white", NON_TEXT, "focus ring"],
  ["brand-gold", "brand-maroon", NON_TEXT, "footer focus ring"],
];

describe("design token contrast", () => {
  const tokens = readColorTokens(css);

  it("reads the color tokens from global.css", () => {
    expect(tokens.size).toBeGreaterThanOrEqual(13);
  });

  it.each(pairs)("%s on %s ≥ %s:1 (%s)", (fg, bg, min) => {
    const fgHex = tokens.get(fg);
    const bgHex = tokens.get(bg);
    expect(fgHex, `--color-${fg} is defined`).toBeDefined();
    expect(bgHex, `--color-${bg} is defined`).toBeDefined();
    expect(contrastRatio(fgHex ?? "#000000", bgHex ?? "#000000")).toBeGreaterThanOrEqual(min);
  });
});

describe("contrastRatio", () => {
  it("is 21 for black on white and 1 for a color on itself", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#c10230", "#c10230")).toBeCloseTo(1, 5);
  });
});
