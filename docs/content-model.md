# Content model

The schema editors work with in the EmDash admin. The source of truth for an **empty** database is
`seed/seed.json`; existing sites (staging, production) are changed by hand in the admin (see "Applying
changes"). Approved 2026-11-28 (M2). Change it only through `docs/workflows/new-content-type.md`.

EmDash's seed format has no per-field help text, so the help text editors should see is recorded here and
in `docs/runbooks/editor-guide.md`.

## Collections

### Essays (`posts`)

Personal essays. URL `/{slug}/`. Supports drafts, revisions, preview, scheduling, search, SEO; comments on.

| Field          | Slug             | Type                      | Required | Help text                                                                                                         |
| -------------- | ---------------- | ------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| Title          | `title`          | string, searchable        | yes      |                                                                                                                   |
| Excerpt        | `excerpt`        | text, searchable          | no       | One or two sentences shown under the title in lists and search results. If empty, the start of the essay is used. |
| Featured image | `featured_image` | image                     | no       | Shown at the top of the essay and in lists. Add alt text describing the image.                                    |
| Essay          | `content`        | Portable Text, searchable | yes      |                                                                                                                   |

Built in, not fields: **writers** (bylines, one or more, in order), **publish date**, **category** and **tags**
(taxonomies), SEO title/description/image (the SEO panel).

Alt text is required whenever a featured image is set (AGENTS.md). EmDash can't enforce it in the schema;
the site's image component and tests check it.

### Pages (`pages`)

Standalone pages: About, Books, Resources, Donate and others. URL `/{slug}/`. Supports drafts, revisions,
preview, SEO. Not in site search.

| Field   | Slug      | Type          | Required | Help text                                 |
| ------- | --------- | ------------- | -------- | ----------------------------------------- |
| Title   | `title`   | string        | yes      |                                           |
| Intro   | `intro`   | text          | no       | The short paragraph under the page title. |
| Content | `content` | Portable Text | no       |                                           |

Fixed slugs the site relies on: `books` (the Books page; the books collection is listed on it), `resources`
(the journals table is shown on it), `about`, `donate`.

### Books (`books`)

The essay collections, listed on the Books page (`/books/#{slug}`) and in the footer. No page of their own.

| Field               | Slug           | Type                                        | Help text                                                 |
| ------------------- | -------------- | ------------------------------------------- | --------------------------------------------------------- |
| Title               | `title`        | string, required                            | The full title, e.g. "the post calvin: Essays 2016–2019". |
| Short title         | `short_title`  | string                                      | Used in the footer, e.g. "Essays 2016–2019".              |
| Cover               | `cover`        | image                                       | The front cover. Alt text: "Cover of …".                  |
| Years covered       | `years`        | string                                      | e.g. "2016–2019".                                         |
| Description         | `description`  | text                                        |                                                           |
| Credits             | `credits`      | text                                        | e.g. "Edited by … · Illustrated by …".                    |
| Size                | `size_note`    | string                                      | Shown in the footer, e.g. "44 writers".                   |
| Editions and prices | `editions`     | repeater: Format (required), Price          | One row per edition, e.g. Hardcover / $24.99.             |
| Where to buy        | `retailers`    | repeater: Store (required), Link (required) | One row per store.                                        |
| Contributors        | `contributors` | text                                        | The list shown under "All writers".                       |
| Order               | `sort_order`   | integer (default 0)                         | Lower numbers show first.                                 |

### Journals (`journals`)

Literary journals for "Calvin Writers Recommend" on the Resources page. Each journal's notes page keeps the
old WordPress URL, `/{slug}/`. Supports drafts, revisions, SEO.

| Field           | Slug          | Type                                              | Help text                                                               |
| --------------- | ------------- | ------------------------------------------------- | ----------------------------------------------------------------------- |
| Journal name    | `title`       | string, required                                  |                                                                         |
| Genres accepted | `genres`      | multi-select: Fiction, Nonfiction, Poetry, Review | Used by the Genre filter.                                               |
| Medium          | `medium`      | select: Print, Online, Print and online           | Used by the Media filter.                                               |
| How often       | `frequency`   | string                                            | e.g. "3 a year".                                                        |
| Length limits   | `length`      | string                                            | e.g. "Up to 25 pages".                                                  |
| Tagline         | `tagline`     | string                                            | The journal's own one-liner.                                            |
| Established     | `established` | string                                            |                                                                         |
| Circulation     | `circulation` | string                                            |                                                                         |
| Payment         | `payment`     | string                                            | What the journal pays writers.                                          |
| Website         | `website`     | url                                               |                                                                         |
| About           | `about`       | text                                              | One or two lines for the table.                                         |
| Calvin notes    | `notes`       | Portable Text                                     | Why this journal suits Calvin writers; shown on the journal's own page. |

## Taxonomies

- **Categories** (`category`): flat; one per essay. On the WordPress site every category is a place (where the
  writer lives; most essays are "Placeless"). Optional description per category, shown on its page.
  URL `/category/{slug}/`.
- **Tags** (`tag`): flat, several per essay. Imported as data; no `/tag/` pages until decision D8.

Query them by these exact names (`"category"`, `"tag"`).

## Writers (bylines)

Writers are EmDash bylines (no user account needed). Built in: name, slug (= the old `/author/{slug}/`),
bio, website, photo.

One custom byline field, **created in the admin on every site** (the seed format can't declare byline
fields): **Class year** (`class_year`, text, optional; EmDash byline fields can't be numbers, so it holds a year like "2015" and the site ignores anything that isn't a four-digit year): "Calvin graduation year, shown as 'Class of
2015' on the writer's page."

## Menus and widget areas

- Menu **`primary`** ("Header navigation"): the header links (Books, Resources).
- Menu **`footer`** ("Footer links"): Donate, RSS feed.
- Widget area **`footer`**: the short text beside the Calvin logo ("Published with the Calvin University
  English Department").

## Settings and configuration

- Site **title** (wordmark), **tagline** (the home page headline), **posts per page** (list pagination).
- Mailchimp subscribe form address: `MAILCHIMP_FORM_ACTION`, a Worker variable in `wrangler.jsonc` (not CMS
  content). Public (it's in Mailchimp's embed code); empty hides the footer's subscribe form. Only an https
  `*.list-manage.com/subscribe/post?u=…&id=…` address is used (`src/lib/subscribe.ts`).

## URL rules

Essays, pages and journals share `/{slug}/`: a slug may be used by only one of them. `src/lib/content`
checks it, and so does the migration. Old WordPress pages that become something else are redirected:
book pages → `/books/#{slug}`, membership-plugin pages (checkout, sign-up, member directory…) → `/`.

## Applying changes

`seed/seed.json` only seeds an **empty** database (local dev and e2e get it automatically). An existing site
gets schema changes by hand in the admin (Content types; Bylines → fields), following the table above.
The steps for each change are listed in its PR.

## Fixture content (`seed/seed.json`)

Sample prose only (not real essays): 11 essays (one long, one with two writers, one without an excerpt,
enough to paginate), 3 writers (one guest without a bio), 3 categories (one with a description), 4 tags,
the About, Books, Resources and Donate pages, both books and 2 journals. No images or comments: seed media
is downloaded during setup, which e2e avoids, and comments can't be seeded.
