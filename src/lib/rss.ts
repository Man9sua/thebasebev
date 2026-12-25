// The site's RSS feed (/rss.xml), built from the blog.
//
// The file that used to answer here was the export of the old site builder: 37
// addresses from July 2026 that all redirect now, with "Blank page", "Link in
// Bio" and the two thank-you pages among them, and none of the blog. Every page
// of the site advertises this feed in its head, so readers and crawlers that
// follow it got the old site.
import type { BlogPost } from "@/data/blog";
import { publicPath, SITE_ORIGIN } from "@/lib/site-paths";

export const RSS_MAX_ITEMS = 50;

function xml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const absolute = (href: string) => (/^https?:\/\//.test(href) ? href : `${SITE_ORIGIN}${href.startsWith("/") ? href : `/${href}`}`);

// A post carries a day, not a time. Noon in Dubai keeps it on that day in every reader's time zone list.
const rfc822 = (day: string) => new Date(`${day.slice(0, 10)}T08:00:00Z`).toUTCString();

const imageType = (src: string) => (/\.png(?:$|\?)/i.test(src) ? "image/png" : /\.jpe?g(?:$|\?)/i.test(src) ? "image/jpeg" : "image/webp");

type FeedPost = Pick<BlogPost, "path" | "title" | "excerpt" | "published" | "modified" | "topic" | "cover">;

function item(post: FeedPost) {
  const link = `${SITE_ORIGIN}${publicPath(post.path)}`;
  return [
    "<item>",
    `<title>${xml(post.title)}</title>`,
    `<link>${xml(link)}</link>`,
    `<guid isPermaLink="true">${xml(link)}</guid>`,
    `<pubDate>${rfc822(post.published)}</pubDate>`,
    post.excerpt ? `<description>${xml(post.excerpt)}</description>` : "",
    `<category>${xml(post.topic.label)}</category>`,
    post.cover?.src ? `<enclosure url="${xml(absolute(post.cover.src))}" type="${imageType(post.cover.src)}" length="0" />` : "",
    "</item>",
  ].filter(Boolean).join("");
}

/** The newest posts first, RSS_MAX_ITEMS at most. */
export function buildRss(posts: readonly FeedPost[]): string {
  const newest = [...posts].sort((a, b) => b.published.localeCompare(a.published) || a.path.localeCompare(b.path)).slice(0, RSS_MAX_ITEMS);
  const updated = newest.reduce((latest, post) => { const day = post.modified ?? post.published; return day > latest ? day : latest; }, "");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    "<title>The Base: drink recipes and bar notes</title>",
    `<link>${SITE_ORIGIN}${publicPath("/resources/blog")}</link>`,
    "<description>Recipes, costs and bar practice for cafés, from The Base, a UAE manufacturer of drink ingredients.</description>",
    "<language>en</language>",
    `<atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />`,
    updated ? `<lastBuildDate>${rfc822(updated)}</lastBuildDate>` : "",
    ...newest.map(item),
    "</channel>",
    "</rss>",
    "",
  ].filter((line, index, all) => line !== "" || index === all.length - 1).join("\n");
}
