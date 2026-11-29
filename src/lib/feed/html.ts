import { escapeHTML, toHTML, uriLooksSafe, type PortableTextHtmlComponents } from "@portabletext/to-html";
import type { PortableTextBlock } from "emdash";
import { absoluteUrl } from "../url";

/** EmDash's URL prefix for files in the media library. */
const MEDIA_FILE_PREFIX = "/_emdash/api/media/file/";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stringField(value: unknown, key: string): string | null {
  if (!isRecord(value)) return null;
  const field = value[key];
  return typeof field === "string" && field.trim() !== "" ? field.trim() : null;
}

/** The URL of an EmDash image block: its asset URL, or the media library file by id; absolute. */
export function imageBlockUrl(value: unknown, origin: string): string | null {
  const asset = isRecord(value) ? value["asset"] : undefined;
  const url = stringField(asset, "url");
  const ref = stringField(asset, "_ref");
  const path = url ?? (ref === null ? null : `${MEDIA_FILE_PREFIX}${encodeURIComponent(ref)}`);
  if (path === null) return null;
  const absolute = absoluteUrl(path, origin);
  return uriLooksSafe(absolute) ? absolute : null;
}

/** A figure with an image and optional caption, for feed HTML. */
export function figureHtml(src: string, alt: string, caption: string | null): string {
  const captionHtml = caption === null ? "" : `<figcaption>${escapeHTML(caption)}</figcaption>`;
  return `<figure><img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}" />${captionHtml}</figure>`;
}

function components(origin: string): Partial<PortableTextHtmlComponents> {
  return {
    types: {
      image: ({ value }: { value: unknown }) => {
        const src = imageBlockUrl(value, origin);
        return src === null
          ? ""
          : figureHtml(src, stringField(value, "alt") ?? "", stringField(value, "caption"));
      },
      pullquote: ({ value }: { value: unknown }) => {
        const text = stringField(value, "text");
        return text === null ? "" : `<blockquote><p>${escapeHTML(text)}</p></blockquote>`;
      },
      break: () => "<hr />",
    },
    // The default writes a hidden developer message into the HTML; feed readers would show it.
    unknownType: () => "",
  };
}

/**
 * An essay body as HTML for the feed's full content (decision D5). Standard blocks, lists and marks use the
 * Portable Text defaults (unsafe link URLs are dropped); our custom blocks render simply: images as figures,
 * pull quotes as quotes, section breaks as rules. Unknown blocks are left out rather than guessed at.
 */
export function portableTextToHtml(blocks: readonly PortableTextBlock[], origin: string): string {
  return toHTML([...blocks], { components: components(origin), onMissingComponent: false });
}
