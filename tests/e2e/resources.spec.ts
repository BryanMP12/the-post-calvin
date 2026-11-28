import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// The Resources page and its journals table, against the seed's fixture page and journals. JavaScript is off.

test("Resources shows the page, a section index and the journals table", async ({ page, baseURL }) => {
  const response = await page.goto("/resources/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Resources for writers — the post calvin");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/resources/", baseURL).href,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Resources for writers");

  // "On this page" links to the table and to each h2 in the page body, which carry matching ids.
  const index = page.getByRole("navigation", { name: strings.resources.onThisPage });
  await expect(index.getByRole("link")).toHaveText([
    strings.resources.recommendHeading,
    "Format your submission",
    "Responses and expectations",
  ]);
  await expect(index.getByRole("link", { name: "Format your submission" })).toHaveAttribute(
    "href",
    "#format-your-submission",
  );
  await expect(page.locator("h2#format-your-submission")).toHaveText("Format your submission");

  const table = page.locator("#recommend table");
  await expect(table.locator("tbody tr")).toHaveCount(2);
  const row = table.locator("tbody tr", { hasText: "The Sample Review" });
  await expect(row).toContainText("Fiction, Nonfiction, Poetry");
  await expect(row.getByRole("link", { name: strings.resources.calvinNotes })).toHaveAttribute(
    "href",
    "/sample-review/",
  );
  await expect(
    row.getByRole("link", { name: strings.resources.websiteOf("The Sample Review") }),
  ).toHaveAttribute("href", "https://example.com/review");
  await expect(page.locator("#recommend")).toContainText(strings.resources.showing(1, 2, 2));
});

test("the journal filters work as a plain form", async ({ page }) => {
  await page.goto("/resources/");
  const form = page.locator("#recommend form");
  await form.getByLabel(strings.resources.genre).selectOption("Poetry");
  await form.getByLabel(strings.resources.media).selectOption("Online");
  await form.getByRole("button", { name: strings.resources.applyFilters }).click();

  await expect(page).toHaveURL(/\/resources\/\?journal=&genre=Poetry&media=Online#recommend$/);
  const rows = page.locator("#recommend tbody tr");
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Online Poems Weekly");
  await expect(form.getByLabel(strings.resources.genre)).toHaveValue("Poetry");

  await page.goto("/resources/?journal=nothing-matches#recommend");
  await expect(page.locator("#recommend")).toContainText(strings.resources.noMatches);
  await page.getByRole("link", { name: strings.resources.clearFilters }).click();
  await expect(page.locator("#recommend tbody tr")).toHaveCount(2);
});
