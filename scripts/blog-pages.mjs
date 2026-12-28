import fs from "node:fs";

// Mirrors src/data/blog.ts: drink posts fill the first blog pages and business articles the pages
// after them, 12 a page. The section comes from the topic unless src/data/blog-look.ts overrides it.
export function blogPageRoutes(posts, root = process.cwd()) {
  const source = fs.readFileSync(`${root}/src/data/blog-look.ts`, "utf8");
  const start = source.indexOf("SECTION_OVERRIDES");
  const overrides = Object.fromEntries(
    [...source.slice(start, source.indexOf("};", start)).matchAll(/"?([\w-]+)"?:\s*"(drinks|business)"/g)].map(([, uid, section]) => [uid, section]),
  );
  const sectionOf = (post) => overrides[post.uid] ?? (post.topic.id === "product" ? "drinks" : "business");
  const pagesOf = (section) => Math.ceil(posts.filter((post) => sectionOf(post) === section).length / 12);
  const count = Math.max(1, pagesOf("drinks")) + pagesOf("business");
  return Array.from({ length: count - 1 }, (_, index) => `/resources/blog/page/${index + 2}`);
}
