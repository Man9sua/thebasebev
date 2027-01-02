import { BLOG_POSTS, type BlogPost } from "./blog";

// "Read next" under line and recipe pages: the newest articles about this line first, then the
// newest articles overall. New posts get links from many pages, which is what gets them crawled.
const NEWEST = [...BLOG_POSTS].sort((a, b) => b.published.localeCompare(a.published));

export function readAlsoPosts(line: string, limit = 3, skip?: string): BlogPost[] {
  const picked = NEWEST.filter((post) => post.path !== skip && post.products?.some((product) => product.slug === line)).slice(0, limit);
  for (const post of NEWEST) {
    if (picked.length >= limit) break;
    if (post.path !== skip && !picked.includes(post)) picked.push(post);
  }
  return picked;
}

