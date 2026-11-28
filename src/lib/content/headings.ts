import { blockText, isRecord } from "./excerpt";

/** A section heading in rich text, for anchors and the "On this page" box. */
export interface ContentHeading {
  readonly id: string;
  readonly text: string;
}

/**
 * An anchor id from heading text: lowercase words joined by hyphens ("Format your submission" →
 * "format-your-submission"). Falls back to "section" when nothing usable is left.
 */
export function headingId(text: string): string {
  const id = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return id === "" ? "section" : id;
}

/** The plain text of a block-like value (whitespace collapsed). */
export function headingText(block: unknown): string {
  return isRecord(block) ? blockText(block).replace(/\s+/g, " ").trim() : "";
}

/** The h2 headings in Portable Text, in order, with the same ids <Prose> gives them. Empty ones are skipped. */
export function contentHeadings(blocks: readonly unknown[]): readonly ContentHeading[] {
  return blocks.flatMap((block) => {
    if (!isRecord(block) || block["_type"] !== "block" || block["style"] !== "h2") return [];
    const text = headingText(block);
    return text === "" ? [] : [{ id: headingId(text), text }];
  });
}
