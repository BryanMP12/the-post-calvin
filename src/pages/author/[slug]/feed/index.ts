// A writer's feed at /author/{slug}/feed/ (the old WordPress URL).
import type { APIRoute } from "astro";
import { serveFeed } from "../../../../lib/feed/serve";

export const GET: APIRoute = (context) =>
  serveFeed({ kind: "writer", slug: context.params["slug"] ?? "" }, context);
