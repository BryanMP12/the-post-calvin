// Small factories for EmDash types in unit tests (full objects, so no casts are needed).
import type { BylineSummary, ContentBylineCredit } from "emdash";

export function byline(
  slug: string,
  displayName: string,
  overrides: Partial<BylineSummary> = {},
): BylineSummary {
  return {
    id: `id-${slug}`,
    slug,
    displayName,
    bio: null,
    avatarMediaId: null,
    websiteUrl: null,
    userId: null,
    isGuest: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    locale: "en",
    translationGroup: null,
    ...overrides,
  };
}

export function credit(
  slug: string,
  name: string,
  sortOrder: number,
  overrides: Partial<BylineSummary> = {},
): ContentBylineCredit {
  return { byline: byline(slug, name, overrides), sortOrder, roleLabel: null };
}
