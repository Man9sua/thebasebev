import fs from "node:fs";
import { readMarketRoutes, readSkuRoutes } from "./sku-routes.mjs";
import { readRecipeRoutes } from "./recipe-routes.mjs";
import { readNativeRoutes } from "./native-routes.mjs";

const baseUrl = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const targetUrl = new URL(baseUrl);
const workerTarget = targetUrl.hostname.endsWith(".workers.dev");
const productionTarget = ["thebasebev.com", "www.thebasebev.com"].includes(
  targetUrl.hostname.toLowerCase(),
);
const glossaryContent = JSON.parse(fs.readFileSync("src/data/glossary-content.json", "utf8"));
const blogContent = JSON.parse(fs.readFileSync("src/data/blog-content.json", "utf8"));
const retiredLegacyRedirects = JSON.parse(fs.readFileSync("src/data/legacy-route-redirects.json", "utf8"));
const publicPath = (route) => route === "/" ? "/ae" : `/ae${route}`;
const publicRoutePaths = JSON.parse(fs.readFileSync("src/data/public-route-paths.json", "utf8"));
const nativeRoutes = readNativeRoutes();
// The Blog index is paged by 12 inside each section: drinks fill the first pages and business
// articles the pages after them. Two part pages make one page more than a plain division gives,
// so the count is read from the sitemap below and checked there: pages 2 to N with no gap.
const blogIndexPagesAtLeast = Math.max(0, Math.ceil(blogContent.posts.length / 12) - 1);
const skuPageCount = readSkuRoutes().filter(({ listable }) => listable).length;
// Markets built as their own site repeat the UAE pages they have a version of under their own
// prefix, so the sitemap carries one copy per market, not one in total.
const selfRenderedMarkets = JSON.parse(fs.readFileSync("src/data/self-rendered-markets.json", "utf8"));
const expectedUaeSitemapUrls = 28  + nativeRoutes.length + glossaryContent.entries.length + blogContent.posts.length + skuPageCount + readRecipeRoutes().length;
// The Arabic section for Saudi Arabia has pages of its own, not a copy of the English tree.
const arabicPageCount = JSON.parse(fs.readFileSync("src/data/arabic-pages.json", "utf8")).length;
const translated = JSON.parse(fs.readFileSync("src/data/translated-pages.json", "utf8"));
const translatedPageCount = translated.codes.length * (translated.pages.length + translated.lines.length);
// Product pages written in Arabic only (src/data/ar-sku.ts), one URL each under /ae/ar.
const arabicSkuCount = JSON.parse(fs.readFileSync("src/data/arabic-sku-routes.json", "utf8")).length;
// A country lists only what it has in its own version: the pages and product lines written for it
// and the products of those lines. Everything else is listed once, under /ae.
const ownSitemapUrls = readMarketRoutes().length;
const expectedSitemapUrls = expectedUaeSitemapUrls + selfRenderedMarkets.length * ownSitemapUrls + arabicPageCount + translatedPageCount + arabicSkuCount;

const publicRoutes = [
  "/",
  "/main",
  "/contacts",
  "/about-us",
  "/resources",
  "/distributors",
  "/resources/blog",
  "/private-labeling",
  "/sitemap",
  "/resources/glossary",
  "/resources/tools",
  "/rnd",
  "/raf-coffee",
  "/cream-latte",
  "/chai-latte",
  "/milkshake",
  "/frappe",
  "/iced-tea",
  "/cordial",
  "/cold-foam",
  "/matcha",
  "/chocolate",
  "/sugar-syrup",
  "/vending",
  "/jam",
  "/garnish",
  "/sugar-free",
  "/tea",
  "/shop",
  "/thank-you-order",
  "/terms",
  "/privacy",
  "/thank-you-form",
  "/retail",
  "/knowledge-recipes",
  "/not-found",
  ...nativeRoutes,
].map(publicPath);

const redirects = new Map([
  ...publicRoutePaths.map((route) => [route, publicPath(route)]),
  ...retiredLegacyRedirects.map(({ source, destination }) => [source, publicPath(destination)]),
  ["/page65953477.html", publicPath("/")],
  ["/page65953593.html", publicPath("/")],
  ["/raf-cofeee", publicPath("/raf-coffee")],
  ["/raf-cofee", publicPath("/raf-coffee")],
  ["/functional-wellness", publicPath("/shop")],
  ["/catalog", "/ae/shop"],
  ["/ae/catalog", "/ae/shop"],
  ["/sa/catalog", "/sa/shop"],
  ["/cabinet", publicPath("/")],
  ["/wholesale-strategy", "/ae/distributors"],
  ["/ae/wholesale-strategy", "/ae/distributors"],
  ["/sa/wholesale-strategy", "/sa/distributors"],
  [
    "/tpost/vb9gvbp5m1-the-unmanned-cafe-is-already-here-its-we",
    publicPath("/blog/unmanned-cafs-have-one-weak-link-ingredi"),
  ],
  [
    "/tpost/gflfp1fx41-why-matcha-belongs-on-your-menu-the-numb",
    publicPath("/blog/the-numbers-behind-matchas-green-rush"),
  ],
  [
    "/tpost/eljzud0n91-karak-and-masala-are-different-builds-on",
    publicPath("/blog/one-sku-two-builds-30-seconds"),
  ],
  ["/tpost/je9sca5h71-brix", publicPath("/glossary/brix")],
  ["/ae/tpost/je9sca5h71-brix", publicPath("/glossary/brix")],
]);

