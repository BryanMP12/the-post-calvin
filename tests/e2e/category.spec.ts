import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// Category pages, against the seed's fixture categories. JavaScript is off.

test("a category page shows its description, count and essays", async ({ page, baseURL }) => {
  const response = await page.goto("/category/grand-rapids/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle("Grand Rapids — the post calvin");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/category/grand-rapids/", baseURL).href,
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "Essays written from Grand Rapids, Michigan.",
  );

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Grand Rapids");
  await expect(page.locator("main")).toContainText(strings.category.kicker);
  await expect(page.locator("main")).toContainText("Essays written from Grand Rapids, Michigan.");
  await expect(page.getByRole("heading", { level: 2, name: strings.category.essayCount(5) })).toBeVisible();
  await expect(page.locator("main ol > li")).toHaveCount(5);
  await expect(page.getByRole("link", { name: "Missing the Bus", exact: true })).toBeVisible();

  const nav = page.getByRole("navigation", { name: strings.pagination.label });
  await expect(nav).toContainText(strings.pagination.pageOf(1, 1));
  await expect(nav.getByRole("link")).toHaveCount(0);
});

test("a category with one essay says so", async ({ page }) => {
  await page.goto("/category/honduras/");
  await expect(page.getByRole("heading", { level: 2, name: strings.category.essayCount(1) })).toBeVisible();
  await expect(page.locator("main ol > li")).toHaveCount(1);
});

test("category URLs: page 1 redirects, past the end and unknown categories are 404", async ({ request }) => {
  const first = await request.get("/category/grand-rapids/page/1/", { maxRedirects: 0 });
  expect(first.status()).toBe(301);
  expect(first.headers()["location"]).toBe("/category/grand-rapids/");

  for (const path of ["/category/grand-rapids/page/2/", "/category/nowhere/", "/category/nowhere/page/2/"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
