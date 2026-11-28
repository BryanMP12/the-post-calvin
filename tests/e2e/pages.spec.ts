import { expect, test } from "@playwright/test";

// Standalone pages at /{slug}/, against the seed's fixture pages. JavaScript is off.

test("a page shows its title, intro and body, with SEO tags", async ({ page, baseURL }) => {
  const response = await page.goto("/about/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle("About — the post calvin");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/about/", baseURL).href,
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Who we are and what we publish.",
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("About");
  await expect(page.locator("main header")).toContainText("Who we are and what we publish.");
  await expect(page.locator("main .prose-essay")).toContainText(
    "the post calvin publishes personal essays by Calvin University alumni writers.",
  );
});

test("pages and essays share /{slug}/", async ({ request }) => {
  for (const path of ["/about/", "/donate/", "/missing-the-bus/"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
