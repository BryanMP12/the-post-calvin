import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// A journal's notes page at /{slug}/, against the seed's fixture journals. JavaScript is off.

test("a journal's notes page shows its facts and notes, and links back to the table", async ({
  page,
  baseURL,
}) => {
  const response = await page.goto("/sample-review/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle("The Sample Review — the post calvin");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/sample-review/", baseURL).href,
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    "A fixture journal that takes everything.",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Sample Review");

  const facts = page.getByLabel(strings.journal.factsLabel);
  await expect(facts.locator("dt")).toHaveText(["Genres", "Medium", "How often", "Length"]);
  await expect(facts.locator("dd").first()).toHaveText("Fiction, Nonfiction, Poetry");
  await expect(page.getByRole("link", { name: "example.com/review" })).toHaveAttribute(
    "href",
    "https://example.com/review",
  );
  await expect(page.locator(".prose-essay")).toContainText("Calvin notes for the fixture journal.");

  await page.getByRole("link", { name: strings.journal.backToList }).click();
  await expect(page).toHaveURL(/\/resources\/#recommend$/);
});

test("the table's Calvin notes link opens the journal page", async ({ page }) => {
  await page.goto("/resources/");
  await page
    .locator("#recommend tbody tr", { hasText: "Online Poems Weekly" })
    .getByRole("link", { name: strings.resources.calvinNotes })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Online Poems Weekly");
});
