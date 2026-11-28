import { expect, test } from "@playwright/test";
import { strings } from "../../src/strings.ts";

// The footer, on every page, from the seed's books, "footer" menu and "footer" widget area. JavaScript is off.

test("the footer shows the books, the editors' text and the footer links", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");

  const books = footer.getByRole("region", { name: strings.footer.booksHeading });
  await expect(books.getByRole("listitem")).toHaveCount(2);
  await expect(books.getByRole("link", { name: "Essays 2016–2019" })).toHaveAttribute(
    "href",
    "/books/#essays-2016-2019",
  );
  await expect(books).toContainText("44 writers");
  await expect(books.getByRole("link", { name: strings.footer.allBooks })).toHaveAttribute("href", "/books/");

  await expect(footer).toContainText("Published with the Calvin University English Department.");
  await expect(footer.getByRole("link", { name: "Calvin University English Department" })).toHaveAttribute(
    "href",
    /^https:\/\/calvin\.edu\//,
  );
  const links = footer.getByRole("list", { name: strings.footer.linksLabel });
  await expect(links.getByRole("link")).toHaveText(["Donate", "RSS feed"]);
  await expect(footer.getByRole("img", { name: strings.layout.calvinLogoAlt })).toBeVisible();
  await expect(footer).toContainText("© the post calvin");
});

test("the subscribe form is hidden while MAILCHIMP_FORM_ACTION is empty", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByText(strings.footer.subscribeHeading)).toHaveCount(0);
});
