#!/usr/bin/env node
// Copy check on the built pages (run after `npm run build`): the brand is "The Base",
// British "flavour", no long dashes in visible text, and no requests to Tilda's CDN.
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
