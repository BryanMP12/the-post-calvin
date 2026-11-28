import { describe, expect, it } from "vitest";
import { bylinePhoto, essayArticleSeo, toEssay, toWriterBios } from "../../src/lib/content/essay";
import { byline, credit } from "./fixtures/emdash";

describe("bylinePhoto", () => {
  it("is null without a photo", () => {
    expect(bylinePhoto(byline("ada", "Ada"))).toBeNull();
  });

  it("references the media item and its storage key", () => {
    expect(
      bylinePhoto(
        byline("ada", "Ada", { avatarMediaId: "m1", avatarStorageKey: "avatars/ada.jpg", avatarAlt: "Ada" }),
      ),
    ).toEqual({ id: "m1", alt: "Ada", meta: { storageKey: "avatars/ada.jpg" } });
  });

  it("leaves out a missing storage key and defaults alt to empty", () => {
    expect(bylinePhoto(byline("ada", "Ada", { avatarMediaId: "m1" }))).toEqual({ id: "m1", alt: "" });
  });
});

describe("toWriterBios", () => {
  it("orders writers by credit and keeps bios, dropping blank ones", () => {
    expect(
      toWriterBios([credit("ben", "Ben", 1, { bio: "  " }), credit("ada", "Ada", 0, { bio: " Teaches. " })]),
    ).toEqual([
      { name: "Ada", href: "/author/ada/", bio: "Teaches.", photo: null },
      { name: "Ben", href: "/author/ben/", bio: null, photo: null },
    ]);
  });
});

describe("toEssay", () => {
  it("maps the entry: slug for the URL, database id for API calls, excerpt as description", () => {
    const updatedAt = new Date("2026-11-28T00:00:00.000Z");
    const essay = toEssay({
      id: "missing-the-bus",
      data: {
        id: "01ULID",
        title: "Missing the Bus",
        excerpt: "Timetables.",
        content: [],
        publishedAt: null,
        updatedAt,
        bylines: [credit("ada", "Ada", 0)],
      },
    });
    expect(essay).toMatchObject({
      id: "01ULID",
      slug: "missing-the-bus",
      path: "/missing-the-bus/",
      description: "Timetables.",
      image: null,
      updatedAt,
    });
    expect(essay.writers.map((w) => w.name)).toEqual(["Ada"]);
  });
});

describe("essayArticleSeo", () => {
  it("names every writer, in credit order, and the image URL", () => {
    const essay = toEssay({
      id: "two",
      data: {
        id: "01ULID",
        title: "Two",
        content: [],
        publishedAt: null,
        updatedAt: new Date(0),
        featured_image: { id: "m1", src: "/media/two.jpg", alt: "A kitchen" },
        bylines: [credit("ben", "Ben", 1), credit("ada", "Ada", 0)],
      },
    });
    expect(essayArticleSeo(essay)).toMatchObject({
      collection: "posts",
      id: "01ULID",
      slug: "two",
      image: "/media/two.jpg",
      authors: ["Ada", "Ben"],
    });
  });
});
