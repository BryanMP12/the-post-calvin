// The site feed at /feed/ (readers are subscribed to this URL: never move it). Full essay text (D5).
import type { APIRoute } from "astro";
import { serveFeed } from "../../lib/feed/serve";

export const GET: APIRoute = (context) => serveFeed({ kind: "site" }, context);
