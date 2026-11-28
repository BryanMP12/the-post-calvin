import type { CreatePublicPageContextInput } from "emdash/page";
import { documentTitle } from "./content/site-identity";
import { absoluteUrl } from "./url";

/** Extra page details for an essay (or other content entry), for Open Graph article tags and JSON-LD. */
export interface ArticleSeo {
  /** EmDash collection and database id: lets EmDash apply the editor's SEO panel values. */
  readonly collection: string;
  readonly id: string;
  readonly slug: string;
  /** The featured image's URL (site-relative or absolute), or null. */
  readonly image: string | null;
  readonly publishedAt: Date | null;
  readonly updatedAt: Date;
  /** Writers in credit order. */
  readonly authors: readonly string[];
}

export interface PageSeoInput {
  readonly url: URL;
  readonly siteTitle: string;
  readonly siteTagline: string | null;
  /** Page title; undefined on the home page. */
  readonly title: string | undefined;
  /** Defaults to the site tagline. */
  readonly description: string | null | undefined;
  /** The page's site path (from src/lib/url.ts); the canonical URL. */
  readonly path: string;
  readonly article?: ArticleSeo | undefined;
  /** Ask search engines not to index the page (404s, search results). */
  readonly noindex?: boolean | undefined;
}

/**
 * The input for EmDash's `createPublicPageContext`, which <EmDashHead> turns into the title, description,
 * canonical, Open Graph/Twitter tags and JSON-LD (WebSite, or BlogPosting for an article).
 *
 * EmDash's article metadata takes one author, so the BlogPosting names the first writer only; essays with
 * several writers list them all on the page itself (see docs/content-model.md).
 */
export function pageContextInput(input: PageSeoInput): CreatePublicPageContextInput {
  const base = {
    // The URL form, not { Astro }: EmDash's Astro form types currentLocale in a way strict optional
    // types reject, and this site has no locales.
    url: input.url,
    title: documentTitle(input.title, input.siteTitle),
    pageTitle: input.title ?? input.siteTitle,
    description: input.description ?? input.siteTagline,
    canonical: absoluteUrl(input.path, input.url),
    siteName: input.siteTitle,
    ...(input.noindex === true ? { seo: { robots: "noindex" } } : {}),
  };
  const { article } = input;
  if (article === undefined) {
    return { ...base, kind: "custom", pageType: "website" };
  }
  return {
    ...base,
    kind: "content",
    pageType: "article",
    image: article.image === null ? null : absoluteUrl(article.image, input.url),
    content: { collection: article.collection, id: article.id, slug: article.slug },
    articleMeta: {
      publishedTime: article.publishedAt?.toISOString() ?? null,
      modifiedTime: article.updatedAt.toISOString(),
      author: article.authors[0] ?? null,
    },
  };
}
