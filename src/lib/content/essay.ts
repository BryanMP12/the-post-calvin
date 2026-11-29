import {
  getEmDashCollection,
  getEmDashEntry,
  type BylineSummary,
  type CacheHint,
  type ContentBylineCredit,
  type ImageValue,
  type PortableTextBlock,
} from "emdash";
import type { Post } from "../../../emdash-env";
import type { ArticleSeo } from "../seo";
import { sitePath } from "../url";
import { resolveExcerpt } from "./excerpt";

/** A writer as shown in the bio box under an essay. */
export interface WriterBio {
  readonly name: string;
  readonly href: string;
  readonly bio: string | null;
  /** The writer's photo as an EmDash image reference, or null. */
  readonly photo: ImageValue | null;
}

export interface Essay {
  /** Database id (for comments and other EmDash API calls). */
  readonly id: string;
  readonly slug: string;
  readonly path: string;
  readonly title: string;
  readonly writers: readonly WriterBio[];
  readonly publishedAt: Date | null;
  readonly updatedAt: Date;
  readonly image: NonNullable<Post["featured_image"]> | null;
  /** For the description meta tag: the excerpt, or the start of the essay. */
  readonly description: string | null;
  readonly content: readonly PortableTextBlock[];
}

/** A writer's photo as an image reference EmDash's <Image> can render, or null if they have none. */
export function bylinePhoto(byline: BylineSummary): ImageValue | null {
  if (byline.avatarMediaId === null) return null;
  return {
    id: byline.avatarMediaId,
    alt: byline.avatarAlt ?? "",
    ...(byline.avatarStorageKey === null || byline.avatarStorageKey === undefined
      ? {}
      : { meta: { storageKey: byline.avatarStorageKey } }),
  };
}

/** Writers in credit order, with bio and photo. Credits without a name are skipped. */
export function toWriterBios(credits: readonly ContentBylineCredit[] | undefined): readonly WriterBio[] {
  return (credits ?? [])
    .toSorted((a, b) => a.sortOrder - b.sortOrder)
    .filter((credit) => credit.byline.displayName.trim() !== "")
    .map(({ byline }) => ({
      name: byline.displayName.trim(),
      href: sitePath("author", byline.slug),
      bio: byline.bio?.trim() === "" ? null : (byline.bio?.trim() ?? null),
      photo: bylinePhoto(byline),
    }));
}

/** The entry fields an essay page reads. */
export interface EssayEntryLike {
  readonly id: string;
  readonly data: Pick<
    Post,
    "id" | "title" | "excerpt" | "content" | "featured_image" | "publishedAt" | "updatedAt" | "bylines"
  >;
}

export function toEssay(entry: EssayEntryLike): Essay {
  return {
    id: entry.data.id,
    slug: entry.id,
    path: sitePath(entry.id),
    title: entry.data.title,
    writers: toWriterBios(entry.data.bylines),
    publishedAt: entry.data.publishedAt,
    updatedAt: entry.data.updatedAt,
    image: entry.data.featured_image ?? null,
    description: resolveExcerpt(entry.data.excerpt, entry.data.content),
    content: entry.data.content,
  };
}

export type EssayResult =
  | { readonly kind: "ok"; readonly essay: Essay; readonly cacheHint: CacheHint }
  | { readonly kind: "not-found" }
  | { readonly kind: "error"; readonly error: Error };

/** A published essay by slug (EmDash serves drafts too when a valid preview token is present). */
export async function getEssay(slug: string): Promise<EssayResult> {
  const { entry, error, cacheHint } = await getEmDashEntry("posts", slug);
  if (error !== undefined) return { kind: "error", error };
  if (entry === null) return { kind: "not-found" };
  return { kind: "ok", essay: toEssay(entry), cacheHint };
}

/** A neighbouring essay for the "Newer / Older" links. */
export interface EssayLink {
  readonly title: string;
  readonly href: string;
}

export interface AdjacentEssays {
  readonly newer: EssayLink | null;
  readonly older: EssayLink | null;
  readonly cacheHints: readonly CacheHint[];
}

async function neighbour(
  publishedAt: Date,
  direction: "newer" | "older",
): Promise<{
  readonly link: EssayLink | null;
  readonly cacheHint: CacheHint;
}> {
  const iso = publishedAt.toISOString();
  const { entries, cacheHint } = await getEmDashCollection("posts", {
    status: "published",
    limit: 1,
    where: { published_at: direction === "newer" ? { gt: iso } : { lt: iso } },
    orderBy: { published_at: direction === "newer" ? "asc" : "desc" },
  });
  const entry = entries[0];
  return {
    link: entry === undefined ? null : { title: entry.data.title, href: sitePath(entry.id) },
    cacheHint,
  };
}

/** The essays published just after and just before this one. None for an unpublished essay. */
export async function getAdjacentEssays(publishedAt: Date | null): Promise<AdjacentEssays> {
  if (publishedAt === null) return { newer: null, older: null, cacheHints: [] };
  const [newer, older] = await Promise.all([
    neighbour(publishedAt, "newer"),
    neighbour(publishedAt, "older"),
  ]);
  return { newer: newer.link, older: older.link, cacheHints: [newer.cacheHint, older.cacheHint] };
}

/** The essay's article details for SEO (Open Graph article tags, BlogPosting JSON-LD). */
export function essayArticleSeo(essay: Essay): ArticleSeo {
  return {
    collection: "posts",
    id: essay.id,
    slug: essay.slug,
    image: essay.image?.src ?? null,
    publishedAt: essay.publishedAt,
    updatedAt: essay.updatedAt,
    authors: essay.writers.map((writer) => writer.name),
  };
}
