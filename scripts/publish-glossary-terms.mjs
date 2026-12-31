// Publishes glossary terms written as Markdown in content/glossary/ into the glossary data files,
// the way scripts/publish-blog-posts.mjs publishes blog posts.
//
//   node scripts/publish-glossary-terms.mjs          writes the data files
//   node scripts/publish-glossary-terms.mjs --check  validates only
//
// Each source file:
//
//   ---
//   title: Matcha Powder                 (max 60 characters)
//   slug: matcha-powder                  (kebab-case; the public URL is /glossary/<slug>)
//   category: ingredients | tech | business
//   keyword: matcha powder               (the Semrush keyword the term answers)
//   volume: 4400                         (UAE searches a month, optional)
//   published: 2026-12-31
//   excerpt: one or two sentences        (the answer a searcher reads first)
//   description: max 155 characters      (the search snippet; defaults to the excerpt)
//   product: /matcha | Matcha powder     (one product page, with the link words)
//   links:                               (further reads, optional)
//   - /blog/what-is-matcha | What Is Matcha
//   related: culinary-matcha, matcha-grade
//   ---
//   Body paragraphs.
//
//   ## FAQ
//   ### Question
//   Answer.
//
// Output: src/data/glossary-content.json (entries, same shape as the Tilda import) and
// src/data/glossary-extras.generated.json (answer, product, links, questions, related per slug).
// The route list gets /glossary/<slug>.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SOURCE_DIR = path.join(ROOT, "content", "glossary");
const DATA_PATH = path.join(ROOT, "src", "data", "glossary-content.json");
const EXTRAS_PATH = path.join(ROOT, "src", "data", "glossary-extras.generated.json");
const ROUTES_PATH = path.join(ROOT, "src", "data", "public-route-paths.json");
const RETIRED = JSON.parse(await readFile(path.join(ROOT, "src", "data", "retired-routes.json"), "utf8"));
const CHECK_ONLY = process.argv.includes("--check");
const CATEGORIES = new Set(["ingredients", "tech", "business"]);
const BANNED = /\b(elevate|perfect|crafted|indulge|game-changer|unlock|delve|seamless|boost|ultimate)\b/i;
const CLAIMS = /no moq|no minimum order|500 kg minimum|sunset yellow|\bE110\b/i;

function uidFor(slug) {
  return `tg${createHash("sha256").update(slug).digest("hex").slice(0, 8)}`;
}

function parseFrontmatter(text, file) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const meta = {};
  let listKey = null;
  for (const line of match[1].split("\n")) {
    if (/^- /.test(line) && listKey) { meta[listKey].push(line.slice(2).trim()); continue; }
    const kv = /^([a-zA-Z]+):\s?(.*)$/.exec(line);
    if (!kv) throw new Error(`${file}: bad frontmatter line "${line}"`);
    const [, key, value] = kv;
    if (value.trim() === "" || value.trim() === "[]") { meta[key] = []; listKey = key; continue; }
    meta[key] = value.trim();
    listKey = null;
  }
  return { meta, body: match[2].trim() };
}

function parseLink(value, file) {
  const [href, label] = value.split(" | ").map((part) => part.trim());
  if (!href || !label || !href.startsWith("/")) throw new Error(`${file}: link must be "/path | words", got "${value}"`);
  return [href, label];
}

