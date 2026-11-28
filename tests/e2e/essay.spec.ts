import { expect, test } from "@playwright/test";
import { z } from "astro/zod";
import { strings } from "../../src/strings.ts";

// Essay pages, against the seed's fixture essays. JavaScript is off.
const blogPosting = z.object({
  "@type": z.literal("BlogPosting"),
  headline: z.string(),
  author: z.object({ name: z.string() }).optional(),
});

/** Finds the BlogPosting object in the page's JSON-LD (EmDash may emit it alone or in an @graph). */
function findBlogPosting(value: unknown): z.infer<typeof blogPosting> | null {
  const direct = blogPosting.safeParse(value);
  if (direct.success) return direct.data;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findBlogPosting(item);
      if (found !== null) return found;
    }
  } else if (typeof value === "object" && value !== null && "@graph" in value) {
    return findBlogPosting(value["@graph"]);
  }
  return null;
}

test("a long essay renders its body, writer and SEO tags without JavaScript", async ({ page, baseURL }) => {
  const response = await page.goto("/missing-the-bus/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle("Missing the Bus — the post calvin");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Missing the Bus");
  const canonical = new URL("/missing-the-bus/", baseURL).href;
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "A winter of timetables, and what they teach about a new city.",
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);

  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  const posting = jsonLd
    .map((text): unknown => JSON.parse(text))
    .map(findBlogPosting)
    .find((p) => p !== null);
  expect(posting?.headline).toBe("Missing the Bus");
  expect(posting?.author?.name).toBe("Ada Vander Berg");

  const article = page.locator("article");
  await expect(article.locator("header")).toContainText("by Ada Vander Berg");
  await expect(article.locator("header time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}T/);

  const body = article.locator(".prose-essay");
  await expect(body.getByRole("heading", { level: 2, name: "What the timetables taught me" })).toBeVisible();
  // A quotation and a pull quote are different blocks and look different.
  await expect(body.locator("blockquote").first()).toHaveText(
    "You learn a city by the things it is late for.",
  );
  await expect(body.locator("figure.pullquote blockquote")).toHaveText(
    "“Every missed bus was a lesson in where I was.”",
  );
  await expect(body.locator("hr.section-break")).toHaveCount(1);
  await expect(body.getByRole("link", { name: "the about page" })).toHaveAttribute("href", "/about/");
  expect(await body.locator("p").count()).toBeGreaterThanOrEqual(15);

  const writer = page.getByRole("complementary", { name: strings.essay.aboutWriter });
  await expect(writer).toContainText("Ada teaches high school English in Grand Rapids");
  await expect(writer.getByRole("link", { name: strings.essay.allEssaysByWriter })).toHaveAttribute(
    "href",
    "/author/ada-vander-berg/",
  );
});

test("an essay with two writers credits both, in order", async ({ page }) => {
  await page.goto("/two-voices-one-kitchen/");
  await expect(page.locator("article header")).toContainText("by Ada Vander Berg and Ben Okafor");
  const writers = page.getByRole("complementary", { name: strings.essay.aboutWriters });
  await expect(writers.getByRole("link", { name: "Ada Vander Berg", exact: true })).toBeVisible();
  await expect(writers.getByRole("link", { name: "Ben Okafor", exact: true })).toBeVisible();
});

test("a writer without a bio still gets a writer box", async ({ page }) => {
  await page.goto("/sample-essay-3/");
  const writer = page.getByRole("complementary", { name: strings.essay.aboutWriter });
  await expect(writer.getByRole("link", { name: "Cora Lindstrom", exact: true })).toBeVisible();
});

test("an unknown slug is a 404", async ({ request }) => {
  expect((await request.get("/no-such-essay/")).status()).toBe(404);
});
