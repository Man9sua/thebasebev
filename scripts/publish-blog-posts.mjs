#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { blogPageRoutes } from "./blog-pages.mjs";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "content", "blog");
const DATA_PATH = path.join(ROOT, "src", "data", "blog-content.json");
const ROUTES_PATH = path.join(ROOT, "src", "data", "public-route-paths.json");
const IMAGE_DIR =path.join(ROOT, "public", "images", "blog");
const ORIGIN = "https://thebasebev.com";
const WORDS_PER_MINUTE = 200;
const CHECK_ONLY = process.argv.includes("--check");
const EDITORIAL_PUSH = process.argv.includes("--editorial");

const TOPICS = {
  supply: "Supply & logistics",
  compliance: "Compliance & certification",
  operations: "Café operations",
  economics: "Menu economics",
  product: "Product & formulation",
};

function parseFile(source, file) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!match) throw new Error(`${file}: missing front matter`);
  const meta = {};
  for (const line of match[1].split("\n")) {
    const pair = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (pair) meta[pair[1]] = pair[2].replace(/^["']|["']$/g, "").trim();
  }
  for (const key of ["title", "slug", "excerpt", "topic", "published", "cover"]) {
    if (!meta[key]) throw new Error(`${file}: front matter needs "${key}"`);
  }
  if (!TOPICS[meta.topic]) throw new Error(`${file}: unknown topic "${meta.topic}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.published)) throw new Error(`${file}: published must be YYYY-MM-DD`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`${file}: slug must be kebab-case`);
  if (meta.excerpt.length > 200) throw new Error(`${file}: excerpt is ${meta.excerpt.length} chars, keep it under 200`);
  if (meta.seoTitle && meta.seoTitle.length > 60) throw new Error(`${file}: seoTitle is ${meta.seoTitle.length} chars, keep it to 60`);
  if (meta.description && meta.description.length > 155) throw new Error(`${file}: description is ${meta.description.length} chars, keep it to 155`);
  return { meta, body: match[2].trim() };
}

function uidFor(slug) {
  return `tb${createHash("sha256").update(slug).digest("hex").slice(0, 8)}`;
}

function inline(text) {
  const parts = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) parts.push({ type: "text", text: text.slice(last, m.index) });
    if (m[1]) parts.push({ type: "link", text: m[1], href: m[2] });
    else if (m[3]) parts.push({ type: "text", text: m[3], strong: true });
    else parts.push({ type: "text", text: m[4], em: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ type: "text", text: text.slice(last) });
  return parts;
}

// A recipe card is written once, as a fenced block:
//   :::recipe Iced Hojicha Cheese Cream
//   Hojicha powder | 3 g
//   ### Cheese cream foam
//   Topping Cheese Cream | 50 g
//   :::
function recipeFrom(source, file) {
  const lines = source.split("\n").map((line) => line.trim()).filter(Boolean);
  const title = lines.shift().replace(/^:::recipe\s*/, "").trim();
  if (lines.pop() !== ":::") throw new Error(`${file}: close the recipe card with :::`);
  const sections = [{ title, rows: [] }];
  for (const line of lines) {
    const sub = /^#{2,4}\s+(.+)$/.exec(line);
    if (sub) { sections.push({ title: sub[1].trim(), rows: [] }); continue; }
    const row = /^(.+?)\s*\|\s*(.+)$/.exec(line);
    if (!row) throw new Error(`${file}: recipe line "${line}" needs "name | amount"`);
    sections.at(-1).rows.push({ name: row[1].trim(), amount: row[2].trim() });
  }
  if (!title || sections.some((section) => !section.rows.length)) throw new Error(`${file}: recipe card "${title}" is empty`);
  return { type: "recipe", title, sections };
}

async function blocksFrom(markdown, slug, file) {
  const blocks = [];
  let index = 0;
  const chunks = [];
  for (const part of markdown.split(/(^:::recipe[^\n]*\n[\s\S]*?^:::\s*$)/m)) {
    if (part.startsWith(":::recipe")) chunks.push(part);
    else chunks.push(...part.split(/\n{2,}/));
  }
  for (const chunk of chunks) {
    if (chunk.startsWith(":::recipe")) {
      blocks.push(recipeFrom(chunk, file));
      continue;
    }
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!lines.length) continue;
    const heading = /^(#{2,4})\s+(.+)$/.exec(lines[0]);
    const image = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(lines[0]);
    if (heading && lines.length === 1) {
      blocks.push({ type: "heading", level: heading[1].length, content: inline(heading[2]) });
    } else if (image) {
      blocks.push({ type: "image", ...(await storeImage(image[2], `${slug}-${++index}`, file)), alt: image[1] });
    } else if (lines.length >= 3 && lines.every((line) => /^\|.*\|$/.test(line)) && /^\|(\s*:?-{3,}:?\s*\|)+$/.test(lines[1])) {
      // A Markdown table: header row, the --- row, then the data rows.
      const cells = (line) => line.slice(1, -1).split("|").map((cell) => inline(cell.trim()));
      blocks.push({ type: "table", head: cells(lines[0]), rows: lines.slice(2).map(cells) });
    } else if (lines.every((line) => /^[-*]\s+/.test(line))) {
      blocks.push({ type: "list", ordered: false, items: lines.map((line) => inline(line.replace(/^[-*]\s+/, ""))) });
    } else if (lines.every((line) => /^\d+\.\s+/.test(line))) {
      blocks.push({ type: "list", ordered: true, items: lines.map((line) => inline(line.replace(/^\d+\.\s+/, ""))) });
    } else if (heading) {
      throw new Error(`${file}: put a blank line after the heading "${heading[2]}"`);
    } else {
      blocks.push({ type: "paragraph", content: inline(lines.join(" ")) });
    }
  }
  return blocks;
}

function blockText(block) {
  if (block.type === "list") return block.items.map((item) => item.map((part) => part.text).join("")).join("\n");
  if (block.type === "image" || block.type === "video") return "";
  if (block.type === "table") return [block.head, ...block.rows].map((row) => row.map((cell) => cell.map((part) => part.text).join("")).join(" | ")).join("\n");
  if (block.type === "recipe") {
    return block.sections.map((section) => [section.title, ...section.rows.map((row) => `${row.name} ${row.amount}`)].join("\n")).join("\n");
  }
  return block.content.map((part) => part.text).join("");
}

async function storeImage(source, name, file) {
  if (EDITORIAL_PUSH && !/^(?:\/images\/|images\/)(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|avif)$/i.test(source)) {
    throw new Error(`${file}: use a picture in /images/ or content/blog/images/`);
  }
  if (source.startsWith("/images/")) {
    const local = path.join(ROOT, "public", source);
    if (!existsSync(local)) throw new Error(`${file}: ${source} not found in public/`);
    const { width, height } = await sharp(local).metadata();
    return { src: source, width, height };
  }
  const input = path.resolve(path.dirname(path.join(SOURCE_DIR, file)), source);
  if (!existsSync(input)) throw new Error(`${file}: image ${source} not found`);
  const fileName = `${name}.webp`;
  // Keep the photo's own proportions (4:5, 3:4): only the width is set, never a crop.
  const encoded = await sharp(input).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const { width, height } = await sharp(encoded).metadata();
  if (!CHECK_ONLY) {
    await mkdir(IMAGE_DIR, { recursive: true });
    await writeFile(path.join(IMAGE_DIR, fileName), encoded);
  }
  return { src: `/images/blog/${fileName}`, width, height };
}

// Blog index card: the cover cropped to 4:5 at 600 px wide.
async function storeCard(cover, slug) {
  const input = cover.src.startsWith("/images/blog/") && !existsSync(path.join(ROOT, "public", cover.src))
    ? null
    : path.join(ROOT, "public", cover.src);
  const fileName = `${slug}-card.webp`;
  if (!CHECK_ONLY && input) {
    await mkdir(IMAGE_DIR, { recursive: true });
    const encoded = await sharp(input).resize({ width: 600, height: 750, fit: "cover", position: "centre" }).webp({ quality: 78 }).toBuffer();
    await writeFile(path.join(IMAGE_DIR, fileName), encoded);
  }
  return { src: `/images/blog/${fileName}`, width: 600, height: 750 };
}

// "products: colour-collection/Hojicha, topping/Classic Cheese Cream"
function productsFrom(value, file) {
  if (!value) return [];
  return value.split(",").map((entry) => {
    const [slug, ...flavor] = entry.trim().split("/");
    if (!/^[a-z0-9-]+$/.test(slug ?? "") || !flavor.length) throw new Error(`${file}: products entry "${entry}" needs "line/Flavour"`);
    return { slug, flavor: flavor.join("/").trim() };
  });
}

// The FAQ section: "## FAQ", then "### question" headings, each followed by its answer.
function faqFrom(blocks) {
  const start = blocks.findIndex((block) => block.type === "heading" && block.level === 2 && /^faq$/i.test(blockText(block).trim()));
  if (start < 0) return [];
  const items = [];
  for (const block of blocks.slice(start + 1)) {
    if (block.type === "heading" && block.level <= 2) break;
    if (block.type === "heading" && block.level === 3) items.push({ q: blockText(block), a: "" });
    else if (items.length && block.type === "paragraph" && !items.at(-1).a) items.at(-1).a = blockText(block);
  }
  return items.filter((item) => item.q && item.a);
}

const data = JSON.parse(await readFile(DATA_PATH, "utf8"));
const files = (await readdir(SOURCE_DIR)).filter((name) => name.endsWith(".md")).sort();
const report = [];
const sourceUids = new Set();

for (const file of files) {
  const { meta, body } = parseFile(await readFile(path.join(SOURCE_DIR, file), "utf8"), file);
  const uid = meta.uid || uidFor(meta.slug);
  const postPath = `/tpost/${uid}-${meta.slug}`;
  if (!/^[a-zA-Z0-9-]+$/.test(uid) || sourceUids.has(uid) ||
      data.posts.some((post) => post.uid === uid && post.path !== postPath)) {
    throw new Error(`${file}: duplicate or conflicting article identifier`);
  }
  sourceUids.add(uid);
  const canonical = `${ORIGIN}${postPath}`;
  const blocks = await blocksFrom(body, meta.slug, file);
  const bodyText = blocks.map(blockText).filter(Boolean).join("\n\n").replace(/[ \t]+/g, " ").trim();
  const cover = { ...(await storeImage(meta.cover, meta.slug, file)), alt: meta.coverAlt || meta.title };
  if (meta.modified && !/^\d{4}-\d{2}-\d{2}$/.test(meta.modified)) throw new Error(`${file}: modified must be YYYY-MM-DD`);
  const recipes = blocks.filter((block) => block.type === "recipe");
  const recipe = recipes.length ? {
    yield: meta.recipeYield || "1 drink",
    prepTime: meta.prepTime || "PT5M",
    steps: (blocks.slice(blocks.indexOf(recipes[0])).find((block) => block.type === "list" && block.ordered)?.items ?? [])
      .map((item) => item.map((part) => part.text).join("")),
  } : undefined;
  const words = bodyText.split(/\s+/).filter(Boolean).length;

  const post = {
    uid,
    path: postPath,
    sourceUrl: canonical,
    title: meta.title,
    excerpt: meta.excerpt,
    published: meta.published,
    ...(meta.modified && { modified: meta.modified }),
    topic: { id: meta.topic, label: TOPICS[meta.topic] },
    cover,
    card: await storeCard(cover, meta.slug),
    tags: (meta.tags || "").split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean),
    body: blocks,
    products: productsFrom(meta.products, file),
    ...(recipe && { recipe }),
    faq: faqFrom(blocks),
    bodyText,
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    sourceStatus: 200,
    sourceRobots: "index, follow",
    sourceTextHash: createHash("sha256").update(bodyText).digest("hex"),
    seo: {
      title: meta.seoTitle || meta.title,
      description: meta.description || meta.excerpt,
      canonical,
      openGraphTitle: meta.seoTitle || meta.title,
      openGraphDescription: meta.description || meta.excerpt,
      openGraphImage: `${ORIGIN}${cover.src}`,
    },
  };

  const existing = data.posts.findIndex((entry) => entry.uid === uid);
  if (existing >= 0) data.posts[existing] = post;
  else data.posts.push(post);
  report.push(`${existing >= 0 ? "updated" : "added  "} ${postPath} (${words} words)`);
}

// Older posts imported from the previous site get their index card too.
for (const post of data.posts) {
  if (!post.card && post.cover) post.card = await storeCard(post.cover, post.path.replace(/^\/tpost\//, ""));
}

data.posts = data.posts
  .map((post, order) => ({ post, order }))
  .sort((a, b) => b.post.published.localeCompare(a.post.published) || a.order - b.order)
  .map(({ post }) => post);

const paths = new Set(data.posts.map((post) => post.path));
if (paths.size !== data.posts.length) throw new Error("Two posts share a path");

// Posts are stored under /tpost/<uid>-<slug> and served at /blog/<slug>
// (src/lib/post-paths.ts). The route list holds the public path.
const publicPaths = new Set(data.posts.map((post) => `/blog/${post.path.replace(/^\/tpost\/[a-z0-9]+-/i, "").toLowerCase()}`));
if (publicPaths.size !== data.posts.length) throw new Error("Two posts share a slug");
paths.clear();
for (const publicRoute of publicPaths) paths.add(publicRoute);

const routes = JSON.parse(await readFile(ROUTES_PATH, "utf8"));
// The Blog index is split into crawlable pages of 12: /resources/blog/page/2 and on.
for (const page of blogPageRoutes(data.posts, ROOT)) paths.add(page);
for (const postPath of paths) {
  if (routes.includes(postPath)) continue;
  const at = routes.findIndex((route) => route > postPath);
  routes.splice(at < 0 ? routes.length : at, 0, postPath);
}

if (!CHECK_ONLY) {
  await writeFile(DATA_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await writeFile(ROUTES_PATH, `${JSON.stringify(routes, null, 4)}\n`, "utf8");
}
console.log(report.join("\n") || "No posts in content/blog.");
console.log(`${data.posts.length} posts in the Blog${CHECK_ONLY ? " (check only, nothing written)" : ""}.`);
