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
} as const;
