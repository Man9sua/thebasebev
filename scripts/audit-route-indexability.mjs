import fs from "node:fs";
import { blogPageRoutes as blogPageRoutesFor } from "./blog-pages.mjs";
import path from "node:path";
import { readNativeRoutes } from "./native-routes.mjs";
import { readMarketRoutes, readSkuRoutes } from "./sku-routes.mjs";
import { readRecipeRoutes } from "./recipe-routes.mjs";

const targetOrigin = (process.argv[2] ?? "https://the-base-staging.mansua.workers.dev").replace(/\/$/, "");
const reportPath = process.argv[3] ?? path.join(".audit-artifacts", "ROUTE_INDEXABILITY_AUDIT.md");
const siteSource = fs.readFileSync("src/lib/site-pages.ts", "utf8");
const nativeRoutes = readNativeRoutes(siteSource);
const nextConfig = fs.readFileSync("next.config.ts", "utf8");
const glossaryContent = JSON.parse(fs.readFileSync("src/data/glossary-content.json", "utf8"));
// Stored under /tpost/<uid>-<slug>, served at /glossary/<slug> and /blog/<slug> (src/lib/post-paths.ts).
const publicSlug = (value) => value.replace(/^\/tpost\/[a-z0-9]+-/i, "").toLowerCase();
const glossaryRoutes = glossaryContent.entries.map((entry) => `/glossary/${publicSlug(entry.path)}`);
const blogContent = JSON.parse(fs.readFileSync("src/data/blog-content.json", "utf8"));
const blogPageRoutes = blogPageRoutesFor(blogContent.posts);
const blogRoutes = [...blogContent.posts.map((post) => `/blog/${publicSlug(post.path)}`), ...blogPageRoutes];
const skuPages = readSkuRoutes();
const skuRoutes = skuPages.map(({ route }) => route);
const recipeRoutes = readRecipeRoutes();
const listableSkuRoutes = skuPages.filter(({ listable }) => listable).map(({ route }) => route);
const publicRoutePaths = JSON.parse(fs.readFileSync("src/data/public-route-paths.json", "utf8"));
const publicPath = (route) => route === "/" ? "/ae" : `/ae${route}`;

function block(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  if (startIndex < 0 || endIndex < 0) throw new Error(`Could not parse block ${start}`);
  return source.slice(startIndex + start.length, endIndex);
}

