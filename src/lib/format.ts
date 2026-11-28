import { strings } from "../strings";

/** The site's time zone when EmDash's setting is empty or invalid (Grand Rapids, Michigan). */
export const DEFAULT_TIME_ZONE = "America/Detroit";

function validTimeZone(timeZone: string | undefined): string {
  if (timeZone === undefined || timeZone.trim() === "") return DEFAULT_TIME_ZONE;
  try {
    // Throws a RangeError for an unknown zone; otherwise gives its canonical name.
    return new Intl.DateTimeFormat("en-US", { timeZone }).resolvedOptions().timeZone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

/** A publish date as readers see it: "Nov 28, 2026", in the site's time zone. */
export function formatDate(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: validTimeZone(timeZone),
  }).format(date);
}

/** The machine-readable form for `<time datetime>`. */
export function isoDateTime(date: Date): string {
  return date.toISOString();
}

/** Joins names for a byline line: "A", "A and B", "A, B and C". */
export function joinNames(names: readonly string[]): string {
  const last = names.at(-1);
  if (last === undefined) return "";
  if (names.length === 1) return last;
  return `${names.slice(0, -1).join(", ")} ${strings.byline.and} ${last}`;
}

/**
 * The text placed before the name at `index` in a list of `count` names, matching {@link joinNames}:
 * "" for the first, ", " between, " and " before the last. Used when each name is a link.
 */
export function nameSeparator(index: number, count: number): string {
  if (index === 0) return "";
  return index === count - 1 ? ` ${strings.byline.and} ` : ", ";
}
