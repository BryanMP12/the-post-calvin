import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// The placeholder home page (M0). Runs with JavaScript disabled (playwright.config.ts).
test("home page renders the site title with SEO tags, without JavaScript", async ({ page, baseURL }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  const title = strings.site.titleFallback;
  await expect(page).toHaveTitle(title);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);

  const canonical = new URL("/", baseURL).href;
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
});