const friendlyBlock = block(siteSource, "const friendlyRoutes: RouteDefinition[] = [", "\n];");
const friendlyRoutes = [...friendlyBlock.matchAll(/\{ route: "([^"]+)", file: "([^"]+)", indexable: (true|false) \}/g)].map(
  (match) => ({ route: match[1], file: match[2], indexable: match[3] === "true" }),
);
const expectedPublicPaths = new Set([...friendlyRoutes.map(({ route }) => route), ...nativeRoutes, ...glossaryRoutes, ...blogRoutes, ...skuRoutes, ...recipeRoutes]);
if (expectedPublicPaths.size !== publicRoutePaths.length || publicRoutePaths.some((route) => !expectedPublicPaths.has(route))) {
  throw new Error("Public redirect manifest differs from generated site routes.");
}
const retiredLegacyRedirects = JSON.parse(fs.readFileSync("src/data/legacy-route-redirects.json", "utf8"));
const legacyPageRedirects = retiredLegacyRedirects.filter((entry) => entry.source.startsWith("/page"));
const productAliasRedirects = retiredLegacyRedirects.filter((entry) => entry.source.includes("/tproduct/"));
const configuredRedirectRows = [...nextConfig.matchAll(
  /\{\s*source:\s*"([^"]+)",\s*destination:\s*publicPath\("([^"]+)"\),\s*statusCode:\s*301,?\s*\}/g,
)].map(
  (match) => ({ route: match[1], destination: publicPath(match[2]) }),
);
const redirectRows = [
  ...publicRoutePaths.map((route) => ({ route, destination: publicPath(route) })),
  ...retiredLegacyRedirects.map((entry) => ({ route: entry.source, destination: publicPath(entry.destination) })),
  ...configuredRedirectRows,
];
const controlledRoutes = [
  ...friendlyRoutes.map((entry) => ({
    route: publicPath(entry.route),
    type: entry.indexable ? "public page" : "service/public compatibility page",
    expectedStatus: 200,
    indexable: entry.indexable,
    canonical: true,
    sitemap: entry.indexable,
    reason: entry.indexable
      ? `Canonical production page from ${entry.file}`
      : `Preserved non-indexable route from ${entry.file}`,
  })),
  ...nativeRoutes.map((route) => ({
    route: publicPath(route),
    type: "native public page",
    expectedStatus: 200,
    indexable: true,
    canonical: true,
    sitemap: true,
    reason: "Native page registered for public generation after the Tilda export",
  })),
  ...glossaryRoutes.map((route) => ({
    route: publicPath(route),
    type: "glossary article",
    expectedStatus: 200,
    indexable: true,
    canonical: true,
    sitemap: true,
    reason: "Published production Glossary article preserved at its canonical path",
  })),
  ...blogRoutes.map((route) => ({
    route: publicPath(route),
    type: "blog article",
    expectedStatus: 200,
    indexable: true,
    canonical: true,
    sitemap: true,
    reason: "Published production Blog article preserved at its canonical path",
  })),
  ...recipeRoutes.map((route) => ({
    route: publicPath(route),
    type: "recipe page",
    expectedStatus: 200,
    indexable: true,
    canonical: true,
    sitemap: true,
    reason: "Recipes section: list, line landing page or recipe",
  })),
  ...skuPages.map(({ route, listable }) => ({
    route: publicPath(route),
    type: "SKU page",
    expectedStatus: 200,
    indexable: listable,
    canonical: true,
    sitemap: listable,
    reason: listable ? "SKU page with the front pack shot" : "SKU page without the front pack shot; noindex until it is in",
  })),
  {
    route: "/checkout",
    type: "technical checkout page",
    expectedStatus: 200,
    indexable: false,
    canonical: true,
    sitemap: false,
    reason: "Cart review and Stripe Test handoff; intentionally excluded from search",
  },
  {
    route: "/_not-found",
    type: "technical 404 boundary",
    expectedStatus: 404,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "Framework/native error boundary",
  },
  {
    route: "/robots.txt",
    type: "technical SEO endpoint",
    expectedStatus: 200,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "Crawler policy endpoint, not a search result page",
  },
  {
    route: "/sitemap.xml",
    type: "technical SEO endpoint",
    expectedStatus: 200,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "Sitemap document, not a sitemap member",
  },
  {
    route: "/api/leads",
    type: "dynamic API",
    expectedStatus: 405,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "POST-only lead delivery boundary; GET is intentionally rejected",
  },
  {
    route: "/api/checkout/stripe",
    type: "dynamic API",
    expectedStatus: 405,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "POST-only Stripe Test checkout boundary; GET is intentionally rejected",
  },
  {
    route: "/api/checkout/stripe/session",
    type: "dynamic API",
    expectedStatus: 400,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "Read-only Stripe verification requires a valid session; a bare GET is rejected before contacting Stripe",
  },
  {
    route: "/api/stripe/webhook",
    type: "dynamic API",
    expectedStatus: 405,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "POST-only Stripe Test webhook boundary; GET is intentionally rejected",
  },
  {
    route: "/api/health",
    type: "dynamic API",
    expectedStatus: 200,
    indexable: false,
    canonical: false,
    sitemap: false,
    reason: "No-store deployment health probe",
  },
];

// 35 since /retail became a page of its own (it is counted with the native routes).
if (friendlyRoutes.length !== 35 || legacyPageRedirects.length !== 41 || productAliasRedirects.length !== 26) {
  throw new Error(
    `Unexpected route source counts: friendly=${friendlyRoutes.length}, legacyPages=${legacyPageRedirects.length}, productAliases=${productAliasRedirects.length}.`,
  );
}
const expectedControlledRoutes = 44 + nativeRoutes.length + glossaryRoutes.length + blogRoutes.length + skuRoutes.length + recipeRoutes.length;
if (controlledRoutes.length !== expectedControlledRoutes) {
  throw new Error(
    `Expected ${expectedControlledRoutes} controlled routes, received ${controlledRoutes.length}.`,
  );
}
// 79 aliases of the first site, plus the seven old sections Search Console reported as missing in December 2026.
if (redirectRows.length !== 85 + publicRoutePaths.length) throw new Error(`Expected ${85 + publicRoutePaths.length} redirects, received ${redirectRows.length}.`);

