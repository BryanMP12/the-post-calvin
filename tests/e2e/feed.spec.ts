import { expect, test } from "@playwright/test";

// RSS feeds at the WordPress URLs, against the seed's fixture essays (11; feeds carry the latest 10).

function items(xml: string): readonly string[] {
  return xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
}

test("/feed/ is RSS with the latest 10 essays in full", async ({ request, baseURL }) => {
  const response = await request.get("/feed/");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/rss+xml; charset=utf-8");
  const xml = await response.text();

  expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  expect(xml).toContain("<title>the post calvin</title>");
  expect(xml).toContain(`<atom:link href="${new URL("/feed/", baseURL).href}" rel="self"`);
  expect(items(xml)).toHaveLength(10);

  // The long essay may be the oldest (fixture dates tie), so check the shared one, which has two writers.
  const shared = items(xml).find((item) => item.includes("<title>Two Voices, One Kitchen</title>"));
  expect(shared).toBeDefined();
  expect(shared).toContain(`<link>${new URL("/two-voices-one-kitchen/", baseURL).href}</link>`);
  expect(shared).toContain("<dc:creator>Ada Vander Berg</dc:creator><dc:creator>Ben Okafor</dc:creator>");
  expect(shared).toContain("<category>Placeless</category>");
  expect(shared).toContain("<content:encoded><![CDATA[<p>This fixture has two writers");
});

test("category and writer feeds keep their WordPress URLs and only list their essays", async ({
  request,
}) => {
  const category = await (await request.get("/category/honduras/feed/")).text();
  expect(category).toContain("<title>Honduras — the post calvin</title>");
  expect(items(category)).toHaveLength(1);
  expect(category).toContain("<title>An Essay Without an Excerpt</title>");

  const writer = await (await request.get("/author/ada-vander-berg/feed/")).text();
  expect(writer).toContain("<title>Ada Vander Berg — the post calvin</title>");
  expect(items(writer)).toHaveLength(2);
  // Full content includes the custom blocks, rendered simply.
  expect(writer).toContain("<blockquote><p>Every missed bus was a lesson in where I was.</p></blockquote>");
  expect(writer).toContain("<hr />");
});

test("feeds for unknown categories and writers are 404", async ({ request }) => {
  for (const path of ["/category/nowhere/feed/", "/author/nobody/feed/"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("pages advertise the site feed, and category pages their own", async ({ page }) => {
  await page.goto("/category/grand-rapids/");
  const feeds = page.locator('link[rel="alternate"][type="application/rss+xml"]');
  await expect(feeds).toHaveCount(2);
  await expect(feeds.nth(0)).toHaveAttribute("href", "/feed/");
  await expect(feeds.nth(1)).toHaveAttribute("href", "/category/grand-rapids/feed/");
});
