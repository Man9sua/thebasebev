import { BLOG_POSTS } from "@/data/blog";
import { buildRss } from "@/lib/rss";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildRss(BLOG_POSTS), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
