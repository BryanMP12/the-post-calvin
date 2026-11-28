/**
 * The few fixed UI strings (labels, fallbacks, errors). Editorial copy belongs in EmDash, not here.
 */
export const strings = {
  site: {
    /** Shown only if the site title setting is empty (it is set in the admin's setup wizard). */
    titleFallback: "the post calvin",
  },
  layout: {
    skipToContent: "Skip to content",
    /** Accessible name of the header's navigation. */
    mainNav: "Main",
    /** Alt text of the footer logo (it links to calvin.edu). */
    calvinLogoAlt: "Calvin University",
  },
  byline: {
    /** "by Ada Vander Berg · Nov 28, 2026" */
    by: "by",
    /** "Ada and Ben", "Ada, Ben and Cora" */
    and: "and",
  },
  search: {
    label: "Search every essay",
    placeholder: "Title, writer or topic",
    submit: "Search",
  },
  home: {
    latestEssays: "Latest essays",
  },
  essay: {
    /** Accessible name of the writer box under an essay */
    aboutWriter: "About the writer",
    aboutWriters: "About the writers",
    allEssaysByWriter: "All essays by this writer →",
    /** Accessible name of the newer/older essay links */
    moreEssays: "More essays",
    newer: "← Newer",
    older: "Older →",
  },
  writer: {
    /** Kicker above a writer's name: "Writer" or "Writer · Class of 2015" */
    kicker: (classYear: number | null): string =>
      classYear === null ? "Writer" : `Writer · Class of ${String(classYear)}`,
    photoAlt: (name: string): string => `Photo of ${name}`,
    essaysBy: (name: string): string => `Essays by ${name}`,
    noEssays: "No essays published yet.",
  },
  category: {
    kicker: "Category",
    essayCount: (count: number): string => (count === 1 ? "1 essay" : `${String(count)} essays`),
    noEssays: "No essays in this category yet.",
  },
  books: {
    /** The Books page title if the "books" page is missing in the admin */
    titleFallback: "Books",
    coverAlt: (title: string): string => `Cover of ${title}`,
    allWriters: "All writers",
    /** Accessible name of a book's store links */
    whereToBuy: (title: string): string => `Where to buy ${title}`,
  },
  pagination: {
    label: "Pagination",
    newer: "← Newer essays",
    older: "Older essays →",
    /** "Page 2", also used as the page title of /page/2/ */
    page: (page: number): string => `Page ${String(page)}`,
    /** "Page 1 of 4", where the total is known */
    pageOf: (page: number, total: number): string => `Page ${String(page)} of ${String(total)}`,
  },
} as const;
