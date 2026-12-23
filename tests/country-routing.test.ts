import { cacheControlFor } from "../src/lib/cache-policy";
import assert from "node:assert/strict";
import { SELF_RENDERED_MARKETS } from "../src/lib/markets";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { tryToParsePath } from "next/dist/lib/try-to-parse-path";
import nextConfig from "../next.config";
import * as countryPaths from "../src/lib/country-paths";
import { publicPath } from "../src/lib/site-paths";
import { marketContacts } from "../src/lib/market-contacts";
import { toTildaLeadPayload } from "../src/lib/lead-forms";
import { CONTENT_SECURITY_POLICY_REPORT_ONLY } from "../src/lib/content-security-policy";
import retiredRedirects from "../src/data/legacy-route-redirects.json";
import publicRoutes from "../src/data/public-route-paths.json";
import legacyPostRedirects from "../src/data/legacy-post-redirects.json";
import blogRecipeRedirects from "../src/data/blog-recipe-redirects.json";

const expectedCodes = ["AE", "SA", "QA", "KW", "OM", "BH", "EG", "IQ", "JO", "PS", "LB", "TR", "KZ", "UZ", "KG", "TM", "AZ"];
const blockedPaths = ["/api/leads", "/api/health", "/_next/static/app.js", "/__static_pages/ae.html", "/images/logo.webp", "/css/custom.css", "/js/app.js", "/video/film.mp4", "/files/spec.pdf", "/fonts/exo.woff2", "/robots.txt", "/sitemap.xml", "/rss.xml", "/llms.txt", "/favicon.ico"];

test("the country allowlist is exactly the 17 approved markets", () => {
  assert.deepEqual(countryPaths.COUNTRY_CODES, expectedCodes);
  assert.equal(countryPaths.COUNTRY_ALIAS_PREFIXES.length, 16);
  assert.equal(countryPaths.countryCodeFromPath("/unknown/path"), "AE");
});

for (const code of expectedCodes) {
  test(`${code}: selecting a country preserves the complete route, query and fragment`, () => {
    const prefix = `/${code.toLowerCase()}`;
    assert.equal(countryPaths.switchCountryPath("/qa/milkshake?utm_source=chatgpt.com&utm_content=a%2Bb#questions", code), `${prefix}/milkshake?utm_source=chatgpt.com&utm_content=a%2Bb#questions`);
    assert.equal(countryPaths.countryPath("/ae/rnd#rnd-form", code), `${prefix}/rnd#rnd-form`);
    assert.equal(countryPaths.countryPath("/", code), prefix);
    assert.equal(countryPaths.countryCodeFromPath(`${prefix}/shop`), code);
    // A market built as its own site keeps its documents; the rest reuse the
    // UAE's, which is what the Worker looks up.
    const document = SELF_RENDERED_MARKETS.includes(code) ? prefix : "/ae";
    assert.equal(countryPaths.toDefaultCountryPath(`${prefix}/milkshake`), `${document}/milkshake`);
    assert.equal(countryPaths.toDefaultCountryPath(prefix), document);
  });
}

test("ordinary links retain deliberate cross-country destinations", () => {
  assert.equal(countryPaths.countryPath("/kw/find-your-distributor?market=KW#contact", "QA"), "/kw/find-your-distributor?market=KW#contact");
  assert.equal(countryPaths.countryPath("/resources/blog", "QA"), "/qa/resources/blog");
  assert.equal(countryPaths.countryPath("/ae/shop", "unsupported"), "/ae/shop");
});

test("the standalone checkout keeps its technical URL for every country", () => {
  for (const code of expectedCodes) {
    assert.equal(countryPaths.countryPath("/checkout?source=catalog#payment", code), "/checkout?source=catalog#payment");
    assert.equal(countryPaths.switchCountryPath("/checkout", code), "/checkout");
    assert.equal(countryPaths.toDefaultCountryPath(`/${code.toLowerCase()}/checkout`), `/${code.toLowerCase()}/checkout`);
  }
});

