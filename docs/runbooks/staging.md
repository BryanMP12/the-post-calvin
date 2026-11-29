# Staging (developer)

The editors' unlisted preview at **https://thepostcalvin.bryanmp.dev**. It's a separate Worker
(`the-post-calvin-staging`) with its own D1 database, R2 bucket and KV namespace (`env.staging` in
`wrangler.jsonc`). Nothing here touches production, and agents never run these steps (AGENTS.md).

Search engines are kept out by EmDash's **staging mode**: a site set up through the wizard starts in it, and
`<EmDashHead>` then adds `noindex` to every page. Leave it on for this site.

## One-time setup

Run from the repo root. In a Claude Code session, prefix each command with `!` so the output lands in the chat.

1. **Sign in to Cloudflare** (opens the browser; the credential stays on your machine):

   ```sh
   pnpm exec wrangler login
   ```

2. **Create the resources:**

   ```sh
   pnpm exec wrangler d1 create the-post-calvin-staging
   pnpm exec wrangler r2 bucket create the-post-calvin-staging-media
   pnpm exec wrangler kv namespace create the-post-calvin-staging-session
   ```

   Put the printed D1 `database_id` and KV `id` into `env.staging` in `wrangler.jsonc`, replacing the
   `REPLACE_WITH_…` placeholders. They aren't secrets: commit them (on a branch, through a PR).

3. **Deploy:**

   ```sh
   pnpm deploy:staging
   ```

   The first deploy also creates the `thepostcalvin.bryanmp.dev` DNS record and certificate (the hostname must
   not already have a DNS record). The certificate can take a few minutes.

4. **Run EmDash's setup** at https://thepostcalvin.bryanmp.dev/_emdash/admin: site title "the post calvin",
   leave "include sample content" off, then create your admin account (a passkey). EmDash creates its tables on
   the first request; there is no separate migration step.

5. **Set the comment rules** (EmDash's defaults are wrong for us and the seed can't change them; ADR 0001):
   in the admin, open the **Posts** collection's comment settings and set moderation to **all comments**
   and auto-close to **never** (0 days).

6. **Invite the editors** (D9): **Users → Invite**, role **Editor**. No email is set up, so EmDash shows an invite
   link: send it to the editor yourself. They open it and register a passkey. Editors can write, publish,
   moderate comments and edit menus, categories, tags and media; site settings, comment settings, users and
   redirects stay with Admin.

7. **Subscribe form** (optional): put the Mailchimp embedded form's action URL (Mailchimp → Audience → Signup
   forms → Embedded form; `https://….list-manage.com/subscribe/post?u=…&id=…`) in `env.staging.vars`
   `MAILCHIMP_FORM_ACTION` in `wrangler.jsonc` (on a branch), then redeploy. Empty hides the form.

## Redeploying

```sh
pnpm deploy:staging
```

This builds with `CLOUDFLARE_ENV=staging` (so the build uses `env.staging`) and deploys. Content, media and
accounts live in the staging database and bucket, so a redeploy never resets them.

## Resetting the database (schema changes before launch)

EmDash applies `seed/seed.json` only to an empty database, so a redeploy never brings in a new seed's schema,
menus or settings. While staging holds nothing worth keeping, reset it instead of editing the schema by hand.
This deletes everything in the staging database, including accounts and invites:

```sh
pnpm exec wrangler d1 delete the-post-calvin-staging
pnpm exec wrangler d1 create the-post-calvin-staging   # answer "no" to adding the binding
```

Put the new `database_id` in `env.staging` in `wrangler.jsonc` (on a branch), run `pnpm deploy:staging`, then
repeat setup steps 4–6. Once staging has real content (the M6 rehearsal), change its schema in the admin instead.

## Checks

- https://thepostcalvin.bryanmp.dev/ loads and its HTML has `<meta name="robots" content="noindex, nofollow">`.
  Right after setup some responses can still lack it for up to a minute: each Worker instance caches site
  settings for 30 seconds and refreshes them on the next request.
- The dashboard's **Workers → the-post-calvin-staging → Settings → Domains & Routes** lists only the custom
  domain (workers.dev and preview URLs off).
- The admin opens and you can sign in.
- A scheduled post goes live at its time (the every-minute cron).

## Notes

- Cloudflare Images: staging and production share the account's monthly transformation budget (5,000 on the
  free plan). Measured before launch (docs/plan.md, M6).
- Secrets (none yet; Turnstile comes in M4) are set with `pnpm exec wrangler secret put <NAME> --env staging`.

First deployed and set up 2026-11-28; database reset the same day to apply the M2 seed. The first deploy also created the R2 bucket (Wrangler provisions a bucket
named in the config if it doesn't exist).
