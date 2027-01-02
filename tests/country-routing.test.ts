import { cacheControlFor } from "../src/lib/cache-policy";
import { withByteRange } from "../src/lib/byte-range";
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
import retiredRoutes from "../src/data/retired-routes.json";
import retiredRedirects from "../src/data/legacy-route-redirects.json";
import publicRoutes from "../src/data/public-route-paths.json";
import blogContent from "../src/data/blog-content.json";
import legacyPostRedirects from "../src/data/legacy-post-redirects.json";
import blogRecipeRedirects from "../src/data/blog-recipe-redirects.json";
import * as oldAddresses from "../src/lib/old-addresses";
import * as oldStore from "../src/lib/old-store";
import translatedPages from "../src/data/translated-pages.json";
import lineRoutes from "../src/data/line-routes.json";
import notFoundInSearchConsole from "./fixtures/search-console-not-found.json";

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
      if (id === "./src/lib/old-addresses") return oldAddresses;
      if (id === "./src/lib/old-store") return oldStore;
      if (id === "./src/lib/cache-policy") return { cacheControlFor };
      if (id === "./src/lib/byte-range") return { withByteRange };
      if (id === "./src/lib/content-security-policy") return { CONTENT_SECURITY_POLICY_REPORT_ONLY };
      if (id === "./src/lib/reorder-reminder") return { sendDueReminders: async () => 0 };
      if (id === "./src/lib/telegram-bot") return { dailyPost: () => ({}), sendCalls: async () => true };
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

test("order tracking and the account send every country site to /ae, query kept", async () => {
  const worker = workerForTest();
  for (const [from, to] of [
    ["/sa/order/track?session_id=cs_1", "/ae/order/track?session_id=cs_1"],
    ["/order/track", "/ae/order/track"],
    ["/sa/account", "/ae/account"],
  ]) {
    const response = await worker.fetch(new Request(`https://preview.workers.dev${from}`), {
      APP_ENV: "staging", ASSETS: { async fetch() { throw new Error(`Expected a redirect for ${from}`); } },
    }, {});
    assert.equal(response.status, 302, from);
    assert.equal(response.headers.get("location"), `https://preview.workers.dev${to}`, from);
  }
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
  const { isSharedAcrossMarkets } = await import("../src/lib/page-alternates");

  const entries = sitemap();

  for (const page of ARABIC_PAGES) {
    const entry = entries.find(item => item.url === arabicUrl(page.slug));
    assert.ok(entry, `the sitemap is missing ${arabicUrl(page.slug)}`);
    const languages = entry.alternates?.languages as Record<string, string> | undefined;
    assert.equal(languages?.["ar-SA"], arabicUrl(page.slug));
    // The English side is the Saudi page where Saudi Arabia has its own, and the UAE page where the
    // Saudi one is a copy of it: a copy is not in hreflang.
    if (isSharedAcrossMarkets(page.english)) {
      assert.equal(languages?.["en-SA"], undefined, page.slug);
      assert.ok(languages?.["en-AE"]?.startsWith("https://thebasebev.com/ae"), page.slug);
    } else {
      assert.equal(languages?.["en-SA"], `https://thebasebev.com/sa${page.english === "/" ? "" : page.english}`, page.slug);
    }
  }
});

