/** An RSS 2.0 document: escaping and assembly only (no data access). */

export interface FeedItem {
  readonly title: string;
  /** Absolute URL; also the item's guid. */
  readonly link: string;
  readonly publishedAt: Date;
  readonly authors: readonly string[];
  readonly categories: readonly string[];
  readonly description: string | null;
  /** Full HTML content (content:encoded). */
  readonly html: string;
  /** Absolute URL of the featured image, for media:content. */
  readonly image: string | null;
}

export interface FeedChannel {
  readonly title: string;
  /** Absolute URL of the page the feed belongs to. */
  readonly link: string;
  /** Absolute URL of the feed itself (atom:link rel=self). */
  readonly self: string;
  readonly description: string;
  readonly items: readonly FeedItem[];
}

/** Escapes text for XML element content and attribute values. */
export function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** Wraps text in CDATA, splitting any "]]>" so the section can't be closed early. */
export function cdata(text: string): string {
  return `<![CDATA[${text.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;
}

function element(name: string, text: string): string {
  return `<${name}>${escapeXml(text)}</${name}>`;
}

function itemXml(item: FeedItem): string {
  return [
    "<item>",
    element("title", item.title),
    element("link", item.link),
    `<guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
    element("pubDate", item.publishedAt.toUTCString()),
    ...item.authors.map((author) => element("dc:creator", author)),
    ...item.categories.map((category) => element("category", category)),
    ...(item.description === null ? [] : [element("description", item.description)]),
    `<content:encoded>${cdata(item.html)}</content:encoded>`,
    ...(item.image === null ? [] : [`<media:content url="${escapeXml(item.image)}" medium="image" />`]),
    "</item>",
  ].join("");
}

/** The whole feed. lastBuildDate is the newest item's date (stable between requests, unlike "now"). */
export function rssXml(channel: FeedChannel): string {
  const newest = channel.items[0]?.publishedAt;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"',
    ' xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">',
    "<channel>",
    element("title", channel.title),
    element("link", channel.link),
    `<atom:link href="${escapeXml(channel.self)}" rel="self" type="application/rss+xml" />`,
    element("description", channel.description),
    element("language", "en-us"),
    ...(newest === undefined ? [] : [element("lastBuildDate", newest.toUTCString())]),
    ...channel.items.map(itemXml),
    "</channel>",
    "</rss>",
  ].join("\n");
}
