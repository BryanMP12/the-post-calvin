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
  footer: {
    subscribeHeading: "New essays by email",
    subscribeText: "Get each new essay in your inbox.",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    subscribe: "Subscribe",
    booksHeading: "The books",
    allBooks: "All books →",
    /** Accessible name of the footer's links */
    linksLabel: "Footer",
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
  resources: {
    /** The Resources page title if the "resources" page is missing in the admin */
    titleFallback: "Resources",
    onThisPage: "On this page",
    /** The journals table's section heading (and its "On this page" entry) */
    recommendHeading: "Calvin Writers Recommend",
    findJournal: "Find a journal",
    genre: "Genre",
    media: "Media",
    all: "All",
    applyFilters: "Show journals",
    clearFilters: "Clear filters",
    columns: {
      journal: "Journal",
      genre: "Genre",
      media: "Media",
      length: "Length",
      about: "About",
      links: "Links",
    },
    calvinNotes: "Calvin notes",
    website: "Website",
    /** Website link name for screen readers: "The Iowa Review website" */
    websiteOf: (journal: string): string => `${journal} website`,
    showing: (from: number, to: number, total: number): string =>
      `Showing ${String(from)}–${String(to)} of ${String(total)}`,
    noMatches: "No journals match these filters.",
    previous: (count: number): string => `← Previous ${String(count)}`,
    next: (count: number): string => `Next ${String(count)} →`,
  },
  journal: {
    kicker: "Journal",
    backToList: "← All recommended journals",
    /** Accessible name of the facts list */
    factsLabel: "At a glance",
    facts: {
      genres: "Genres",
      medium: "Medium",
      frequency: "How often",
      length: "Length",
      established: "Established",
      circulation: "Circulation",
      payment: "Payment",
    },
  },
  notFound: {
    kicker: "Error 404",
    title: "We can’t find that page",
    body: "The link may be old or mistyped. Try searching for the essay or writer you were looking for.",
    home: "Go to the home page →",
    latestEssays: "Latest essays",
  },
  feed: {
    /** Title of a category or writer feed: "Grand Rapids — the post calvin" */
    channelTitle: (name: string, siteTitle: string): string => `${name} — ${siteTitle}`,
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