const workerSource = fs.readFileSync("worker.ts", "utf8");
if (!["legacy-route-redirects.json", "public-route-paths.json"].every((manifest) => nextConfig.includes(manifest) && workerSource.includes(manifest))) {
  throw new Error("The retired-route redirect manifest must be imported by both Next.js and the static Worker path.");
}
const workerRedirectBlock = block(workerSource, "const PERMANENT_REDIRECTS = new Map<string, string>([", "]);" );
const workerRedirects = new Map(
  [...workerRedirectBlock.matchAll(/\[\s*"([^"]+)",\s*publicPath\("([^"]+)"\),?\s*\]/g)].map((match) => [
    match[1],
    publicPath(match[2]),
  ]),
);
const redirectDrift = [
  ...configuredRedirectRows
    .filter((row) => workerRedirects.get(row.route) !== row.destination)
    .map((row) => `next.config.ts has ${row.route} -> ${row.destination}, worker.ts does not`),
  ...[...workerRedirects]
    .filter(([route]) => !configuredRedirectRows.some((row) => row.route === route))
    .map(([route]) => `worker.ts has ${route}, next.config.ts does not`),
];

if (redirectDrift.length) {
  throw new Error(`Redirect tables disagree:\n- ${redirectDrift.join("\n- ")}`);
}

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function fetchWithPropagationRetry(url, options, expectedStatus) {
  const maximumAttempts = expectedStatus === 200 ? 8 : 3;
  for (let attempt = 1; attempt <= maximumAttempts; attempt += 1) {
    const response = await fetch(url, options);
    const retryable = response.status === 404 || response.status === 429 || response.status >= 500;
    if (!retryable || attempt === maximumAttempts) return response;
    await response.arrayBuffer();
    await delay(Math.min(attempt * 2_000, 10_000));
  }
  throw new Error(`Unreachable retry state for ${url}`);
}

const sitemapResponse = await fetchWithPropagationRetry(
  `${targetOrigin}/sitemap.xml`,
  { headers: { "User-Agent": "THE-BASE-Route-Indexability-Audit/1.0" } },
  200,
);
const sitemapXml = await sitemapResponse.text();
const sitemapPaths = new Set(
  [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((match) => new URL(match[1]).pathname.replace(/\/$/, "") || "/"),
);
// A market built as its own site repeats the UAE pages it has a version of under its prefix.
const selfRenderedMarkets = JSON.parse(fs.readFileSync("src/data/self-rendered-markets.json", "utf8"));
const arabicPageCount = JSON.parse(fs.readFileSync("src/data/arabic-pages.json", "utf8")).length;
const translated = JSON.parse(fs.readFileSync("src/data/translated-pages.json", "utf8"));
const translatedPageCount = translated.codes.length * (translated.pages.length + translated.lines.length);
// Product pages written in Arabic only (src/data/ar-sku.ts), one URL each under /ae/ar.
const arabicSkuCount = JSON.parse(fs.readFileSync("src/data/arabic-sku-routes.json", "utf8")).length;
// A country lists only what it has in its own version: the pages and product lines written for it
// and the products of those lines. Everything else is listed once, under /ae.
const uaeRoutes = 28 + nativeRoutes.length + glossaryRoutes.length + blogRoutes.length + listableSkuRoutes.length + recipeRoutes.length;
const ownRoutes = readMarketRoutes().length;
const expectedSitemapRoutes = arabicPageCount + translatedPageCount + arabicSkuCount + uaeRoutes + ownRoutes * selfRenderedMarkets.length;
if (sitemapResponse.status !== 200 || sitemapPaths.size !== expectedSitemapRoutes) {
  throw new Error(
    `Expected HTTP 200 with ${expectedSitemapRoutes} target sitemap URLs; received HTTP ${sitemapResponse.status} with ${sitemapPaths.size}.`,
  );
}

function meta(html, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    html.match(new RegExp(`<meta[^>]+name=["']${escaped}["'][^>]+content=["']([^"']*)`, "i"))?.[1] ??
    html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${escaped}["']`, "i"))?.[1] ??
    ""
  );
}

function getCanonical(html) {
  return (
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)?.[1] ??
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)?.[1] ??
    ""
  );
}

async function inspect(entry) {
  const response = await fetchWithPropagationRetry(
    `${targetOrigin}${entry.route}`,
    {
      redirect: "manual",
      headers: { "User-Agent": "THE-BASE-Route-Indexability-Audit/1.0" },
    },
    entry.expectedStatus,
  );
  const body = await response.text();
  const robots = meta(body, "robots");
  const canonicalValue = getCanonical(body);
  const actualSitemap = sitemapPaths.has(entry.route);
  const issues = [];
  if (response.status !== entry.expectedStatus) issues.push(`expected ${entry.expectedStatus}, got ${response.status}`);
  if (entry.canonical && !/^https:\/\/thebasebev\.com(?:\/|$)/i.test(canonicalValue)) {
    issues.push("missing/non-production canonical");
  }
  if (!entry.canonical && canonicalValue) issues.push("unexpected canonical");
  if (entry.indexable && /noindex/i.test(robots)) issues.push("unexpected meta noindex");
  if (!entry.indexable && entry.canonical && !/noindex/i.test(robots)) issues.push("missing meta noindex");
  if (actualSitemap !== entry.sitemap) issues.push(`sitemap expected=${entry.sitemap} actual=${actualSitemap}`);
  return { ...entry, actualStatus: response.status, robots: robots || "-", canonicalValue: canonicalValue || "-", actualSitemap, issues };
}

