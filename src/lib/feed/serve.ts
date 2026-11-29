import type { APIContext } from "astro";
import { getFeed, type FeedScope } from "../content/feed";
import { getSiteIdentity } from "../content/site";
import { rssXml } from "./rss";

/** Serves a feed endpoint: RSS XML, or a 404 when the category or writer doesn't exist. */
export async function serveFeed(
  scope: FeedScope,
  context: Pick<APIContext, "url" | "cache">,
): Promise<Response> {
  const { identity, cacheHint } = await getSiteIdentity();
  const result = await getFeed(
    scope,
    { title: identity.title, tagline: identity.tagline },
    context.url.origin,
  );
  if (result.kind === "error") throw result.error;
  if (result.kind === "not-found") return new Response(null, { status: 404 });
  if (context.cache.enabled) {
    context.cache.set(cacheHint);
    context.cache.set(result.cacheHint);
  }
  return new Response(rssXml(result.channel), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
