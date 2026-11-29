import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// The 404 page, for unknown slugs (routes return a bare 404) and for URLs no route matches. JavaScript is off.

for (const path of ["/no-such-essay/", "/author/nobody/", "/this/does/not/exist/"]) {
  test(`${path} shows the 404 page with a 404 status`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);

    await expect(page).toHaveTitle(`${strings.notFound.title} — the post calvin`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(strings.notFound.title);
    await expect(page.getByRole("search").getByLabel(strings.search.label)).toBeVisible();
    await expect(page.getByRole("link", { name: strings.notFound.home })).toHaveAttribute("href", "/");
    await expect(page.locator("main ol > li")).toHaveCount(3);
  });
}