const audited = new Array(controlledRoutes.length);
let cursor = 0;
async function worker() {
  while (cursor < controlledRoutes.length) {
    const index = cursor++;
    audited[index] = await inspect(controlledRoutes[index]);
    await delay(250);
  }
}
await Promise.all(Array.from({ length: 1 }, () => worker()));

const redirectAudits = [];
for (const redirect of redirectRows) {
  const response = await fetch(`${targetOrigin}${redirect.route}`, { redirect: "manual" });
  const location = response.headers.get("location");
  const destination = location ? new URL(location, targetOrigin).pathname : "";
  redirectAudits.push({ ...redirect, status: response.status, actualDestination: destination });
}

const failures = audited.filter((entry) => entry.issues.length);
for (const entry of redirectAudits) {
  if (entry.status !== 301 || entry.actualDestination !== entry.destination) {
    failures.push({ route: entry.route, issues: [`redirect expected 301 ${entry.destination}, got ${entry.status} ${entry.actualDestination}`] });
  }
}

const rows = audited.map(
  (entry) =>
    `| \`${entry.route}\` | ${entry.type} | ${entry.actualStatus} | ${entry.indexable ? "YES" : "NO"} | ${entry.canonicalValue === "-" ? "NO" : "YES"} | ${entry.actualSitemap ? "YES" : "NO"} | ${entry.reason}${entry.issues.length ? `; **FAIL: ${entry.issues.join("; ")}**` : ""} |`,
);
const redirectTable = redirectAudits.map(
  (entry) => `| \`${entry.route}\` | ${entry.status} | \`${entry.actualDestination || "-"}\` | \`${entry.destination}\` | ${entry.status === 301 && entry.actualDestination === entry.destination ? "PASS" : "FAIL"} |`,
);

const report = `# Route indexability audit

Generated: ${new Date().toISOString()}

Target: \`${targetOrigin}\`

## Accounting

- Friendly routes: ${friendlyRoutes.length} (${friendlyRoutes.filter((route) => route.indexable).length} canonical/indexable + ${friendlyRoutes.filter((route) => !route.indexable).length} excluded).
- Native public routes: ${nativeRoutes.length} (canonical/indexable and included in the sitemap).
- Retired \`pageNNNN.html\` aliases served as permanent redirects: ${legacyPageRedirects.length}.
- Retired Tilda product aliases served as permanent redirects: ${productAliasRedirects.length}.
- Technical/metadata/API routes: 9.
- **Controlled route total: ${controlledRoutes.length}.**
- Permanent redirects (not generated pages): ${redirectRows.length}.
- Sitemap members: ${sitemapPaths.size}.

The ${controlledRoutes.length} controlled routes are the pages and endpoints that remain in the application. The ${redirectRows.length} historic aliases preserve existing inbound links without generating static HTML/RSC payloads; they must not enter the sitemap.

## Generated and technical routes

| Route | Type | Status | Indexable? | Canonical? | Sitemap? | Reason |
| --- | --- | ---: | --- | --- | --- | --- |
${rows.join("\n")}

## Redirects

| Route | Status | Actual destination | Expected destination | Result |
| --- | ---: | --- | --- | --- |
${redirectTable.join("\n")}

## Result

${failures.length ? failures.map((entry) => `- FAIL \`${entry.route}\`: ${entry.issues.join("; ")}`).join("\n") : "- PASS: all controlled routes and redirects match the declared indexability contract."}
`;

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, report, "utf8");

if (failures.length) {
  console.error(failures.map((entry) => `${entry.route}: ${entry.issues.join("; ")}`).join("\n"));
  console.error(`Route indexability audit failed; report written to ${reportPath}.`);
  process.exitCode = 1;
} else {
  console.log(`Route indexability audit passed: ${controlledRoutes.length} routes, ${redirectRows.length} redirects, ${sitemapPaths.size} sitemap URLs.`);
  console.log(`Report written to ${reportPath}.`);
}
