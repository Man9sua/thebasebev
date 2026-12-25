import fs from "node:fs";
import path from "node:path";
import { documentLanguage, withDocumentLanguage } from "./document-language.mjs";

const projectRoot = process.cwd();
const sourceRoot = path.resolve(projectRoot, ".next/server/app");
const assetsRoot = path.resolve(projectRoot, ".open-next/assets");
const targetRoot = path.resolve(assetsRoot, "__static_pages");

if (!fs.existsSync(sourceRoot) || !fs.existsSync(assetsRoot)) {
  throw new Error("Run the Next.js/OpenNext build before preparing the static fast path.");
}
if (!targetRoot.startsWith(`${assetsRoot}${path.sep}`)) {
  throw new Error("Refusing to prepare static pages outside .open-next/assets.");
}

fs.rmSync(targetRoot, { recursive: true, force: true });
fs.mkdirSync(targetRoot, { recursive: true });

const copied = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(absolute);
      continue;
    }
    if (!entry.isFile() || ![".html", ".rsc"].includes(path.extname(entry.name))) continue;

    const relative = path.relative(sourceRoot, absolute);
    const destination = path.join(targetRoot, relative);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    const file = relative.replaceAll(path.sep, "/");
    if (documentLanguage(file)) fs.writeFileSync(destination, withDocumentLanguage(file, fs.readFileSync(absolute, "utf8")));
    else fs.copyFileSync(absolute, destination);
    copied.push(file);
  }
}

walk(sourceRoot);

for (const metadataFile of ["robots.txt.body", "sitemap.xml.body"]) {
  const source = path.join(sourceRoot, metadataFile);
  if (!fs.existsSync(source)) throw new Error(`Missing generated metadata body: ${metadataFile}`);
  const destinationName = metadataFile.replace(/\.body$/, "");
  fs.copyFileSync(source, path.join(targetRoot, destinationName));
  copied.push(destinationName);
}

// The Merchant Center feed is a static route handler; serve it as a plain asset at /feeds/google-ae.xml.
const feedSource = path.join(sourceRoot, "feeds/google-ae.xml.body");
if (!fs.existsSync(feedSource)) throw new Error("Missing generated feed body: feeds/google-ae.xml.body");
fs.mkdirSync(path.join(assetsRoot, "feeds"), { recursive: true });
fs.copyFileSync(feedSource, path.join(assetsRoot, "feeds/google-ae.xml"));

// The RSS feed is a static route handler too; every page links to /rss.xml from its head.
const rssSource = path.join(sourceRoot, "rss.xml.body");
if (!fs.existsSync(rssSource)) throw new Error("Missing generated feed body: rss.xml.body");
fs.copyFileSync(rssSource, path.join(assetsRoot, "rss.xml"));

for (const required of ["ae.html", "ae.rsc", "_not-found.html", "robots.txt", "sitemap.xml"]) {
  if (!copied.includes(required)) throw new Error(`Static fast path is missing ${required}.`);
}
if (copied.length < 100) {
  throw new Error(`Static fast path unexpectedly contains only ${copied.length} files.`);
}

const documents = copied.filter((file) => file.endsWith(".html"));
const orphans = documents.filter((file) => !copied.includes(file.replace(/\.html$/, ".rsc")));
if (orphans.length) {
  console.log(`No RSC payload for ${orphans.length} document(s): ${orphans.join(", ")}`);
}

const manifest = {
  generatedAt: new Date().toISOString(),
  files: copied.sort(),
};
fs.writeFileSync(path.join(targetRoot, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

console.log(`Static fast path prepared: ${copied.length} prerendered documents copied to .open-next/assets/__static_pages/.`);
