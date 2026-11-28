import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// Writer pages, against the seed's fixture bylines. JavaScript is off.

test("a writer page shows the writer and every essay they're credited on", async ({ page, baseURL }) => {
  const response = await page.goto("/author/ada-vander-berg/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle("Ada Vander Berg — the post calvin");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new URL("/author/ada-vander-berg/", baseURL).href,
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /^Ada teaches high school/,
  );

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ada Vander Berg");
  await expect(page.locator("main header")).toContainText(strings.writer.kicker(null));
  await expect(page.locator("main")).toContainText("Ada teaches high school English in Grand Rapids");
  await expect(page.getByRole("link", { name: "example.com/ada" })).toHaveAttribute(
    "href",
    "https://example.com/ada",
  );

  await expect(
    page.getByRole("heading", { level: 2, name: strings.writer.essaysBy("Ada Vander Berg") }),
  ).toBeVisible();
  // Her own essay and the co-written one (credited second).
  await expect(page.locator("main ol > li")).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Missing the Bus", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Two Voices, One Kitchen", exact: true })).toBeVisible();
});

test("a co-writer's page lists the shared essay too", async ({ page }) => {
  await page.goto("/author/ben-okafor/");
  await expect(page.getByRole("link", { name: "Two Voices, One Kitchen", exact: true })).toBeVisible();
  // Ben has exactly one full page of essays (8), so there's no older page.
  await expect(page.locator("main ol > li")).toHaveCount(8);
  const nav = page.getByRole("navigation", { name: strings.pagination.label });
  await expect(nav.getByRole("link", { name: strings.pagination.older })).toHaveCount(0);
});

test("a guest writer without a bio or website still has a page", async ({ page }) => {
  await page.goto("/author/cora-lindstrom/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cora Lindstrom");
  await expect(page.locator("main ol > li")).toHaveCount(2);
});

test("writer archive URLs: page 1 redirects, past the end and unknown writers are 404", async ({
  request,
}) => {
  const first = await request.get("/author/ada-vander-berg/page/1/", { maxRedirects: 0 });
  expect(first.status()).toBe(301);
  expect(first.headers()["location"]).toBe("/author/ada-vander-berg/");

  for (const path of ["/author/ben-okafor/page/2/", "/author/nobody/", "/author/nobody/page/2/"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
