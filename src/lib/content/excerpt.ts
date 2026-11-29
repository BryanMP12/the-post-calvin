/** Longest fallback excerpt, in characters, before it's cut at a word boundary. */
export const EXCERPT_MAX_LENGTH = 200;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** The plain text of a Portable Text block's spans; non-text children are skipped. */
export function blockText(block: Record<string, unknown>): string {
  const children = block["children"];
  if (!Array.isArray(children)) return "";
  return children
    .map((child: unknown) => (isRecord(child) && typeof child["text"] === "string" ? child["text"] : ""))
    .join("");
}

/** Cuts text at the last word boundary within `max` characters and adds an ellipsis. */
export function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/**
 * The excerpt shown in lists: the editor's excerpt if set, otherwise the essay's first paragraph
 * (normal-style block), trimmed to {@link EXCERPT_MAX_LENGTH}. Null when neither has text.
 */
export function resolveExcerpt(excerpt: string | undefined, content: unknown): string | null {
  const own = excerpt?.trim();
  if (own !== undefined && own !== "") return own;
  if (!Array.isArray(content)) return null;
  for (const block of content) {
    if (!isRecord(block) || block["_type"] !== "block") continue;
    const style = block["style"];
    if (style !== undefined && style !== "normal") continue;
    const text = blockText(block).replace(/\s+/g, " ").trim();
    if (text !== "") return truncateAtWord(text, EXCERPT_MAX_LENGTH);
  }
  return null;
}