const failures = [];

for (const route of publicRoutes) {
  const response = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
  const html = await response.text();
  if (response.status !== 200) failures.push(`${route}: expected 200, received ${response.status}`);
  if (!/<html[^>]+lang=["']en["']/i.test(html)) failures.push(`${route}: missing static lang=en`);
  if (!/<title[^>]*>[^<]+<\/title>/i.test(html)) failures.push(`${route}: missing title`);
  if (route !== "/ae/knowledge-recipes" && !/<h1\b/i.test(html)) {
    failures.push(`${route}: missing crawler-visible H1`);
  }
  if (route === "/ae" && (workerTarget || productionTarget)) {
    const expectedHeaders = new Map([
      ["x-content-type-options", "nosniff"],
      ["referrer-policy", "strict-origin-when-cross-origin"],
      ["permissions-policy", "camera=(), microphone=(), geolocation=()"],
      ["x-frame-options", "SAMEORIGIN"],
    ]);
    for (const [name, expected] of expectedHeaders) {
      if (response.headers.get(name) !== expected) {
        failures.push(`/: expected ${name}: ${expected}`);
      }
    }
    // Report-only, so a missing origin costs a report and not a broken page;
    // a missing header costs us the reports themselves, silently.
    const csp = response.headers.get("content-security-policy-report-only") ?? "";
    for (const directive of ["default-src 'self'", "object-src 'none'", "report-uri /api/csp-report"]) {
      if (!csp.includes(directive)) {
        failures.push(`/: content-security-policy-report-only is missing ${directive}`);
      }
    }

    const xRobots = response.headers.get("x-robots-tag") ?? "";
    if (workerTarget && !/noindex/i.test(xRobots)) {
      failures.push("/: workers.dev preview is missing X-Robots-Tag noindex");
    }
    if (productionTarget && /noindex/i.test(xRobots)) {
      failures.push("/: production hostname unexpectedly returns X-Robots-Tag noindex");
    }
  }
}

for (const [route, destination] of redirects) {
  const response = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
  const location = response.headers.get("location");
  const actualPath = location ? new URL(location, baseUrl).pathname : "";
  if (response.status !== 301 || actualPath !== destination) {
    failures.push(`${route}: expected 301 to ${destination}, received ${response.status} to ${location}`);
  }
}

const robots = await fetch(`${baseUrl}/robots.txt`);
const robotsText = await robots.text();
if (robots.status !== 200 || !robotsText.includes("Allow: /") || !robotsText.includes("/sitemap.xml")) {
  failures.push("/robots.txt: invalid response");
}

const sitemap = await fetch(`${baseUrl}/sitemap.xml`);
const sitemapText = await sitemap.text();
const sitemapUrls = sitemapText.match(/<loc>/g)?.length ?? 0;
if (!sitemapText.includes("<loc>https://thebasebev.com/ae/shop</loc>") || sitemapText.includes("/catalog</loc>")) {
  failures.push("/sitemap.xml: expected the canonical shop URL and no retired catalogue URL");
}
const blogIndexPages = [...sitemapText.matchAll(/<loc>https:\/\/thebasebev\.com\/ae\/resources\/blog\/page\/(\d+)<\/loc>/g)]
  .map((match) => Number(match[1]))
  .sort((a, b) => a - b);
if (
  blogIndexPages.length < blogIndexPagesAtLeast ||
  blogIndexPages.length > blogIndexPagesAtLeast + 1 ||
  blogIndexPages.some((page, index) => page !== index + 2)
) {
  failures.push(`/sitemap.xml: expected Blog pages 2 to ${blogIndexPagesAtLeast + 1} or ${blogIndexPagesAtLeast + 2} with no gap, received ${blogIndexPages.join(", ")}`);
}
if (sitemap.status !== 200 || sitemapUrls !== expectedSitemapUrls + blogIndexPages.length) {
  failures.push(`/sitemap.xml: expected ${expectedSitemapUrls + blogIndexPages.length} URLs, received ${sitemapUrls}`);
}

const missing = await fetch(`${baseUrl}/this-route-must-not-exist`, { redirect: "manual" });
const missingHtml = await missing.text();
if (missing.status !== 404 || !/Error 404|Page not found/i.test(missingHtml)) {
  failures.push(`/this-route-must-not-exist: branded 404 check failed (${missing.status})`);
}

const health = await fetch(`${baseUrl}/api/health`);
const healthBody = await health.json().catch(() => null);
if (
  health.status !== 200 ||
  healthBody?.status !== "ok" ||
  !/no-store/i.test(health.headers.get("cache-control") ?? "")
) {
  failures.push(`/api/health: expected safe 200 no-store response`);
}

const lead = await fetch(`${baseUrl}/api/leads`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({}),
});
if (lead.status !== 400) failures.push(`/api/leads: expected safe validation 400, received ${lead.status}`);
if ((workerTarget || productionTarget) && !/no-store/i.test(lead.headers.get("cache-control") ?? "")) {
  failures.push("/api/leads: expected no-store response on Worker target");
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`HTTP smoke passed: ${publicRoutes.length} routes, ${redirects.size} redirects, SEO endpoints, branded 404, deployment headers, health, and non-delivering lead API validation.`);
}
