#!/usr/bin/env node
// Copy check on the built pages (run after `npm run build`): the brand is "The Base",
// British "flavour", no long dashes in visible text, no requests to Tilda's CDN, and one
// FAQPage block a page that names every question the page shows.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.argv[2] ?? ".next/server/app";
// Proper names of outside sources keep their own spelling.
const ALLOWED = [/Imbibe 2027 Flavor Forecast/g];
// Internal, noindex Tilda leftovers that are not part of the public copy.
const SKIP = new Set(["main.html"]);

const RULES = [
  { name: '"the Base" (use "The Base")', test: /\bthe Base\b(?!64)/g },
  { name: '"flavor" (use "flavour")', test: /\b[Ff]lavor(?:s|ed|ing|less|ful)?\b|\bFLAVORS?\b/g },
  { name: "long dash", test: /—/g },
];

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(file);
    else if (entry.name.endsWith(".html") && !SKIP.has(path.relative(ROOT, file))) yield file;
  }
}

function visibleText(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, " ");
  return body
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
}

const decode = (text) => text
  .replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/\s+/g, " ").trim();

// Questions the page shows in its accordions, and the FAQPage blocks in its markup.
function faqProblem(html) {
  const shown = [...html.matchAll(/<span data-faq-question="[^"]*">([\s\S]*?)<\/span>/g)].map((match) => decode(match[1]));
  const blocks = [];
  const walk = (node) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === "object") { if (node["@type"] === "FAQPage") blocks.push(node); Object.values(node).forEach(walk); }
  };
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { walk(JSON.parse(json)); } catch { return "structured data that does not parse"; }
  }
  if (blocks.length > 1) return `${blocks.length} FAQPage blocks (one a page)`;
  if (!blocks.length) return null;
  const marked = new Set((blocks[0].mainEntity ?? []).map((item) => String(item.name).replace(/\s+/g, " ").trim()));
  const missing = shown.filter((question) => !marked.has(question));
  return missing.length ? `shown, but not in the FAQPage markup: ${missing.join(" | ")}` : null;
}

if (!fs.existsSync(ROOT)) {
  console.error(`No build output at ${ROOT}. Run npm run build first.`);
  process.exit(1);
}

const problems = [];
let pages = 0;
for (const file of htmlFiles(ROOT)) {
  pages += 1;
  const html = fs.readFileSync(file, "utf8");
  const page = "/" + path.relative(ROOT, file).replace(/\.html$/, "");
  if (/(?:src|href|content|srcset)=["'][^"']*tildacdn\.(?:com|one)/i.test(html)) problems.push(`${page}: tildacdn reference`);
  const faq = faqProblem(html);
  if (faq) problems.push(`${page}: ${faq}`);
  let text = visibleText(html);
  for (const allowed of ALLOWED) text = text.replace(allowed, "");
  for (const rule of RULES) {
    const match = rule.test.exec(text);
    rule.test.lastIndex = 0;
    if (match) problems.push(`${page}: ${rule.name}: …${text.slice(Math.max(0, match.index - 40), match.index + 40).trim()}…`);
  }
}

if (problems.length) {
  console.error(`Copy check failed on ${problems.length} place(s):\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`Copy check passed: ${pages} pages.`);
