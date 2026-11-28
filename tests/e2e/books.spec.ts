import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// The Books page, against the seed's fixture books and "books" page. JavaScript is off.

test("the Books page lists every book in order, with prices, stores and writers", async ({
  page,
  baseURL,
}) => {
  const response = await page.goto("/books/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle("Books — the post calvin");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/books/", baseURL).href,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Books");
  await expect(page.locator("main header")).toContainText("Two collections of essays from the post calvin");

  const books = page.locator("main article");
  await expect(books).toHaveCount(2);
  await expect(books.nth(0)).toHaveAttribute("id", "essays-2016-2019");
  await expect(books.nth(1)).toHaveAttribute("id", "essays-2013-2016");

  const first = books.nth(0);
  await expect(first.getByRole("heading", { level: 2 })).toHaveText("the post calvin: Essays 2016–2019");
  await expect(first).toContainText("Hardcover $24.99 · Paperback $16.99");
  const stores = first.getByRole("list", { name: strings.books.whereToBuy("Essays 2016–2019") });
  await expect(stores.getByRole("link", { name: "Schuler Books" })).toHaveAttribute(
    "href",
    "https://example.com/schuler",
  );

  // The writers list is a <details>: it opens without JavaScript.
  const writers = first.locator("details");
  await expect(writers.locator("p")).toBeHidden();
  await writers.locator("summary", { hasText: strings.books.allWriters }).click();
  await expect(writers.locator("p")).toHaveText("Fixture contributor list.");

  // The page's own body (the donate note) follows the books.
  await expect(page.getByRole("heading", { level: 2, name: "Support the post calvin" })).toBeVisible();
});
