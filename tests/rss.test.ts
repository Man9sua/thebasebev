import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { BLOG_POSTS, blogRecipeRedirect } from "../src/data/blog";
import { buildRss, RSS_MAX_ITEMS } from "../src/lib/rss";

// Found by testing on 25 Dec 2026: /rss.xml, which every page links to from its
// head, was the export of the old site builder. All 37 of its addresses
// redirected, and it listed "Blank page" and the thank-you pages but no article.
const feed = buildRss(BLOG_POSTS);
const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
const field = (item: string, name: string) => new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(item)?.[1] ?? "";

test("the feed is the newest blog posts, newest first", () => {
  assert.equal(items.length, Math.min(BLOG_POSTS.length, RSS_MAX_ITEMS));
  const days = items.map((item) => new Date(field(item, "pubDate")).getTime());
  assert.ok(days.every((day) => Number.isFinite(day)), "every pubDate is a date a reader can parse");
  assert.deepEqual(days, [...days].sort((a, b) => b - a));
  const newest = [...BLOG_POSTS].sort((a, b) => b.published.localeCompare(a.published))[0];
  assert.equal(new Date(field(items[0], "pubDate")).toISOString().slice(0, 10), newest.published.slice(0, 10));
});

test("every address in the feed is a live article, not one that moved", () => {
  const live = new Set(BLOG_POSTS.map((post) => `https://thebasebev.com/ae${post.path}`));
  for (const item of items) {
    const link = field(item, "link");
    assert.ok(live.has(link), link);
    assert.equal(field(item, "guid"), link);
    assert.equal(blogRecipeRedirect(link.replace("https://thebasebev.com/ae", "")), undefined, `${link} redirects to a recipe`);
    assert.ok(field(item, "title").length > 0);
  }
  assert.doesNotMatch(feed, /page\d+\.html|thank-you|Blank page|Tilda/i);
});

test("the feed is XML a reader accepts", () => {
  assert.ok(feed.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"'));
  assert.ok(feed.endsWith("</rss>\n"));
  // No bare ampersand or angle bracket inside text: titles such as "Cookies & Cream" must be escaped.
  const text = feed.replace(/<[^>]+>/g, "");
  assert.doesNotMatch(text, /&(?!amp;|lt;|gt;|quot;|apos;)/);
  assert.doesNotMatch(text, /[<>]/);
  for (const tag of ["channel", "item", "title", "link", "guid", "pubDate", "description", "category"]) {
    assert.equal((feed.match(new RegExp(`<${tag}[ >]`, "g")) ?? []).length, (feed.match(new RegExp(`</${tag}>`, "g")) ?? []).length, `<${tag}> is closed as often as it is opened`);
  }
  assert.match(feed, /<atom:link href="https:\/\/thebasebev\.com\/rss\.xml" rel="self" type="application\/rss\+xml" \/>/);
  const escaped = buildRss([{ path: "/blog/a-b", title: "Cookies & Cream <new>", excerpt: 'Say "hi"', published: "2026-12-01", topic: { id: "t", label: "R&D" }, cover: null }]);
  assert.match(escaped, /<title>Cookies &amp; Cream &lt;new&gt;<\/title>/);
  assert.match(escaped, /<category>R&amp;D<\/category>/);
});

test("the old export is gone and the deploy copies the new feed", () => {
  assert.equal(fs.existsSync("public/rss.xml"), false, "a file in public would win over the route and freeze the feed again");
  assert.match(fs.readFileSync("scripts/prepare-static-fast-path.mjs", "utf8"), /rss\.xml\.body/);
});