function parseBody(body, file) {
  const [text, faq = ""] = body.split(/\n## FAQ\n/);
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (paragraphs.length < 1) throw new Error(`${file}: body needs at least one paragraph`);
  if (paragraphs.some((p) => /^#/.test(p))) throw new Error(`${file}: headings in the body are not supported; use ## FAQ only`);
  const questions = [];
  for (const block of faq.split(/\n(?=### )/)) {
    const q = /^### (.+)\n+([\s\S]+)$/.exec(block.trim());
    if (!q) continue;
    questions.push({ q: q[1].trim(), a: q[2].replace(/\s+/g, " ").trim() });
  }
  if (questions.length < 2 || questions.length > 3) throw new Error(`${file}: FAQ needs 2 or 3 questions, has ${questions.length}`);
  return { paragraphs, questions };
}

const files = (await readdir(SOURCE_DIR).catch(() => [])).filter((name) => name.endsWith(".md")).sort();
const data = JSON.parse(await readFile(DATA_PATH, "utf8"));
const existingBySlug = new Map(data.entries.map((entry) => [entry.path.replace(/^\/tpost\/[a-z0-9]+-/i, "").toLowerCase(), entry]));
const generatedUids = new Set(data.entries.filter((entry) => entry.uid.startsWith("tg")).map((entry) => entry.uid));
const extras = {};
const report = [];
const published = [];

for (const file of files) {
  const { meta, body } = parseFrontmatter(await readFile(path.join(SOURCE_DIR, file), "utf8"), file);
  for (const key of ["title", "slug", "category", "published", "excerpt", "product"]) {
    if (!meta[key] || Array.isArray(meta[key])) throw new Error(`${file}: frontmatter needs ${key}`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)) throw new Error(`${file}: slug must be kebab-case`);
  // A term with the search words of a product page takes the visits from that page. Such terms were removed on 31 Dec 2026.
  if (RETIRED[`/glossary/${meta.slug}`]) throw new Error(`${file}: this term was removed, its address leads to ${RETIRED[`/glossary/${meta.slug}`]}`);
  if (file !== `${meta.slug}.md`) throw new Error(`${file}: file name must match the slug`);
  if (!CATEGORIES.has(meta.category)) throw new Error(`${file}: category must be ingredients, tech or business`);
  if (meta.title.length > 60) throw new Error(`${file}: title is ${meta.title.length} chars, keep it to 60`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.published)) throw new Error(`${file}: published must be YYYY-MM-DD`);
  const description = meta.description || meta.excerpt;
  if (description.length > 155) throw new Error(`${file}: description is ${description.length} chars, keep it to 155`);
  const { paragraphs, questions } = parseBody(body, file);
  const everything = [meta.title, meta.excerpt, ...paragraphs, ...questions.flatMap(({ q, a }) => [q, a])].join(" ");
  if (BANNED.test(everything)) throw new Error(`${file}: banned word "${BANNED.exec(everything)[0]}"`);
  if (CLAIMS.test(everything)) throw new Error(`${file}: banned claim "${CLAIMS.exec(everything)[0]}"`);
  if (/[—–]/.test(everything)) throw new Error(`${file}: long dash`);
  if (/\bTHE BASE\b/.test(everything)) throw new Error(`${file}: the brand is written "The Base"`);

  const previous = existingBySlug.get(meta.slug);
  if (previous && !previous.uid.startsWith("tg")) throw new Error(`${file}: slug "${meta.slug}" belongs to an imported term; pick another slug`);
  const uid = previous?.uid ?? uidFor(meta.slug);
  const termPath = `/tpost/${uid}-${meta.slug}`;
  const bodyText = paragraphs.join("\n\n");
  const seoTitle = `${meta.title}: What It Is and How Cafés Use It | The Base`;
  const entry = {
    uid,
    path: termPath,
    sourceUrl: `https://thebasebev.com/glossary/${meta.slug}`,
    title: meta.title,
    category: meta.category,
    published: meta.published,
    excerpt: meta.excerpt,
    body: paragraphs.map((text) => ({ type: "paragraph", content: [{ type: "text", text }] })),
    bodyText,
    contentStatus: "published",
    sourceStatus: 200,
    sourceRobots: "index, follow",
    sourceTextHash: createHash("sha256").update(bodyText, "utf8").digest("hex"),
    seo: {
      title: seoTitle,
      description,
      canonical: `https://thebasebev.com/glossary/${meta.slug}`,
      openGraphTitle: seoTitle,
      openGraphDescription: description,
      sourceTitle: meta.title,
    },
    keyword: meta.keyword || undefined,
    volume: meta.volume ? Number(meta.volume) : undefined,
  };
  const [productHref, productLabel] = parseLink(meta.product, file);
  extras[meta.slug] = {
    title: seoTitle,
    description,
    answer: meta.excerpt,
    product: { href: productHref, label: productLabel },
    links: (Array.isArray(meta.links) ? meta.links : []).map((value) => parseLink(value, file)),
    questions,
    related: (meta.related || "").split(",").map((value) => value.trim()).filter(Boolean),
  };
  published.push(entry);
  generatedUids.add(uid);
  report.push(`${previous ? "updated" : "added"} /glossary/${meta.slug} (${bodyText.split(/\s+/).length} words)`);
}

// Imported terms stay as they are; generated terms are replaced by the current sources.
const kept = data.entries.filter((entry) => !entry.uid.startsWith("tg"));
const titles = new Set(kept.map((entry) => entry.title.toLowerCase()));
for (const entry of published) {
  if (titles.has(entry.title.toLowerCase())) throw new Error(`Duplicate glossary title: ${entry.title}`);
  titles.add(entry.title.toLowerCase());
}
data.entries = [...kept, ...published];
data.source = { ...data.source, total: data.entries.length, generatedTotal: published.length };

const allSlugs = new Set(data.entries.map((entry) => entry.path.replace(/^\/tpost\/[a-z0-9]+-/i, "").toLowerCase()));
for (const [slug, extra] of Object.entries(extras)) {
  const unknown = extra.related.filter((related) => !allSlugs.has(related));
  if (unknown.length) throw new Error(`/glossary/${slug}: related terms not found: ${unknown.join(", ")}`);
}

const routes = JSON.parse(await readFile(ROUTES_PATH, "utf8"));
for (const slug of allSlugs) {
  const route = `/glossary/${slug}`;
  if (routes.includes(route)) continue;
  const at = routes.findIndex((candidate) => candidate > route);
  routes.splice(at < 0 ? routes.length : at, 0, route);
}

if (!CHECK_ONLY) {
  await writeFile(DATA_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await writeFile(EXTRAS_PATH, `${JSON.stringify(extras, null, 2)}\n`, "utf8");
  await writeFile(ROUTES_PATH, `${JSON.stringify(routes, null, 4)}\n`, "utf8");
}
console.log(report.join("\n") || "No terms in content/glossary.");
console.log(`${data.entries.length} terms in the Glossary (${published.length} from content/glossary)${CHECK_ONLY ? " (check only, nothing written)" : ""}.`);
