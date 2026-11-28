# ADR 0001: EmDash 1.6 comments, bylines and search

- **Status:** accepted (2026-11-28). Decision 1: option A (EmDash's `<CommentForm>`). Decision 2: option (a)
  (EmDash Exporter on the old site during migration).
- **Context:** M0 spike in docs/plan.md. Read against the installed source (`node_modules/emdash/src`, emdash 1.6.0)
  and EmDash's vendored skills. Re-check the cited files when upgrading EmDash.

## Findings

### Comments

| Question                 | Answer in 1.6.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Where                                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| List component           | `<Comments collection contentId threaded>` from `emdash/ui/comments`: server-rendered, works without JS. Shows name, date, body; never the email (`toPublicComment` drops it).                                                                                                                                                                                                                                                                                                                                                                                                                     | `components/Comments.astro`, `database/repositories/comment.ts`                                      |
| Query function           | `getComments({ collection, contentId, threaded })` and `getCommentCount` from `"emdash"`. Approved only, capped at 500. No `*WithCacheHint` variant.                                                                                                                                                                                                                                                                                                                                                                                                                                               | `comments/query.ts`                                                                                  |
| Form component           | `<CommentForm collection contentId>`: **needs JavaScript.** The `<form>` has no `method`/`action`; a script posts JSON with `fetch`. Without JS the browser does a GET to the current page, so name, email and comment end up in the URL (and in logs).                                                                                                                                                                                                                                                                                                                                            | `components/CommentForm.astro`                                                                       |
| Submit endpoint          | `POST /_emdash/api/comments/{collection}/{contentId}`, **JSON only** (`request.json()`), CSRF header `X-EmDash-Request: 1`. A plain HTML form post (urlencoded) is rejected. The submission logic (`submitPublicComment`, `createComment`) is internal, not exported.                                                                                                                                                                                                                                                                                                                              | `astro/routes/api/comments/[collection]/[contentId]/index.ts`, `api/parse.ts`                        |
| Spam protection          | Built in: honeypot (`website_url`), rate limit (5 per 10 min per hashed IP), Turnstile when `TURNSTILE_SECRET_KEY` (or `EMDASH_TURNSTILE_SECRET_KEY`) is set; fails closed. Site key is a `<CommentForm turnstileSiteKey>` prop.                                                                                                                                                                                                                                                                                                                                                                   | `comments/public-submission.ts`, `comments/turnstile.ts`                                             |
| Moderation               | Per collection: `commentsModeration` `"all"` / `"first_time"` / `"none"`, and `commentsClosedAfterDays` (`0` = never close). **The defaults are `"first_time"` and `90` days, and the seed format can't set either** (only `commentsEnabled`). We need `"all"` (hold every comment) and `0` (D3: open forever), so both are set in the admin's collection settings on every instance (dev, staging, production) and checked by the migration's `verify`. Approve/spam/trash in the admin.                                                                                                          | `comments/public-submission.ts`, `seed/types.ts`, `database/migrations/027_comments.ts`              |
| Threading                | One level: replies attach to the top-level comment (`assembleThreads`). Deeper threads are flattened onto their root.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `database/repositories/comment.ts`, `import/comments.ts`                                             |
| Caching                  | Comment lists use EmDash's object cache, cleared on every write. Approving, spamming, trashing or deleting a visible comment calls `invalidateRouteCache(cache, [collection, contentId])`, so a post page cached with its entry's `cacheHint` is purged promptly. Follow that pattern; nothing extra needed. Note: `Astro.cache.enabled` is false today (no cache provider configured), so nothing is route-cached yet.                                                                                                                                                                            | `comments/route-cache.ts`, `astro/routes/api/admin/comments/*`                                       |
| Notifications            | EmDash emails only the **content author** (a user with a verified email) when a comment is **approved**. Nothing is sent for a comment waiting for moderation, and our writers are bylines, not users. So the editors' "comment waiting" email (AGENTS.md "Email") is ours to build: a small site plugin on the `comment:afterCreate` hook (status `pending`) that calls `src/lib/email`.                                                                                                                                                                                                          | `comments/notifications.ts`, `comments/public-submission.ts`                                         |
| Historical comments (D2) | The public API, `CommentRepository.create` and the plugin `CommentAccess` always stamp `created_at` with now; `CommentAccess` cannot create. **One supported path keeps dates:** EmDash's WordPress-plugin import, `POST /_emdash/api/import/wordpress-plugin/execute` with `phase: "comments"`. It preserves author name, email, date, approval status and (one-level) threading, is idempotent, and takes the caller's `idMap` (WP post id → EmDash entry). It fetches the comments itself from the **EmDash Exporter** plugin on the WordPress site, and needs the `import:execute` permission. | `import/comments.ts`, `astro/routes/api/import/wordpress-plugin/execute.ts`, `api/schemas/import.ts` |

### Bylines

- Entries from `getEmDashCollection`/`getEmDashEntry` carry `data.byline` and `data.bylines` (credits in order,
  with `roleLabel`), hydrated in one query per page, avatar storage key included (no N+1).
- `getByline(id)`, `getBylineBySlug(slug)` → `BylineSummary` (`slug`, `displayName`, `bio`, `avatarMediaId`, …).
- Author archive: `getEmDashCollection("posts", { where: { byline: id }, orderBy: { published_at: "desc" }, limit, offset })`.
  The `byline` filter matches any credit, not only the primary one. `getEntriesByByline` wraps the same query but
  drops `cacheHint` and paging, so use `getEmDashCollection` directly.
- Numbered pages (`/page/{n}/`, `/author/{slug}/page/{n}/`): `getEmDashCollection` takes `offset` + `limit` and returns
  `hasMore` (documented for exactly this). No total count is returned, so design pagination as previous/next links.

### Search

- `search(query, { collections: ["posts"], limit, cursor })` from `"emdash"` → `{ items, nextCursor }`.
  Items have `collection`, `id`, `slug`, `title`, `snippet` (escaped, with `<mark>` around matches; safe for
  `set:html`) and a score. **Cursor paging only**, no total, no `cacheHint`, **no bylines or dates**.
- So `/search/` pages as `?q=…&cursor=…` (it's `noindex`, so cursor URLs are fine), and bylines/dates come from
  one `getEmDashCollection("posts", { where: … })` lookup for the page's ids, not one query per result.
  Confirm in M3 that `where` can filter by a list of ids; if not, raise it.

## Decisions (taken 2026-11-28)

### 1. The comment form needs JavaScript (conflicts with AGENTS.md "Comments")

AGENTS.md wants a plain `<form method="POST">` that works without JS, and says to stop and raise it if EmDash's
form doesn't fit. It doesn't: there's no urlencoded endpoint and the submission logic isn't exported, so a
no-JS form would mean rebuilding EmDash's spam checks, moderation hooks and cache purging (a parallel comment
system, which AGENTS.md forbids).

In practice Turnstile already needs JS, and it will be on in production, so readers without JS can't comment
either way.

- **Option A (chosen): use `<CommentForm>` with Turnstile, and own the no-JS case.** Hide the form until
  JS runs and show a `<noscript>` note ("Comments need JavaScript"), so a no-JS submit can never put an email
  in a URL. Labels come from `src/strings.ts` via its `labels` prop. AGENTS.md "Comments"/"Forms" gets an
  exception like the Turnstile one. File an upstream issue asking for `method="post"` + a form-encoded mode.
- **Option B: wait for upstream.** Keep comments read-only on the new site until EmDash supports a no-JS form.
- Rejected: our own Action that writes comments (duplicates EmDash's pipeline), or calling EmDash's internal
  modules (unsupported, breaks on upgrade).

### 2. D2 historical comments: (a) is possible, but needs a plugin on the old WordPress site

- **Option (a) (chosen):** install the EmDash Exporter plugin on thepostcalvin.com for the migration window
  only. `tools/migrate` `load` calls the import route's `comments` phase with its own id map, so comments keep
  name, date, status and threading, then the plugin is removed. Emails are stored (needed by the admin) and never
  rendered. Threads deeper than one level are flattened onto their top-level comment (chronological), matching
  how EmDash shows threads. Someone with WordPress admin access installs it.
- **Option (c):** a read-only archived-comments field on each post, EmDash comments for new ones only.
  No WordPress plugin, but old comments can't be moderated in the admin and show in a separate block.

## Consequences (once decided)

- AGENTS.md "Comments"/"Forms" updated for decision 1; docs/migration.md for decision 2.
- docs/runbooks: set the posts collection's moderation to "all" and auto-close to 0 on each instance (staging runbook, launch runbook).
- M4: `<Comments>` + `<CommentForm>` wrapper in `src/components/Comments.astro`; editors' notification plugin
  (`comment:afterCreate`). M2: route caching needs a cache provider before `Astro.cache.enabled` does anything.
