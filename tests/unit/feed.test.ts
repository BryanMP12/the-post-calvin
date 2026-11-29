import { describe, expect, it } from "vitest";
import { feedPath, toFeedItem } from "../../src/lib/content/feed";
import { imageBlockUrl, portableTextToHtml } from "../../src/lib/feed/html";
import { cdata, escapeXml, rssXml, type FeedItem } from "../../src/lib/feed/rss";
import { credit } from "./fixtures/emdash";

const origin = "https://thepostcalvin.com";
const para = (text: string, key = text) => ({
  _type: "block",
  _key: key,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `${key}-s`, text, marks: [] }],
});

describe("escapeXml and cdata", () => {
  it("escapes markup characters", () => {
    expect(escapeXml(`Tom & "Jerry" <3 'it'`)).toBe("Tom &amp; &quot;Jerry&quot; &lt;3 &apos;it&apos;");
  });

  it("keeps a CDATA section from being closed early", () => {
    expect(cdata("a]]>b")).toBe("<![CDATA[a]]]]><![CDATA[>b]]>");
  });
});

describe("portableTextToHtml", () => {
  it("renders paragraphs, headings and marks with the standard renderer", () => {
    const html = portableTextToHtml([{ ...para("A heading"), style: "h2" }, para("Text & more")], origin);
    expect(html).toBe("<h2>A heading</h2><p>Text &amp; more</p>");
  });

  it("renders our custom blocks simply and drops unknown ones", () => {
    const html = portableTextToHtml(
      [
        { _type: "pullquote", _key: "q", text: "A line <to carry>" },
        { _type: "break", _key: "b", style: "line" },
        { _type: "mystery", _key: "m" },
        { _type: "image", _key: "i", asset: { _ref: "01MEDIA" }, alt: "A bus", caption: "Winter" },
      ],
      origin,
    );
    expect(html).toBe(
      "<blockquote><p>A line &lt;to carry&gt;</p></blockquote><hr />" +
        '<figure><img src="https://thepostcalvin.com/_emdash/api/media/file/01MEDIA" alt="A bus" /><figcaption>Winter</figcaption></figure>',
    );
  });

  it("drops links with unsafe URLs", () => {
    const html = portableTextToHtml(
      [
        {
          _type: "block",
          _key: "l",
          style: "normal",
          markDefs: [{ _type: "link", _key: "x", href: "javascript:alert(1)" }],
          children: [{ _type: "span", _key: "s", text: "click", marks: ["x"] }],
        },
      ],
      origin,
    );
    expect(html).not.toContain("javascript:");
    expect(html).toContain("click");
  });
});

describe("imageBlockUrl", () => {
  it("prefers the asset URL, made absolute", () => {
    expect(imageBlockUrl({ asset: { url: "/_emdash/api/media/file/a.jpg", _ref: "x" } }, origin)).toBe(
      "https://thepostcalvin.com/_emdash/api/media/file/a.jpg",
    );
    expect(imageBlockUrl({ asset: {} }, origin)).toBeNull();
  });
});

describe("feedPath", () => {
  it("keeps the WordPress feed URLs", () => {
    expect(feedPath({ kind: "site" })).toBe("/feed/");
    expect(feedPath({ kind: "category", slug: "michigan" })).toBe("/category/michigan/feed/");
    expect(feedPath({ kind: "writer", slug: "ada" })).toBe("/author/ada/feed/");
  });
});

describe("toFeedItem", () => {
  const publishedAt = new Date("2026-11-28T15:00:00.000Z");

  it("maps an essay with full content, writers, category and tags, and the featured image first", () => {
    const item = toFeedItem(
      {
        id: "missing-the-bus",
        data: {
          title: "Missing the Bus",
          excerpt: "Timetables.",
          content: [para("Body.")],
          publishedAt,
          featured_image: { id: "m1", src: "/_emdash/api/media/file/bus.jpg", alt: "A bus" },
          bylines: [credit("ada", "Ada", 0), credit("ben", "Ben", 1)],
          terms: {
            category: [
              {
                id: "c",
                name: "category",
                slug: "gr",
                label: "Grand Rapids",
                children: [],
                locale: "en",
                translationGroup: null,
              },
            ],
            tag: [
              {
                id: "t",
                name: "tag",
                slug: "work",
                label: "work",
                children: [],
                locale: "en",
                translationGroup: null,
              },
            ],
          },
        },
      },
      origin,
    );
    expect(item).toEqual({
      title: "Missing the Bus",
      link: "https://thepostcalvin.com/missing-the-bus/",
      publishedAt,
      authors: ["Ada", "Ben"],
      categories: ["Grand Rapids", "work"],
      description: "Timetables.",
      html: '<figure><img src="https://thepostcalvin.com/_emdash/api/media/file/bus.jpg" alt="A bus" /></figure><p>Body.</p>',
      image: "https://thepostcalvin.com/_emdash/api/media/file/bus.jpg",
    });
  });

  it("skips an unpublished essay", () => {
    expect(
      toFeedItem({ id: "draft", data: { title: "Draft", content: [], publishedAt: null } }, origin),
    ).toBeNull();
  });
});

describe("rssXml", () => {
  const item: FeedItem = {
    title: "Tea & Toast",
    link: "https://thepostcalvin.com/tea/",
    publishedAt: new Date("2026-11-28T15:00:00.000Z"),
    authors: ["Ada", "Ben"],
    categories: ["Grand Rapids"],
    description: "Short.",
    html: "<p>Full ]]> text</p>",
    image: null,
  };

  it("builds an RSS 2.0 channel with full content and one dc:creator per writer", () => {
    const xml = rssXml({
      title: "the post calvin",
      link: "https://thepostcalvin.com/",
      self: "https://thepostcalvin.com/feed/",
      description: "Essays.",
      items: [item],
    });
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain(
      '<atom:link href="https://thepostcalvin.com/feed/" rel="self" type="application/rss+xml" />',
    );
    expect(xml).toContain("<lastBuildDate>Sat, 28 Nov 2026 15:00:00 GMT</lastBuildDate>");
    expect(xml).toContain("<title>Tea &amp; Toast</title>");
    expect(xml).toContain("<dc:creator>Ada</dc:creator><dc:creator>Ben</dc:creator>");
    expect(xml).toContain("<content:encoded><![CDATA[<p>Full ]]]]><![CDATA[> text</p>]]></content:encoded>");
    expect(xml).not.toContain("media:content url");
  });
});