test("external URLs, assets and public APIs are not country-prefixed or aliased", () => {
  for (const href of ["https://example.com/ae/about", "//example.com/image.webp", "mailto:info@thebasebev.com", "tel:+971529660133", "#questions", ...blockedPaths]) {
    assert.equal(countryPaths.countryPath(href, "QA"), href);
    assert.equal(countryPaths.switchCountryPath(href, "QA"), href);
  }
  for (const route of blockedPaths) {
    assert.equal(countryPaths.toDefaultCountryPath(`/qa${route}`), `/qa${route}`);
  }
  assert.equal(countryPaths.toDefaultCountryPath("/qa/%61pi/leads"), "/qa/%61pi/leads");
  assert.equal(countryPaths.toDefaultCountryPath("/qa/%5cimages/logo.webp"), "/qa/%5cimages/logo.webp");
  assert.equal(countryPaths.toDefaultCountryPath("/xx/milkshake"), "/xx/milkshake");
});

test("every market built as its own site has contacts of its own", () => {
  // The two lists are separate because next.config reads one of them and must
  // not transpile the other. Separate lists drift, and the drift is silent:
  // a market in SELF_RENDERED_MARKETS without its own desk would be built as
  // 475 duplicate pages of the UAE site, competing with it in search.
  for (const code of SELF_RENDERED_MARKETS) {
    assert.ok(expectedCodes.includes(code), `${code} is not a market`);
    assert.ok(marketContacts(code).company, `${code} has no distributor of its own`);
  }

  for (const code of expectedCodes) {
    if (code === "AE" || !marketContacts(code).company) continue;
    assert.ok(
      SELF_RENDERED_MARKETS.includes(code),
      `${code} has its own desk but is rewritten onto the UAE pages`,
    );
  }
});

test("Next beforeFiles rewrites compile and match country documents, never literal API/media paths", async () => {
  const routes = await nextConfig.rewrites!();
  assert.ok(!Array.isArray(routes));
  const rewrites = routes.beforeFiles ?? [];
  // Two rewrites per rewritten market, and a market built as its own site is
  // not among them: rewriting it would serve the UAE document under its URL.
  assert.equal(rewrites.length, countryPaths.COUNTRY_REWRITE_PREFIXES.length * 2);
  const patterns = rewrites.map(({ source, destination }) => {
    const parsed = tryToParsePath(source);
    assert.equal(parsed.error, undefined, source);
    assert.ok(parsed.regexStr, source);
    assert.ok(destination.startsWith("/ae"));
    return new RegExp(parsed.regexStr);
  });
  for (const code of expectedCodes.filter(code => code !== "AE")) {
    const prefix = `/${code.toLowerCase()}`;
    const rewritten = !SELF_RENDERED_MARKETS.includes(code);
    assert.equal(patterns.some(pattern => pattern.test(prefix)), rewritten, prefix);
    assert.equal(patterns.some(pattern => pattern.test(`${prefix}/resources/blog`)), rewritten, prefix);
    assert.ok(!patterns.some(pattern => pattern.test(`${prefix}/checkout`)));
    for (const blocked of blockedPaths) assert.ok(!patterns.some(pattern => pattern.test(`${prefix}${blocked}`)), `${prefix}${blocked}`);
  }
  assert.ok(!patterns.some(pattern => pattern.test("/xx/about-us")));
  assert.ok(!patterns.some(pattern => pattern.test("/ae/about-us")));
});

type WorkerEnvironment = { APP_ENV: "staging"; ASSETS: { fetch(request: Request): Promise<Response> } };
type TestWorker = { fetch(request: Request, environment: WorkerEnvironment, context: object): Promise<Response> };

