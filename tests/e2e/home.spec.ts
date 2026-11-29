import { expect, test, type Locator, type Page } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// Home and its older pages, against the seed's fixture content (11 essays, 8 per page). JavaScript is off.
const siteTitle = "the post calvin";
const tagline = "Personal essays by Calvin University alumni writers, since 2013.";

/**
 * The card for an essay, on whichever of the first two pages it's on: fixture essays share a publish
 * time, so their order between pages isn't fixed.
 */
async function findCard(page: Page, title: string): Promise<Locator> {
  for (const path of ["/", "/page/2/"]) {
    await page.goto(path);
    const card = page.locator("article", { has: page.getByRole("link", { name: title, exact: true }) });
    if ((await card.count()) > 0) return card;
  }
  throw new Error(`No card for "${title}" on the first two pages`);
}

test("home shows the tagline, search and the latest essays, with SEO tags", async ({ page, baseURL }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(siteTitle);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(tagline);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new URL("/", baseURL).href);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", siteTitle);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", tagline);

  const search = page.getByRole("search");
  await expect(search.getByLabel(strings.search.label)).toHaveAttribute("name", "q");
  await expect(search).toHaveAttribute("action", "/search/");

  await expect(page.getByRole("heading", { level: 2, name: strings.home.latestEssays })).toBeVisible();
  await expect(page.locator("main ol > li")).toHaveCount(8);
});

test("essay cards link the essay and every writer, in order", async ({ page }) => {
  const card = await findCard(page, "Two Voices, One Kitchen");
  await expect(card.getByRole("link", { name: "Two Voices, One Kitchen" })).toHaveAttribute(
    "href",
    "/two-voices-one-kitchen/",
  );
  await expect(card.locator("p").first()).toContainText("by Ada Vander Berg and Ben Okafor");
  await expect(card.getByRole("link", { name: "Ada Vander Berg" })).toHaveAttribute(
    "href",
    "/author/ada-vander-berg/",
  );
  await expect(card.getByRole("link", { name: "Ben Okafor" })).toHaveAttribute("href", "/author/ben-okafor/");
});

test("an essay without an excerpt shows the start of the essay", async ({ page }) => {
  const card = await findCard(page, "An Essay Without an Excerpt");
  await expect(card).toContainText(
    "When an essay has no excerpt, lists show the start of the essay instead.",
  );
});

test("pagination follows the WordPress URLs", async ({ page, baseURL }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: strings.pagination.label });
  await expect(nav).toContainText(strings.pagination.page(1));
  await expect(nav.getByRole("link", { name: strings.pagination.newer })).toHaveCount(0);
  await nav.getByRole("link", { name: strings.pagination.older }).click();

  await expect(page).toHaveURL(/\/page\/2\/$/);
  await expect(page).toHaveTitle(`${strings.pagination.page(2)} — ${siteTitle}`);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/page/2/", baseURL).href,
  );
  await expect(page.locator("main ol > li")).toHaveCount(3);
  const nav2 = page.getByRole("navigation", { name: strings.pagination.label });
  await expect(nav2.getByRole("link", { name: strings.pagination.older })).toHaveCount(0);
  await expect(nav2.getByRole("link", { name: strings.pagination.newer })).toHaveAttribute("href", "/");
});

test("/page/1/ redirects home; pages past the end and junk are 404", async ({ request }) => {
  const first = await request.get("/page/1/", { maxRedirects: 0 });
  expect(first.status()).toBe(301);
  expect(first.headers()["location"]).toBe("/");

  for (const path of ["/page/3/", "/page/0/", "/page/02/", "/page/abc/"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
