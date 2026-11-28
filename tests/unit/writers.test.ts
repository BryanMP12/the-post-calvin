import { describe, expect, it } from "vitest";
import {
  classYearFrom,
  displayWebsite,
  toWriterProfile,
  writerPath,
  writerPhotoAlt,
} from "../../src/lib/content/writers";
import { byline } from "./fixtures/emdash";

describe("classYearFrom", () => {
  it("reads a four-digit year from the text field", () => {
    expect(classYearFrom({ class_year: "2015" })).toBe(2015);
    expect(classYearFrom({ class_year: " 2015 " })).toBe(2015);
  });

  it("ignores missing, implausible or malformed values", () => {
    for (const value of [undefined, null, "15", "'15", "2015.5", "1850", "20155", true]) {
      expect(classYearFrom(value === undefined ? {} : { class_year: value })).toBeNull();
    }
    expect(classYearFrom(undefined)).toBeNull();
  });
});

describe("displayWebsite", () => {
  it("drops protocol, www and trailing slash", () => {
    expect(displayWebsite("https://www.example.com/")).toBe("example.com");
    expect(displayWebsite("http://example.com/ada/")).toBe("example.com/ada");
  });

  it("rejects non-web and malformed URLs", () => {
    expect(displayWebsite("javascript:alert(1)")).toBeNull();
    expect(displayWebsite("not a url")).toBeNull();
    expect(displayWebsite(null)).toBeNull();
  });
});

describe("toWriterProfile", () => {
  it("maps the byline and drops an unsafe website", () => {
    expect(
      toWriterProfile(
        byline("ada", " Ada ", {
          bio: " Teaches. ",
          websiteUrl: "javascript:alert(1)",
          translationGroup: "g1",
          customFields: { class_year: "2015" },
        }),
      ),
    ).toEqual({
      name: "Ada",
      slug: "ada",
      bylineGroup: "g1",
      bio: "Teaches.",
      website: null,
      photo: null,
      classYear: 2015,
    });
  });

  it("falls back to the byline id when it has no translation group", () => {
    expect(toWriterProfile(byline("ben", "Ben", { websiteUrl: "https://ben.example" })).bylineGroup).toBe(
      "id-ben",
    );
  });
});

describe("writerPhotoAlt", () => {
  it("uses the media alt text, or a default", () => {
    expect(writerPhotoAlt("Ada", { id: "m", alt: "Ada at her desk" })).toBe("Ada at her desk");
    expect(writerPhotoAlt("Ada", { id: "m", alt: " " })).toBe("Photo of Ada");
  });
});

describe("writerPath", () => {
  it("keeps the WordPress author URL", () => {
    expect(writerPath("ada-vander-berg")).toBe("/author/ada-vander-berg/");
  });
});