function workerForTest(): TestWorker {
  const source = fs.readFileSync(new URL("../worker.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const moduleBox = { exports: {} as { default: TestWorker } };
  vm.runInNewContext(compiled, {
    module: moduleBox, exports: moduleBox.exports, Request, Response, Headers, URL,
    require(id: string) {
      if (id === "./.open-next/worker.js") return { fetch() { throw new Error("Country document bypassed the Static Assets fast path"); } };
      if (id === "./src/lib/country-paths") return countryPaths;
      if (id === "./src/lib/site-paths") return { publicPath };
      if (id === "./src/lib/cache-policy") return { cacheControlFor };
      if (id === "./src/lib/content-security-policy") return { CONTENT_SECURITY_POLICY_REPORT_ONLY };
      if (id === "./src/data/legacy-route-redirects.json") return retiredRedirects;
      if (id === "./src/data/public-route-paths.json") return publicRoutes;
      if (id === "./src/data/legacy-post-redirects.json") return legacyPostRedirects;
      if (id === "./src/data/blog-recipe-redirects.json") return blogRecipeRedirects;
      throw new Error(`Unexpected Worker dependency: ${id}`);
    },
  }, { timeout: 1000 });
  return moduleBox.exports.default;
}

test("old catalogue links redirect directly to the shop with attribution and cart state", async () => {
  const worker = workerForTest();
  const query = "?utm_source=chatgpt.com&cart=open";
  for (const prefix of ["", ...expectedCodes.map(code => `/${code.toLowerCase()}`)]) {
    const response = await worker.fetch(new Request(`https://preview.workers.dev${prefix}/catalog${query}`), {
      APP_ENV: "staging", ASSETS: { async fetch() { throw new Error("Expected a redirect before the asset lookup"); } },
    }, {});
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("location"), `https://preview.workers.dev${prefix || "/ae"}/shop${query}`);
  }
  assert.equal(publicPath("/ae/catalog#products"), "/ae/shop#products");
});

test("Tilda blog and glossary URLs answer with one 301 to /ae/blog and /ae/glossary", async () => {
  const worker = workerForTest();
  const cases = [
    ["/tpost/tb33276f2d-drink-premix-rfq-what-to-include", "/ae/blog/drink-premix-rfq-what-to-include"],
    ["/ae/tpost/tb33276f2d-drink-premix-rfq-what-to-include", "/ae/blog/drink-premix-rfq-what-to-include"],
    // Recipe articles moved to /recipes: the old Tilda and blog URLs go there in one hop.
    ["/tpost/tbe5c7eaa3-iced-hojicha-cheese-cream-recipe", "/ae/recipes/iced-hojicha-cheese-cream"],
    ["/ae/blog/iced-hojicha-cheese-cream-recipe", "/ae/recipes/iced-hojicha-cheese-cream"],
    ["/ae/tpost/j6bavd35i1-brix", "/ae/glossary/brix"],
    ["/ae/tpost/je9sca5h71-brix", "/ae/glossary/brix"],
    ["/blog/drink-premix-rfq-what-to-include", "/ae/blog/drink-premix-rfq-what-to-include"],
    ["/ae/blog", "/ae/resources/blog"],
  ];
  for (const [from, to] of cases) {
    const response = await worker.fetch(new Request(`https://preview.workers.dev${from}`), {
      APP_ENV: "staging", ASSETS: { async fetch() { throw new Error(`Expected a redirect for ${from}`); } },
    }, {});
    assert.equal(response.status, 301, from);
    assert.equal(response.headers.get("location"), `https://preview.workers.dev${to}`, from);
  }
  assert.ok(!publicRoutes.some((route: string) => route.startsWith("/tpost/")));
});

test("all country documents reuse one existing HTML asset and retain preview headers", async () => {
  const worker = workerForTest();
  for (const code of expectedCodes) {
    // A market with its own site is served its own document; every other one
    // is served the UAE's.
    const document = SELF_RENDERED_MARKETS.includes(code) ? code.toLowerCase() : "ae";
    const assetRequests: string[] = [];
    const environment: WorkerEnvironment = {
      APP_ENV: "staging",
      ASSETS: { async fetch(request) {
        const url = new URL(request.url);
        assetRequests.push(`${url.pathname}${url.search}`);
        return url.pathname === `/__static_pages/${document}/milkshake.html`
          ? new Response(`<link rel="canonical" href="https://thebasebev.com/${document}/milkshake"><h1>Milkshake</h1>`)
          : new Response("Missing", { status: 404 });
      } },
    };
    const response = await worker.fetch(new Request(`https://preview.workers.dev/${code.toLowerCase()}/milkshake?utm_source=chatgpt.com`), environment, {});
    assert.equal(response.status, 200, code);
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow", code);
    assert.equal(response.headers.get("Location"), null, code);
    assert.equal(
      response.headers.get("Content-Security-Policy-Report-Only"),
      CONTENT_SECURITY_POLICY_REPORT_ONLY,
      code,
    );
    assert.match(await response.text(), new RegExp(`https://thebasebev.com/${document}/milkshake`));
    assert.deepEqual(assetRequests, [`/${code.toLowerCase()}/milkshake?utm_source=chatgpt.com`, `/__static_pages/${document}/milkshake.html?utm_source=chatgpt.com`]);
  }
});

test("country RSC and segment payloads reuse existing static files without OpenNext", async () => {
  const worker = workerForTest();
  for (const segment of [null, "/_tree"]) {
    const assetRequests: string[] = [];
    const expected = segment ? "/__static_pages/ae/milkshake.segments/_tree.segment.rsc" : "/__static_pages/ae/milkshake.rsc";
    const environment: WorkerEnvironment = {
      APP_ENV: "staging",
      ASSETS: { async fetch(request) {
        const pathname = new URL(request.url).pathname;
        assetRequests.push(pathname);
        return pathname === expected ? new Response("existing-flight-payload") : new Response("Missing", { status: 404 });
      } },
    };
    const headers = new Headers({ RSC: "1" });
    if (segment) headers.set("Next-Router-Segment-Prefetch", segment);
    const response = await worker.fetch(new Request("https://preview.workers.dev/qa/milkshake", { headers }), environment, {});
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "text/x-component; charset=utf-8");
    assert.equal(await response.text(), "existing-flight-payload");
    assert.deepEqual(assetRequests, ["/qa/milkshake", expected]);
  }
});

