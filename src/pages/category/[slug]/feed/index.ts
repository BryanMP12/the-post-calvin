// A category's feed at /category/{slug}/feed/ (the old WordPress URL).
import type { APIRoute } from "astro";
import { serveFeed } from "../../../../lib/feed/serve";

export const GET: APIRoute = (context) =>
  serveFeed({ kind: "category", slug: context.params["slug"] ?? "" }, context);