test("an Arabic page names every page that names it", async () => {
  const { ARABIC_PAGES, arabicUrl } = await import("../src/lib/arabic-pages");
  const { arabicMetadata } = await import("../src/lib/arabic-metadata");
  const { pageAlternates } = await import("../src/lib/page-alternates");

  for (const page of ARABIC_PAGES) {
    const own = arabicMetadata(page.slug).alternates?.languages as Record<string, string>;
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

test("addresses Search Console reported as missing redirect to a page that exists", async () => {
  // The 178 "Not found (404)" rows of 18 December 2026, without duplicates. Broken links to nothing stay 404.
  const nothing = new Set(["/$", "/&", "/-/empty", "/static3.tildacdn.com", "/css/fonts-tildasans", "/pack", "/api/tildafeed"]);
  const lines: Readonly<Record<string, string>> = lineRoutes;
  const translated = new Set(["", ...translatedPages.pages, ...translatedPages.lines.map((line) => lines[line] ?? `/${line}`)]);
  const exists = (path: string) => {
    const route = path.replace(/^\/ae/, "") || "/";
    const language = /^\/(ar|ru|ms|fr|vi|th|ko|ja)(\/.*)?$/.exec(route);
    return language ? translated.has(language[2] ?? "") : (publicRoutes as string[]).includes(route);
  };
  const worker = workerForTest();
  const ask = async (path: string, host = "preview.workers.dev") => worker.fetch(new Request(`https://${host}${path}`), {
    APP_ENV: "staging", ASSETS: { async fetch() { throw new Error(`Expected a redirect for ${path}`); } },
  }, {});

  for (const path of notFoundInSearchConsole) {
    if (nothing.has(path)) {
      assert.equal(oldAddresses.oldAddress(path), null, path);
      continue;
    }
    const response = await ask(path);
    assert.equal(response.status, 301, path);
    const destination = new URL(response.headers.get("location")!).pathname;
    assert.ok(exists(destination), `${path} goes to ${destination}, which is not a page`);
  }

  for (const [from, to] of [
    ["/ar/tpost/sggmikgz71-salep/", "/ae/glossary/salep"],
    ["/tpost/75ti7drm51-raf-coffee-is-ready-to-go-global-its-rec-0", "/ae/blog/raf-coffees-recipe-isnt-ready-to-travel"],
    ["/tpost/9n8pjd70g1-cold-foam-went-mainstream-the-labor-mode", "/ae/blog/cold-foam-went-viral-labor-didnt-keep-up"],
    // Written after the move to /blog, never published under /tpost, still one step from the article.
    ["/tpost/tb9e1116a1-karak-tea-recipe", "/ae/blog/karak-tea-recipe"],
    ["/ae/tpost/tb864dbf26-what-is-matcha", "/ae/blog/what-is-matcha"],
    ["/main/tproduct/293702296702-iced-tea", "/ae/iced-tea"],
    ["/catalog/tproduct/820108570782-vending/", "/ae/vending"],
    ["/ar/chocolate/", "/ae/ar/chocolate"],
    ["/ar/topping/", "/ae/ar/cold-foam"],
    ["/ar/about-us/", "/ae/ar"],
    ["/ru", "/ae/ru"],
    ["/resources/recipes/ex78v29x11-the-third-title-for-the-post", "/ae/recipes"],
    ["/chai-latte-0", "/ae/chai-latte"],
    ["/solutions/cost-savings-calculator", "/ae/resources/tools"],
    ["/ae/topping", "/ae/cold-foam"],
    ["/sa/colour-collection", "/sa/pure-powders"],
    ["/ae/topping/topping-vanilla-500g", "/ae/cold-foam/cold-foam-vanilla-500g"],
  ]) {
    const response = await ask(from);
    assert.equal(response.status, 301, from);
    assert.equal(new URL(response.headers.get("location")!).pathname, to, from);
  }
});

test("www answers with one redirect to the site address, also for a page that moved", async () => {
  const worker = workerForTest();
  const environment: WorkerEnvironment = { APP_ENV: "staging", ASSETS: { async fetch() { throw new Error("www must not be served"); } } };
  for (const [from, to] of [
    ["https://www.thebasebev.com/ae/matcha?utm_source=x", "https://thebasebev.com/ae/matcha?utm_source=x"],
    ["https://www.thebasebev.com/", "https://thebasebev.com/ae"],
    ["https://www.thebasebev.com/images/logo.webp", "https://thebasebev.com/images/logo.webp"],
    ["https://www.thebasebev.com/topping", "https://thebasebev.com/ae/cold-foam"],
    ["http://www.thebasebev.com/matcha", "https://thebasebev.com/ae/matcha"],
  ]) {
    const response = await worker.fetch(new Request(from), environment, {});
    assert.equal(response.status, 301, from);
    assert.equal(response.headers.get("location"), to, from);
  }
});

test("a page asked for with a trailing slash answers with one redirect to the address without it", async () => {
  const worker = workerForTest();
  const environment: WorkerEnvironment = {
    APP_ENV: "staging",
    ASSETS: { async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      return path === "/__static_pages/ae/matcha.html" ? new Response("<html></html>", { status: 200 }) : new Response(null, { status: 404 });
    } },
  };
  const response = await worker.fetch(new Request("https://thebasebev.com/ae/matcha/?utm_source=x"), environment, {});
  assert.equal(response.status, 301);
  assert.equal(response.headers.get("location"), "https://thebasebev.com/ae/matcha?utm_source=x");
});

test("a country lists and links only the pages it has in its own version", async () => {
  const { default: sitemap } = await import("../src/app/sitemap");
  const { isSharedAcrossMarkets, pageAlternates } = await import("../src/lib/page-alternates");
  const { SAUDI_LINES, SAUDI_PAGES } = await import("../src/data/saudi-search");
  const { lineRoute } = await import("../src/lib/line-routes");

  const listed = sitemap().map((entry) => new URL(entry.url).pathname);
  const saudi = listed.filter((path) => /^\/sa(\/(?!ar(\/|$))|$)/.test(path)).map((path) => path.slice(3) || "/");
  const uae = new Set(listed.filter((path) => path.startsWith("/ae")).map((path) => path.slice(3) || "/"));

  // A page written for Saudi Arabia is a real UAE page too, is listed under /sa and is in hreflang.
  const own = [...Object.keys(SAUDI_PAGES), ...Object.keys(SAUDI_LINES).map(lineRoute)];
  for (const route of own) {
    assert.ok(uae.has(route) && saudi.includes(route), route);
    assert.ok(pageAlternates(route)["en-SA"], route);
  }
  // Nothing else is listed under /sa but the products of those lines.
  for (const route of saudi) {
    assert.ok(!isSharedAcrossMarkets(route), `${route} is a copy of the UAE page`);
    assert.ok(own.includes(route) || own.includes(`/${route.split("/")[1]}`), route);
  }
  // A copy is listed once, under /ae, and has no Saudi address in hreflang.
  const copies = ["/blog/what-is-raf-coffee-cafe-guide", "/glossary/raf-coffee", "/recipes", "/recipes/matcha", "/quick-order", "/delivery-returns", "/showroom", "/resources/tools", "/private-labeling", "/distributors", "/find-your-distributor", "/faq", "/add-ons", "/electrolyte", "/at-home", "/at-home/at-home-chocolate-mocha-150g"];
  for (const route of copies) {
    assert.ok(isSharedAcrossMarkets(route), route);
    assert.ok(!saudi.includes(route), route);
    assert.equal(pageAlternates(route)["en-SA"], undefined, route);
  }
});

test("an address of the old site without a country answers with one redirect, never with a second copy of the page", async () => {
  const worker = workerForTest();
  const environment: WorkerEnvironment = { APP_ENV: "staging", ASSETS: { async fetch() { throw new Error("an old address must not be served as a page"); } } };
  for (const [from, to] of [
    ["/catalog", "/ae/shop"],
    ["/distributors", "/ae/distributors"],
    ["/raf-coffee/", "/ae/raf-coffee"],
    ["/about-us", "/ae/about-us"],
    ["/contacts/", "/ae/contacts"],
    ["/matcha", "/ae/matcha"],
  ]) {
    const response = await worker.fetch(new Request(`https://thebasebev.com${from}`), environment, {});
    assert.equal(response.status, 301, from);
    assert.equal(response.headers.get("location"), `https://thebasebev.com${to}`, from);
  }
});

test("every article we store under /tpost answers there with one redirect to its public address", async () => {
  const worker = workerForTest();
  const environment: WorkerEnvironment = { APP_ENV: "staging", ASSETS: { async fetch() { throw new Error("an old address must not be served as a page"); } } };
  for (const { path } of blogContent.posts) {
    const response = await worker.fetch(new Request(`https://www.thebasebev.com${path}`), environment, {});
    assert.equal(response.status, 301, path);
    assert.match(response.headers.get("location") ?? "", /^https:\/\/thebasebev\.com\/ae\/(?:blog|recipes)\//, path);
  }
});

test("a glossary term that doubled a product page leads there in one step", async () => {
  const worker = workerForTest();
  const environment: WorkerEnvironment = { APP_ENV: "staging", ASSETS: { async fetch() { throw new Error("a removed term must not be served as a page"); } } };
  const doubles = Object.entries(retiredRoutes as Record<string, string>).filter(([from]) => from.startsWith("/glossary/"));
  assert.equal(doubles.length, 20);
  for (const [from, to] of doubles) {
    assert.ok(!(publicRoutes as string[]).includes(from), `${from} is still a page`);
    for (const address of [from, `/ae${from}`]) {
      const response = await worker.fetch(new Request(`https://thebasebev.com${address}`), environment, {});
      assert.equal(response.status, 301, address);
      assert.equal(response.headers.get("location"), `https://thebasebev.com/ae${to}`, address);
    }
  }
});