test("unknown countries and prefixed asset/API requests keep the existing 404 behavior", async () => {
  const worker = workerForTest();
  for (const pathname of ["/xx/milkshake", "/qa/images/logo.webp", "/qa/api/leads"]) {
    const requested: string[] = [];
    const response = await worker.fetch(new Request(`https://preview.workers.dev${pathname}`), {
      APP_ENV: "staging",
      ASSETS: { async fetch(request) {
        const asset = new URL(request.url).pathname;
        requested.push(asset);
        return asset === "/__static_pages/_not-found.html" ? new Response("Not found") : new Response("Missing", { status: 404 });
      } },
    }, {});
    assert.equal(response.status, 404);
    assert.ok(!requested.some(path => path.startsWith("/__static_pages/ae/")));
  }
});

test("a lead carries the market it was filled in on", () => {
  const base = {
    formType: "contact" as const,
    formName: "Contact Us",
    name: "QA",
    email: "qa@example.com",
    consent: true,
    landingPage: "https://thebasebev.com/sa",
    referrer: "",
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_content: null,
    utm_term: null,
    clientTimestamp: "2026-12-21T09:00:00.000Z",
  };

  const saudi = toTildaLeadPayload({ ...base, submissionPage: "https://thebasebev.com/sa/contacts" });
  assert.equal(saudi.market, "SA");
  assert.equal(saudi.market_owner, marketContacts("SA").company);
  assert.equal(saudi.market_owner_email, marketContacts("SA").email);

  // A market we answer from Dubai names no owner, or the receiving system
  // would route our own leads away from our own desk.
  for (const [page, code] of [
    ["https://thebasebev.com/ae/contacts", "AE"],
    ["https://thebasebev.com/kw/contacts", "KW"],
  ]) {
    const lead = toTildaLeadPayload({ ...base, submissionPage: page });
    assert.equal(lead.market, code);
    assert.equal(lead.market_owner, undefined);
    assert.equal(lead.market_owner_email, undefined);
  }
});

test("the lead endpoint turns away a form posted from another site", async () => {
  const { POST } = await import("../src/app/api/leads/route");
  const body = JSON.stringify({ formType: "contact", name: "QA", email: "qa@example.com" });

  const foreign = await POST(
    new Request("https://thebasebev.com/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://not-the-base.example" },
      body,
    }),
  );
  assert.equal(foreign.status, 403);

  // www and the apex are the same site, and a server-to-server client sends no
  // Origin at all: neither may be turned away here.
  const sameSite: Record<string, string>[] = [
    { "content-type": "application/json", origin: "https://www.thebasebev.com" },
    { "content-type": "application/json" },
  ];

  for (const headers of sameSite) {
    const allowed = await POST(
      new Request("https://thebasebev.com/api/leads", { method: "POST", headers, body }),
    );
    assert.notEqual(allowed.status, 403);
  }
});

test("every Arabic page points at an English page that exists", async () => {
  const { ARABIC_PAGES, arabicPath } = await import("../src/lib/arabic-pages");
  const { getSitePage } = await import("../src/lib/site-pages");

  assert.ok(ARABIC_PAGES.length > 0);

  for (const page of ARABIC_PAGES) {
    // A dangling hreflang pair is worse than none: it tells Google the two
    // pages are translations of each other and one of them 404s.
    assert.ok(getSitePage(page.english), `${page.slug} translates ${page.english}, which is not a page`);
    assert.ok(page.title.length <= 60, `${page.slug} title is ${page.title.length} characters`);
    assert.ok(page.description.length <= 160, `${page.slug} description is ${page.description.length} characters`);
  }

  assert.equal(arabicPath(""), "/sa/ar");
  assert.equal(arabicPath("contacts"), "/sa/ar/contacts");
});

test("the sitemap lists the Arabic pages with both sides of the pair", async () => {
  const { default: sitemap } = await import("../src/app/sitemap");
  const { ARABIC_PAGES, arabicUrl } = await import("../src/lib/arabic-pages");

  const entries = sitemap();

  for (const page of ARABIC_PAGES) {
    const entry = entries.find(item => item.url === arabicUrl(page.slug));
    assert.ok(entry, `the sitemap is missing ${arabicUrl(page.slug)}`);
    const languages = entry.alternates?.languages as Record<string, string> | undefined;
    assert.equal(languages?.["ar-SA"], arabicUrl(page.slug));
    assert.ok(languages?.["en-SA"]?.startsWith("https://thebasebev.com/sa"));
  }
});

test("an Arabic page names every page that names it", async () => {
  const { ARABIC_PAGES, arabicMetadata, arabicUrl } = await import("../src/lib/arabic-pages");
  const { pageAlternates } = await import("../src/lib/page-alternates");

  for (const page of ARABIC_PAGES) {
    const own = arabicMetadata(page.slug).alternates.languages;
    assert.equal(own["ar-SA"], arabicUrl(page.slug));
    // Google ignores hreflang that is not returned, so both sides print one list.
    assert.deepEqual(own, pageAlternates(page.english));
  }
});

test("a market built as its own site keeps its own documents in the Worker", async () => {
  // This is what broke in production: the Worker mapped every market onto the
  // UAE before looking an asset up, so /sa served Dubai's page and /sa/ar had
  // no page at all. The rewrite list and this mapper have to agree.
  assert.equal(countryPaths.toDefaultCountryPath("/sa"), "/sa");
  assert.equal(countryPaths.toDefaultCountryPath("/sa/contacts"), "/sa/contacts");
  assert.equal(countryPaths.toDefaultCountryPath("/sa/ar/samples"), "/sa/ar/samples");
  assert.equal(countryPaths.toDefaultCountryPath("/kw/contacts"), "/ae/contacts");
  assert.equal(countryPaths.toDefaultCountryPath("/contacts"), "/contacts");

  const worker = workerForTest();
  const asked: string[] = [];
  const environment = {
    APP_ENV: "staging" as const,
    ASSETS: {
      async fetch(request: Request) {
        const { pathname } = new URL(request.url);
        asked.push(pathname);
        return pathname.startsWith("/__static_pages/")
          ? new Response("<!doctype html>", { status: 200, headers: { "Content-Type": "text/html" } })
          : new Response(null, { status: 404 });
      },
    },
  };

  for (const [requested, document] of [
    ["/sa/contacts", "/__static_pages/sa/contacts.html"],
    ["/sa/ar/samples", "/__static_pages/sa/ar/samples.html"],
    ["/kw/contacts", "/__static_pages/ae/contacts.html"],
  ]) {
    asked.length = 0;
    const response = await worker.fetch(new Request(`https://preview.workers.dev${requested}`), environment, {});
    assert.equal(response.status, 200, requested);
    assert.ok(asked.includes(document), `${requested} asked for ${asked.join(", ")}`);
  }
});
