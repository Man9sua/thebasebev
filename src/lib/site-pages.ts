import { applyCurrentFacts } from "@/lib/current-facts";
import shopPrices from "@/data/shop-prices.json";
import { brandCaseHtml } from "@/lib/brand";
import { COUNTRY_CODES, DEFAULT_COUNTRY_CODE } from "@/lib/country-paths";
import { lineSlug } from "@/lib/line-routes";
import { publicPath, publicUrl, SITE_ORIGIN } from "@/lib/site-paths";
import { seoDescription, seoTitle } from "@/lib/seo-text";
import fs from "node:fs";
import { rewriteLegacyStructuredData } from "@/lib/legacy-structured-data";
import path from "node:path";
import { BLOG_POSTS } from "@/data/blog";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { getProduct } from "@/data/products";
import legacyImageVariants from "@/data/legacy-image-variants.json";
import catalogTilesJson from "@/data/catalog-tiles.json";
import productDetailsJson from "@/data/product-details.json";

export { SITE_ORIGIN } from "@/lib/site-paths";

type RouteDefinition = {
  route: string;
  file: string;
  indexable: boolean;
};

const friendlyRoutes: RouteDefinition[] = [
  { route: "/", file: "page62361237.html", indexable: true },
  { route: "/main", file: "page62361237.html", indexable: false },
  { route: "/contacts", file: "page62585333.html", indexable: true },
  { route: "/about-us", file: "page62588185.html", indexable: true },
  { route: "/resources", file: "page151583806.html", indexable: true },
  { route: "/distributors", file: "page65033993.html", indexable: true },
  { route: "/resources/blog", file: "page151592086.html", indexable: true },
  { route: "/private-labeling", file: "page120311356.html", indexable: true },
  { route: "/sitemap", file: "page155556086.html", indexable: true },
  { route: "/resources/glossary", file: "page151592696.html", indexable: true },
  { route: "/resources/tools", file: "page151679366.html", indexable: true },
  { route: "/rnd", file: "page155598016.html", indexable: true },
  { route: "/raf-coffee", file: "page62448803.html", indexable: true },
  { route: "/cream-latte", file: "page62494049.html", indexable: true },
  { route: "/chai-latte", file: "page62497031.html", indexable: true },
  { route: "/milkshake", file: "page62508381.html", indexable: true },
  { route: "/frappe", file: "page62510271.html", indexable: true },
  { route: "/iced-tea", file: "page62515411.html", indexable: true },
  { route: "/cordial", file: "page62539863.html", indexable: true },
  { route: "/cold-foam", file: "page62541199.html", indexable: true },
  { route: "/matcha", file: "page62544887.html", indexable: true },
  { route: "/chocolate", file: "page62565397.html", indexable: true },
  { route: "/sugar-syrup", file: "page62566191.html", indexable: true },
  { route: "/vending", file: "page62573319.html", indexable: true },
  { route: "/jam", file: "page62574449.html", indexable: true },
  { route: "/garnish", file: "page62576005.html", indexable: true },
  { route: "/sugar-free", file: "page62578053.html", indexable: true },
  { route: "/tea", file: "page62581091.html", indexable: true },
  { route: "/shop", file: "page114743626.html", indexable: true },
  { route: "/thank-you-order", file: "page77299576.html", indexable: false },
  { route: "/terms", file: "page68443067.html", indexable: false },
  { route: "/privacy", file: "page68443503.html", indexable: false },
  { route: "/thank-you-form", file: "page77849746.html", indexable: false },
  { route: "/knowledge-recipes", file: "page154758576.html", indexable: false },
  { route: "/not-found", file: "page115314536.html", indexable: false },
];


type ProductSpec = { label: string; value: string; icon?: string };

type ProductCalculation = {
  title: string;
  columns: string[];
  rows: (string | boolean | null)[][];
};

type ProductDetail = {
  h1: string | null;
  records: Record<string, string | null>;
  tagline: string | null;
  weight: string | null;
  description: string[];
  features: { label: string; value: string }[];
  specs: ProductSpec[];
  calculation: ProductCalculation | null;
  flavors: {
    note: string | null;
    cta: { label: string; href: string } | null;
    items: string[];
  } | null;
  usage: { lines: string[]; image: string | null } | null;
  faq: { question: string; answer: string }[];
};

export const productDetails = productDetailsJson as Record<string, ProductDetail>;

const catalogTiles = catalogTilesJson as Record<string, { image: string }>;

const PRODUCT_PAGE_FILES: Record<string, string> = Object.fromEntries(
  friendlyRoutes
    .filter((definition) => productDetails[lineSlug(definition.route)])
    .map((definition) => [lineSlug(definition.route), definition.file]),
);

const exportRoot = path.join(process.cwd(), "tilda_export", "project12027355");

const routeDefinitions: RouteDefinition[] = [
  ...friendlyRoutes,
];

const routeByPath = new Map(routeDefinitions.map((definition) => [definition.route, definition]));

function decode(value = "") {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lrm;/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function matchFirst(source: string, expression: RegExp) {
  return decode(source.match(expression)?.[1] ?? "");
}

function meta(source: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const expressions = [
    new RegExp(`<meta[^>]+(?:name|property)=["']${escaped}["'][^>]+content=["']([^"']*)`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${escaped}["']`, "i"),
  ];

  for (const expression of expressions) {
    const match = source.match(expression);
    if (match) return decode(match[1]);
  }

  return "";
}

function toAbsoluteUrl(value: string) {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_ORIGIN}/${value.replace(/^\//, "")}`;
}

function extractBody(source: string, file: string) {
  const bodyFile = path.join(exportRoot, "files", file.replace(/\.html$/, "body.html"));
  if (fs.existsSync(bodyFile)) return fs.readFileSync(bodyFile, "utf8");
  return source.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
}

function removeInlineScriptContaining(source: string, marker: string) {
  return source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (script) =>
    script.includes(marker) ? "" : script,
  );
}

const legacyAnalyticsMarkers = [
  "G-89J9ZDN1B1",
  "G-VKXMKBRV73",
  "GTM-P99PF655",
  "GTM-WPRV8CZ2",
  "ca-pub-9584440435840838",
  "tilda-stat-1.0.min.js",
  "tildastatcookie",
] as const;

function removeLegacyAnalyticsRuntime(source: string) {
  const withoutScripts = legacyAnalyticsMarkers.reduce(
    (result, marker) => removeInlineScriptContaining(result, marker),
    source,
  );

  return withoutScripts.replace(
    /<noscript\b[^>]*>[\s\S]*?(?:googletagmanager|GTM-)[\s\S]*?<\/noscript>/gi,
    "",
  );
}

function removeLegacyFontLinks(source: string) {
  return source.replace(/<link\b[^>]*>/gi, (tag) => {
    const href = tag.match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2] ?? "";
    return /^(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com(?:\/|$)/i.test(href) ? "" : tag;
  });
}

const deadLegacyRuntimes = [
  { file: "tilda-cart-1.1.min.js", drives: /t706|t-store__|tn-atom__store/ },
  { file: "tilda-menu-1.0.min.js", drives: /t-menu__|t-menuburger|t228__/ },
  { file: "tilda-menusub-1.0.min.js", drives: /t-menusub/ },
  { file: "tilda-menu-widgeticons-1.0.min.js", drives: /t-menuwidgeticons/ },
  { file: "tilda-widget-positions-1.0.min.js", drives: /t-widget/ },
  { file: "tilda-skiplink-1.0.min.js", drives: /t-skiplink/ },
] as const;

function removeDeadLegacyRuntime(source: string, bodyHtml: string) {
  const dead = deadLegacyRuntimes.filter((runtime) => !runtime.drives.test(bodyHtml));
  if (dead.length === 0) return source;

  return source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (script) =>
    dead.some((runtime) => script.includes(runtime.file)) ? "" : script,
  );
}

function localizeHeroTailwind(source: string) {
  const withLocalStylesheet = source.replace(
    /<script\b[^>]*src=["']https:\/\/cdn\.tailwindcss\.com["'][^>]*>[\s\S]*?<\/script>/gi,
    '<link rel="stylesheet" href="/css/tbs-tailwind.css">',
  );

  return removeInlineScriptContaining(withLocalStylesheet, "tailwind.config");
}

function setHtmlAttribute(tag: string, name: string, value: string) {
  const attribute = new RegExp(`\\s${name}\\s*=\\s*["'][^"']*["']`, "i");
  if (attribute.test(tag)) return tag.replace(attribute, ` ${name}="${value}"`);
  return tag.replace(/>$/, ` ${name}="${value}">`);
}

function promoteCriticalImages(source: string, limit = 4) {
  let promoted = 0;

  return source.replace(/<img\b[^>]*>/gi, (tag) => {
    if (promoted >= limit) return tag;
    const original = tag.match(/\bdata-original\s*=\s*["']([^"']+)["']/i)?.[1] ?? "";
    if (!/^\/?images\//i.test(original)) return tag;

    promoted += 1;
    const src = `/${original.replace(/^\//, "")}`;
    let result = setHtmlAttribute(tag, "src", src);
    result = setHtmlAttribute(result, "loading", "eager");
    result = setHtmlAttribute(result, "decoding", "async");
    if (promoted <= 2) result = setHtmlAttribute(result, "fetchpriority", "high");
    return result;
  });
}

const legacyImageRoot = '(document.querySelector(".legacy-document") || document)';

function scopeLegacyImagePasses(source: string) {
  return source
    .replace(/document\.querySelectorAll\("img"\)/g, `${legacyImageRoot}.querySelectorAll("img")`)
    .replace(
      /document\.querySelectorAll\('a img\[alt=""\]'\)/g,
      `${legacyImageRoot}.querySelectorAll('a img[alt=""]')`,
    );
}

// Legacy catalogue runtime on /shop: "from" prices come from the price list,
// the same source as the cart, so they cannot drift.
const CATALOG_NAME_TO_SLUG: Record<string, string> = {
  milkshake: "milkshake", frappe: "frappe", "iced tea": "iced-tea", cordial: "cordial", raf: "raf-coffee",
  "chai latte": "chai-latte", matcha: "matcha", chocolate: "chocolate", "cream latte": "cream-latte",
  jam: "jam", garnish: "garnish", "sugar syrop": "sugar-syrup", "sugar free": "sugar-free",
};
const catalogPriceFallback = Object.fromEntries(Object.entries(CATALOG_NAME_TO_SLUG).flatMap(([name, slug]) => {
  const amounts = shopPrices.records.filter((row) => row.slug === slug && row.unitAmount > 0).map((row) => row.unitAmount);
  return amounts.length ? [[name, { price: (Math.min(...amounts) / 100).toFixed(2), cur: "AED" }]] : [];
}));

function preserveCatalogPrices(source: string, file: string) {
  if (file !== "page114743626.html") return source;

  return source
    .replace(
      /var store=\{\};\s*var scards=/,
      `var store=${JSON.stringify(catalogPriceFallback)};\nvar scards=`,
    )
    .replace(/if\(!scards\.length\) return;\s*scards\.forEach/, "scards.forEach");
}

function stabilizeCatalogRuntime(source: string, file: string) {
  if (file !== "page114743626.html") return source;

  return source.replace(/hideFilters:false/g, "hideFilters:true");
}

function installCatalogFilterShim(source: string, file: string) {
  if (file !== "page114743626.html") return source;

  return `${source}<script>(function(){
function disable(){
if(typeof window.t_store_init!=="function")return false;
window.t_store_loadFilters=function(options,done){if(typeof done==="function")done();};
return true;
}
document.addEventListener("DOMContentLoaded",disable,{once:true});
var tries=0,timer=setInterval(function(){if(disable()||++tries>200)clearInterval(timer);},10);
})();</script>`;
}

function replateCatalogCards(source: string, file: string) {
  if (file !== "page114743626.html") return source;

  return source.replace(
    /<a class="catg-card" href="\/([a-z-]+)">(\s*<div class="catg-img-wrap">\s*<img\b)([^>]*?)(\/?>)/g,
    (_match, slug: string, open: string, attributes: string, close: string) => {
      const alt = attributes.match(/\salt="[^"]*"/)?.[0] ?? "";
      const image = catalogTiles[slug]?.image ?? `/images/pack-${slug}.webp`;
      const tile = getProduct(slug)?.backgroundColor;
      const style = tile ? ` style="--tile:${tile}"` : "";
      return `<a class="catg-card" href="/${slug}"${style}>${open}${alt} src="${image}"${close}`;
    },
  );
}

function dropRecord(source: string, recordId: string) {
  const start = source.search(new RegExp(`<div[^>]*id="${recordId}"`));
  if (start < 0) return source;

  const tags = /<div\b|<\/div\s*>/gi;
  tags.lastIndex = start;

  let depth = 0;
  for (let tag = tags.exec(source); tag; tag = tags.exec(source)) {
    depth += tag[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return source.slice(0, start) + source.slice(tags.lastIndex);
  }

  return source;
}

const REMOVED_BODY_RECORDS: Record<string, readonly string[]> = {
  "page155598016.html": [
    "rec2493779621",
    "rec2493750131",
    "rec2493746891",
    "rec2496175441",
  ],
  "page120311356.html": [
    "rec2507342601",
    "rec1937225061",
    "rec1937227721",
    "rec1937217991",
    "rec2360860451",
  ],
  "page62576005.html": ["rec2489072221"],
};

// Tilda popup forms (#form, #flavor, #brand-flavor) are replaced by the single
// /contacts form: the popup wrappers and their form records are removed and the
// triggers link to /contacts with the matching request type.
const POPUP_TARGETS: Readonly<Record<string, string>> = {
  "#form": "/contacts?type=order",
  "#flavor": "/private-labeling",
  "#brand-flavor": "/private-labeling",
};

function retireLegacyPopups(source: string) {
  const records = [...source.matchAll(/<div id="(rec\d+)"[^>]*data-record-type="1093"[\s\S]*?data-popup-rec-ids="([^"]*)"/g)];
  let result = source;
  for (const [, wrapper, contents] of records) {
    result = dropRecord(result, wrapper);
    for (const id of contents.split(",").map((value) => value.trim()).filter(Boolean)) result = dropRecord(result, `rec${id}`);
  }
  // The legacy CTA script also pushed whatsapp_click / phone_click; the site-wide
  // tracker sends those now, so the legacy copies are renamed to avoid double counting.
  result = result.replace(/name: "(whatsapp_click|phone_click)"/g, 'name: "legacy_$1"');
  return result.replace(
    /\bhref=(["'])(?:(?:https?:\/\/(?:www\.)?thebasebev\.com)?\/?)(#form|#flavor|#brand-flavor)\1/gi,
    (_whole, quote: string, hook: string) => `href=${quote}${POPUP_TARGETS[hook.toLowerCase()]}${quote}`,
  );
}

function dropTemplateDebris(source: string, file: string) {
  return (REMOVED_BODY_RECORDS[file] ?? []).reduce(dropRecord, source);
}

function relinkBlogPosts(source: string) {
  return source.replace(/\/tpost\/([a-z0-9]+)-[a-z0-9-]+/gi, (match, uid: string) => {
    const post = BLOG_POSTS.find((candidate) => candidate.uid === uid);
    if (post) return post.path;
    const entry = GLOSSARY_ENTRIES.find((candidate) => candidate.uid === uid);
    return entry ? entry.path : match;
  });
}

function dropReplacedRecords(source: string, file: string) {
  const slug = Object.entries(PRODUCT_PAGE_FILES).find(([, value]) => value === file)?.[0];
  const records = slug ? productDetails[slug]?.records : null;
  if (!records) return source;

  const sharedRecords = ["rec2503542591"];

  return [...Object.values(records), ...sharedRecords]
    .filter((recordId): recordId is string => Boolean(recordId))
    .reduce(dropRecord, source);
}

function useResizedLegacyImages(source: string) {
  return source.replace(
    /images\/([A-Za-z0-9._-]+\.(?:png|jpe?g|webp))/gi,
    (whole, file: string) => {
      const variant = (legacyImageVariants as Record<string, string>)[file];
      return variant ? `images/${variant}` : whole;
    },
  );
}

function deferLegacyImages(source: string) {
  let seen = 0;

  return source.replace(/<img\b[^>]*>/gi, (tag) => {
    seen += 1;
    if (seen <= 2) return tag;
    if (/\s(?:loading|fetchpriority)\s*=/i.test(tag)) return tag;
    return tag.replace(/<img\b/i, '<img loading="lazy" decoding="async"');
  });
}

const REMOVED_SHELL_RECORDS = new Set([
  "rec2676415503",
  "rec1842546651",
  "rec913703869",
  "rec860980632",
  "rec859870796",
  "rec2989879303",
  "rec913700125",
]);

const SHELL_CONTAINERS = [
  { marker: "<!--header-->", tag: "header" },
  { marker: "<!--footer-->", tag: "footer" },
] as const;

const MARKER_PROXIMITY = 40;

type ShellRecord = { id: string; html: string };

function splitShellRecords(inner: string): ShellRecord[] {
  const expression = /<div id="(rec\d+)"[^>]*class="[^"]*\bt-rec\b/g;
  const starts: Array<{ id: string; at: number }> = [];
  let match: RegExpExecArray | null;

  while ((match = expression.exec(inner))) {
    starts.push({ id: match[1], at: match.index });
  }

  if (!starts.length) return [{ id: "", html: inner }];

  return [
    { id: "", html: inner.slice(0, starts[0].at) },
    ...starts.map((start, index) => ({
      id: start.id,
      html: inner.slice(start.at, index + 1 < starts.length ? starts[index + 1].at : inner.length),
    })),
  ];
}

// Legacy Tilda copy: British "flavour", no long dashes, no leftover tildacdn references.
// Text nodes only; scripts, styles and attributes stay as they are.
function cleanLegacyCopy(html: string) {
  const withoutDeps = html
    .replace(/<!--[\s\S]*?-->/g, (comment) => (/tildacdn\.(com|one)/i.test(comment) ? "" : comment))
    .replace(/<script\b[^>]*\bsrc=["'][^"']*tildacdn\.(?:com|one)[^"']*["'][^>]*>\s*<\/script>|<link\b[^>]*\bhref=["'][^"']*tildacdn\.(?:com|one)[^"']*["'][^>]*>/gi, "");
  return withoutDeps
    .split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/i)
    .map((part, index) => (index % 2 === 1 ? part : part.replace(/>([^<]+)</g, (_match, text: string) => `>${legacyText(text)}<`)))
    .join("");
}

function legacyText(text: string) {
  return text
    .replace(/\b([Ff])lavor(s|ed|ing|less|ful)?\b/g, "$1lavour$2")
    .replace(/\bFLAVOR(S)?\b/g, "FLAVOUR$1")
    .replace(/\s+—\s+/g, ", ")
    .replace(/—/g, ", ");
}

function stripShellRecords(bodyHtml: string) {
  let result = bodyHtml;

  for (const { marker, tag } of SHELL_CONTAINERS) {
    const commentAt = result.indexOf(marker);
    if (commentAt < 0) continue;

    const openAt = result.indexOf(`<${tag} id="t-${tag}"`, commentAt);
    if (openAt < 0 || openAt - commentAt > MARKER_PROXIMITY) continue;

    const openEnd = result.indexOf(">", openAt);
    const closeAt = result.indexOf(`</${tag}>`, openEnd);
    if (openEnd < 0 || closeAt < 0) continue;

    const kept = splitShellRecords(result.slice(openEnd + 1, closeAt))
      .filter((record) => !REMOVED_SHELL_RECORDS.has(record.id))
      .map((record) => record.html)
      .join("");

    const openTag = result.slice(openAt, openEnd + 1).replace(`<${tag}`, "<div");

    result =
      result.slice(0, commentAt) +
      openTag +
      kept +
      "</div>" +
      result.slice(closeAt + `</${tag}>`.length);
  }

  return result;
}

function stripLegacyRecordsHtml(source: string, recordIds: ReadonlySet<string>) {
  if (!recordIds.size) return source;

  return splitShellRecords(source)
    .map((record) => {
      if (!recordIds.has(record.id)) return record.html;

      const footerAt = record.html.indexOf('<div id="t-footer"');
      return footerAt >= 0 ? record.html.slice(footerAt) : "";
    })
    .join("");
}

function normalizeContentLandmarks(source: string, file: string) {
  if (file !== "page68443503.html") return source;

  return source
    .replace('<header class="privacy-header">', '<div class="privacy-header">')
    .replace("</header>", "</div>");
}

export type SitePage = RouteDefinition & {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  openGraph: {
    url: string;
    title: string;
    description: string;
    type: string;
    image: string;
  };
  bodyHtml: string;
  headAssetsHtml: string;
  native?: boolean;
  usesSharedShell: boolean;
};

export function withoutLegacyRecords(page: SitePage, recordIds: readonly string[]): SitePage {
  return {
    ...page,
    bodyHtml: stripLegacyRecordsHtml(page.bodyHtml, new Set(recordIds)),
  };
}

function localizePageLinks(source: string) {
  return source.replace(/(<a\b[^>]*\bhref=)(["'])(\/[^"']*)\2/gi, (_, start, quote, href) =>
    `${start}${quote}${publicPath(href)}${quote}`,
  );
}
const pageCache = new Map<string, SitePage>();

export function normalizeSitePath(parts?: string[]) {
  const first = parts?.[0]?.toUpperCase();
  const routeParts = first && COUNTRY_CODES.includes(first) ? parts!.slice(1) : parts;
  return routeParts?.length ? `/${routeParts.map(decodeURIComponent).join("/")}` : "/";
}

/** The market a route's segments belong to, defaulting to the UAE. */
export function marketFromParams(parts?: string[]): string {
  const first = parts?.[0]?.toUpperCase();
  return first && COUNTRY_CODES.includes(first) ? first : DEFAULT_COUNTRY_CODE;
}

// Owner-approved (Dec 2026) titles and descriptions that replace the Tilda
// export values: The Base is positioned as a beverage ingredients manufacturer.
const SEO_OVERRIDES: Readonly<Record<string, { title: string; description: string }>> = {
  // AI assistants answer "where can I find beverage terms defined" from dictionaries and
  // glossaries (Semrush AI visibility, Dec 2026): name the page for that question.
  "/resources/glossary": {
    title: "Beverage Terms Glossary: 100 Drink Definitions | The Base",
    description: "Beverage terms defined for cafés and HoReCa: 100 entries from frappe base and cold foam to shelf life, written by drink technologists in Dubai.",
  },
  // Not indexed, but the title is what a buyer sees in the tab and in the history.
  "/thank-you-form": {
    title: "Thank You | The Base",
    description: "Your request is with The Base team. We reply by email or WhatsApp within one business day.",
  },
  "/thank-you-order": {
    title: "Your Order | The Base",
    description: "A paid order is confirmed with its number on the confirmation page. Ask us on WhatsApp if you paid and did not see it.",
  },
  "/raf-coffee": {
    title: "Raf Coffee Powder for Cafés UAE | The Base",
    description: "Raf coffee powder for cafés: 20 g, 200 ml of milk and your espresso, no fresh cream. 25 cups from a 500 g pack, from AED 1.22 a cup. Free samples.",
  },
  "/cream-latte": {
    title: "Cream Latte Powder for Cafés UAE | The Base",
    description: "Cream latte powder for cafés in the UAE: 9 flavours, no fresh cream, 20 g a cup, from AED 1.30 a cup. Free samples.",
  },
  "/cordial": {
    title: "Cordial & Mocktail Powder for Cafés UAE | The Base",
    description: "Cordial powder for lemonades and mocktails: 10 flavours with Mojito and Red Rose Lemon, 15 g a glass, from AED 1.02. Free samples.",
  },
  "/sugar-syrup": {
    title: "Sugar Syrup Powder for Coffee & Drinks, UAE | The Base",
    description: "Flavoured sugar syrup in powder: 6 flavours with vanilla and hazelnut, 5 g a drink, 100 drinks from a 500 g pack, from AED 0.18 a drink.",
  },
  "/vending": {
    title: "Drink Powders for Vending Machines UAE | The Base",
    description: "Powders for hot drink vending machines: chocolate, No Added Sugar, karak and matcha. 20 g a cup, from AED 1.12 a cup. Free samples.",
  },
  "/jam": {
    title: "Fruit Tea Base for Cafés, 6 Flavours, UAE | The Base",
    description: "Fruit tea base for hot and iced fruit tea: a dry jam base, 6 flavours, 15 g and 150 ml of water, 33 cups from a 500 g pack, from AED 1.44 a cup.",
  },
  "/garnish": {
    title: "Freeze Dried Fruit Garnish for Drinks UAE | The Base",
    description: "Freeze dried fruit cubes for drinks and desserts: 7 fruits, nothing added, 1 to 2 g a drink. A 100 g pack makes 50 to 100 drinks. Halal.",
  },
  "/sugar-free": {
    title: "Sugar Free Flavour Sachets for Coffee UAE | The Base",
    description: "Sugar free flavour sachets for coffee and tea: 19 flavours, 1 g a drink, 0 g sugar, no sweeteners. 100 sachets from AED 31.50. Free samples.",
  },
  "/tea": {
    title: "Instant Tea Powder Without Tea Bags, UAE | The Base",
    description: "Instant black, green and jasmine tea powder in 1 g sachets. No brewing, hot or iced, 100 sachets from AED 14.57. Free samples.",
  },
  "/about-us": {
    title: "About The Base | Beverage Ingredients Manufacturer, Dubai",
    description: "Dubai manufacturer of drink ingredients with its own factory in the UAE: 600+ flavours, clients in 26 countries. HACCP, ISO 22000 and Halal.",
  },
  "/cold-foam": {
    title: "Cold Foam, Cheese Foam & Coffee Topping Powder | The Base",
    description: "Cold foam and cheese foam powder for cafés: 18 flavours, 50 g and 250 ml of cold milk make 6 servings, from AED 0.60 each. Free samples.",
  },
  "/": {
    // Search Console, Dec 2026: "private label beverage manufacturers" showed the home page 3,145 times
    // at position 4 with no click, so the title names it.
    // "the base": the name stands first here and nowhere else, so the home page answers it, not the contacts.
    title: "The Base: Beverage Manufacturer in Dubai, Drink Ingredients",
    description: "UAE factory of drink ingredients and private label drinks for cafés, chains and brands: 600+ flavours, purées, sauces. HACCP, ISO 22000, Halal, BRCGS.",
  },
  "/shop": {
    title: "Beverage Ingredients Catalog: Frappe, Matcha, Purées | The Base",
    description: "Shop The Base drink ingredients for cafés: matcha, chocolate, frappe, chai, iced tea, purées and sauces. Prices incl. VAT, UAE delivery AED 15.",
  },
  // Search Console, December 2026: "private label beverage manufacturers", 1,857 impressions at position 4.4 and no clicks.
  "/private-labeling": {
    title: "Private Label Beverage Manufacturer in the UAE | The Base",
    description: "Private label drink bases made in the UAE under your brand. From 300 pouches a flavour, also for your own recipe, 15 days after the sample is approved.",
  },
  "/contacts": {
    title: "Contacts and Showroom in Al Quoz, Dubai | The Base",
    description: "Message The Base in Dubai on WhatsApp, call or send a request. Al Quoz showroom open Mon to Sat, 9:00 to 18:00.",
  },
  "/distributors": {
    title: "Become a Distributor of Beverage Ingredients | The Base",
    description: "Distribute The Base beverage ingredients in your market. 5000+ points of sale in 26 countries, factory prices, marketing support and free samples from Dubai.",
  },
  "/frappe": {
    title: "Frappe Powder UAE: Vanilla Frappe and 18 More | The Base",
    description: "Frappe powder for cafés in the UAE: 19 flavours with Dubai Chocolate and No Added Sugar, 35 g a cup, from AED 2.50 a cup. Free samples.",
  },
  "/matcha": {
    title: "Matcha Powder UAE: Pure Matcha & Latte Mix | The Base",
    description: "Matcha powder in the UAE: pure matcha AED 187.86 for 500 g, 3 g a cup, 8 latte flavours and 100 g tins. Delivered across the UAE, free samples.",
  },
  "/chocolate": {
    title: "Hot Chocolate Powder & Chocolate Powder UAE | The Base",
    description: "Hot chocolate powder and hot cocoa mix for cafés in the UAE: Classic, No Added Sugar and 16 more flavours. 14 cups from a 500 g pack, from AED 2.47 a cup.",
  },
  "/milkshake": {
    title: "Milkshake Powder UAE for Cafés, No Ice Cream | The Base",
    description: "Milkshake powder for cafés in the UAE: 16 flavours with Date and Cookies & Cream, 30 g for a 12 oz cup, no ice cream. Packs from AED 28.12.",
  },
  "/iced-tea": {
    title: "Iced Tea Powder UAE: Ice Tea Mix, 14 Flavours | The Base",
    description: "Iced tea powder for cafés in the UAE: 14 flavours with lemon and peach, 20 g a cup, no brewing, from AED 1.18 a cup. Free samples.",
  },
  "/chai-latte": {
    title: "Karak Tea & Karak Chai Powder, Chai Latte UAE | The Base",
    description: "Karak and masala chai latte powder for cafés: 7 flavours with Saffron and No Added Sugar, 25 g a cup, from AED 1.78 a cup. Free samples.",
  },
};

type NativeRoute = { route: string; title: string; description: string };

const NATIVE_ROUTES: NativeRoute[] = [
  { route: "/chain-audit", title: "Free Drink Cost Audit for Café Chains | The Base", description: "Send your current drink recipes and get a written report in 2 working days: cost of each cup now, on our base, and where money leaks." },
  { route: "/exhibitions", title: "The Base at Trade Shows: Gulfood, World of Coffee | The Base", description: "Photos from our stands at Gulfood 2026 and World of Coffee Dubai, and HORECA Riyadh. Book a meeting at the next show or taste the range in Al Quoz." },
  { route: "/menu-club", title: "Café Drinks Menu Subscription: 4 New Drinks a Month | The Base", description: "4 tested café drinks every month with recipe cards in grams, cost per cup and menu board text. AED 99 a month, sent on the 1st." },
  { route: "/worldwide-shipping", title: "Drink Ingredients Shipped Worldwide from the UAE | The Base", description: "Drink bases, purées and sauces from our UAE factory to your country. Small orders by air, or one mixed pallet of 54 cartons. Price with shipping." },
  // One page per export country (src/data/country-supply.ts). Literal routes: the audits read them as text.
  { route: "/supply/kazakhstan", title: "Drink Powder Supplier for Cafés in Kazakhstan | The Base", description: "Drink bases for cafés and distributors in Kazakhstan: free samples, lead time from 15 days, and the import documents and label Kazakhstan asks for." },
  { route: "/supply/kyrgyzstan", title: "Drink Powder Supplier for Cafés in Kyrgyzstan | The Base", description: "Drink bases for cafés and distributors in Kyrgyzstan: free samples, lead time from 15 days, and the import documents and label Kyrgyzstan asks for." },
  { route: "/supply/uzbekistan", title: "Drink Powder Supplier for Cafés in Uzbekistan | The Base", description: "Drink bases for cafés and distributors in Uzbekistan: free samples, lead time from 15 days, and the import documents and label Uzbekistan asks for." },
  { route: "/supply/qatar", title: "Drink Powder Supplier for Cafés in Qatar | The Base", description: "Drink bases for cafés and distributors in Qatar: free samples, lead time from 15 days, and the import documents and label Qatar asks for." },
  { route: "/supply/kuwait", title: "Drink Powder Supplier for Cafés in Kuwait | The Base", description: "Drink bases for cafés and distributors in Kuwait: free samples, lead time from 15 days, and the import documents and label Kuwait asks for." },
  { route: "/supply/oman", title: "Drink Powder Supplier for Cafés in Oman | The Base", description: "Drink bases for cafés and distributors in Oman: free samples, lead time from 15 days, and the import documents and label Oman asks for." },
  { route: "/supply/bahrain", title: "Drink Powder Supplier for Cafés in Bahrain | The Base", description: "Drink bases for cafés and distributors in Bahrain: free samples, lead time from 15 days, and the import documents and label Bahrain asks for." },
  { route: "/electrolyte", title: "Electrolyte Drink Mix for HoReCa & Retail | The Base", description: "Electrolyte drink mixes for hydration menus, hospitality and retail. Explore the range and request specifications or samples from The Base in UAE." },
  { route: "/find-your-distributor", title: "Find Your Distributor | The Base", description: "Find The Base beverage supply contacts across 26 countries. Contact our UAE team, request samples or enquire about distribution in your country." },
  { route: "/first-order", title: "Your First Order: How to Choose and Buy | The Base", description: "How to order drink bases for your café online: pick the drink, one pack is enough, pay by card, next-day UAE delivery. AED 15, free from AED 200." },
  { route: "/links", title: "The Base: Shop, Samples and Contacts", description: "All The Base links in one place: shop drink ingredients, free samples, price list, catalogue, distributors, private label and WhatsApp." },
  { route: "/quick-order", title: "Quick Order: All Products and Prices | The Base", description: "Order The Base drink ingredients from one page: every product with a price, quantities next to it. UAE delivery AED 15, free from AED 200." },
  { route: "/flavour-house", title: "Flavour House: Flavours & Plant Extracts for Drinks | The Base", description: "Flavours and 50+ plant extracts for syrups, premixes and drinks: spices, citrus, herbs, hops, berry powders. Samples and specifications from The Base." },
  { route: "/showroom", title: "Showroom & Tasting in Al Quoz, Dubai | The Base", description: "Book a free tasting at The Base showroom in Al Quoz Industrial Area 2, Dubai. Try our ingredients at a working bar. Mon to Sat, 9:00 to 18:00." },
  { route: "/for-coffee-shops", title: "Drink Ingredients for Coffee Shops in the UAE | The Base", description: "Matcha, chocolate, frappe, karak and iced tea bases for coffee shops in the UAE. Order from one pack, free samples, recipes and the cost of each cup." },
  { route: "/for-bubble-tea-shops", title: "Bubble Tea Supplier UAE: Purées, Foam, Bases | The Base", description: "Fruit purées, cheese foam, matcha, karak and milkshake bases for bubble tea shops in the UAE. 7 purées in 950 ml bottles, order from one pack, free samples." },
  { route: "/private-label-matcha", title: "Private Label Matcha Manufacturer in Dubai | The Base", description: "Matcha latte bases, pure and flavoured matcha in your own pack, made in the UAE. From 300 pouches per flavour. HACCP, ISO 22000, Halal, BRCGS." },
  { route: "/karak-premix", title: "Karak Premix Manufacturer in Dubai, UAE | The Base", description: "Karak and masala chai premix made in the UAE for cafés, vending and retail. 25 g makes a cup, 20 cups per 500 g, free samples, your label from 300 pouches." },
  { route: "/less-sugar", title: "Less Sugar Drinks for Cafés and Chains UAE | The Base", description: "No added sugar bases, pure matcha and 0 g sugar flavour sachets for cafés and chains in the UAE. Same doses as the classic bases, free samples." },
  { route: "/for-restaurants", title: "Drink Ingredients for Restaurants in the UAE | The Base", description: "Lemonades, mocktails, iced tea and hot drinks for restaurants from a dry base: no bartender needed, 18 months shelf life, order from one pack." },
  { route: "/solutions", title: "Drink Solutions for Cafés: Less Sugar, No Machine | The Base", description: "Pick a drink base by the task on your bar: nothing new to buy, no espresso machine, less sugar, plant milk, a lower cost per cup. From tested recipes." },
  { route: "/horeca", title: "HoReCa Supplier UAE: Drink Ingredients | The Base", description: "Drink ingredients for coffee shops, restaurants, hotels and chains from our own UAE factory. 600+ flavours, order from one pack, free samples." },
  { route: "/our-story", title: "Our Story: From a Bar to a Factory in the UAE | The Base", description: "How The Base started behind a bar and became a drink ingredients factory in the UAE that supplies 26 countries. The team, the showroom and the events." },
  { route: "/for-hotels", title: "Drink Ingredients for Hotels in the UAE | The Base", description: "One supplier for hotel breakfast, lobby café, pool bar and rooms: vending powders, tea sachets, matcha, iced tea. HACCP, ISO 22000, Halal." },
  { route: "/retail", title: "Café Drinks for Retail: Pouches and Sachets | The Base", description: "Matcha, chocolate, iced tea and karak in 150 g pouches, tea and flavour sachets for supermarkets, café shelves and online shops. Made in the UAE." },
  { route: "/for-chains", title: "Drink Bases for Café Chains | The Base", description: "The same drink in every outlet: bases with one dose, a fixed cost per cup, recipe cards, training and specifications. Made in our UAE factory." },
  { route: "/factory", title: "Drink Ingredients Factory in the UAE | The Base", description: "Our own UAE factory makes 3,000 tons of drink bases a year. Four checks per batch, HACCP, ISO 22000 and Halal, pallet and carton data." },
  { route: "/base-vs-syrup-vs-scratch", title: "Drink Base vs Syrup vs Scratch for Cafés | The Base", description: "Which is better for your bar: a ready base, syrup or a drink from scratch? Steps, storage, consistency and cost of one cup, with a test to run yourself." },
  { route: "/my-menu", title: "Drinks Menu Builder: Recipe Cards With Your Logo | The Base", description: "Build a café drinks menu from tested recipes: filter by your equipment, shuffle, add your logo, print the cards or send a link. Free, no registration." },
  { route: "/menu-check", title: "Café Menu Check: Which Drinks Make Money | The Base", description: "Enter your drinks, prices, costs and sales. See which to push, where to raise the price and what to replace. Free, nothing is sent to us." },
  { route: "/chain-calculator", title: "Drink Base Calculator for Café Chains | The Base", description: "Count packs, pallets and budget for all your outlets, the cost of a wrong dose, a test in 2 outlets and a launch plan by date. Free tool." },
  { route: "/menu-kits", title: "Café Drink Recipe Kits: Summer Menu PDF | The Base", description: "Ready drink menus for cafés: 14 summer drinks in 12, 16 and 20 oz with grams, method and cost per cup. PDF for AED 35, download after payment." },
  { route: "/academy", title: "Barista Test and Certificate in the UAE | The Base", description: "Learn from tested drink recipes in grams, take a free 10 question barista test and apply for the practical test and a certificate of The Base Academy." },
  { route: "/masterclasses", title: "Free Barista Masterclasses in Dubai | The Base", description: "Free masterclasses in Dubai: Cold Foam, seasonal drinks and barista basics. Taste every drink and take the recipes. Team training from 20 people." },
  { route: "/prices", title: "Price List for Cafés: Pack and Cup Prices UAE | The Base", description: "Prices of The Base drink powders for cafés in the UAE: every pack incl. VAT and the base cost of one cup. UAE delivery AED 15, free from AED 200." },
  { route: "/barista-guide", title: "Barista Guide: Doses and Methods for Every Drink | The Base", description: "RAF, matcha, chai, chocolate, frappe and 20+ more: grams of base, ml of milk, ice and method for each drink. Free barista guide from The Base." },
  { route: "/downloads", title: "Product Catalogue and Specifications (PDF) | The Base", description: "Download The Base catalogue and 87 product specifications: ingredients, allergens, nutrition, doses, storage and packing. Free PDF, no registration." },
  { route: "/careers", title: "Careers at The Base | UAE Beverage Manufacturing", description: "Join The Base in UAE. Tell us about your experience in production, quality, logistics, sales, marketing or beverage development." },
  { route: "/request-samples", title: "Free Beverage Samples in UAE | The Base", description: "Request free samples of The Base drink bases for your café, hotel or chain. Doses and recipe cards included. UAE delivery in 2 to 3 working days." },
  { route: "/certificates", title: "Certificates: ISO 22000, HACCP, Halal, BRCGS | The Base", description: "The Base certificate numbers and dates: ISO 22000 and HACCP to May 2027, Halal to June 2028, Saudi Halal to December 2029. Copies on request." },
  { route: "/faq", title: "Frequently Asked Questions | The Base", description: "How to pay, get a tax invoice and return a product. UAE delivery AED 15, free from AED 200. Plus allergens, samples and private label." },
  { route: "/delivery-returns", title: "Delivery and Returns in the UAE | The Base", description: "UAE delivery AED 15, free from AED 200, next day for most orders. Return any unopened product within 14 days. How to report a problem with your order." },
  { route: "/cookie-policy", title: "Cookie Policy | The Base", description: "How The Base uses necessary storage, analytics and marketing consent. Manage your cookie preferences at any time." },
  {
    route: "/puree",
    title: "Fruit Purée UAE: Passion Fruit, Mango, Coconut | The Base",
    description:
      "Seven fruit purées in 950 ml bottles for smoothies, lemonades and desserts: mango, strawberry, passion fruit and more. 30 ml for a smoothie.",
  },
  {
    route: "/sauce",
    title: "White Chocolate Sauce, Chocolate & Caramel UAE | The Base",
    description:
      "Salted caramel, chocolate and white chocolate sauces for coffee and desserts in 1.89 L squeeze bottles. Private label available.",
  },
  {
    route: "/pure-powders",
    title: "Hojicha, Ube, Butterfly Pea & Matcha Powder UAE | The Base",
    description:
      "Pure hojicha, ube, butterfly pea, dragon fruit and matcha powders for cafés. One ingredient in a 100 g tin, 2 g a drink, 50 drinks.",
  },
  {
    route: "/add-ons",
    title: "Functional Add-ons for Café Drinks | The Base",
    description:
      "Seven pre-dosed functional sticks for drinks already on your menu: hydration, focus, recovery and calm. One stick per drink, no new recipes.",
  },
  {
    route: "/at-home",
    title: "Café Drinks at Home: 150 g Retail Pouches | The Base",
    description:
      "The same café recipes in 150 g pouches: matcha, chocolate, iced tea, chai, milkshake and cola. Buy online or stock them by your till.",
  },
];

const nativeByPath = new Map(NATIVE_ROUTES.map((definition) => [definition.route, definition]));

function nativePage({ route, title, description }: NativeRoute): SitePage {
  const canonical = publicUrl(`${SITE_ORIGIN}${route}`);
  const card = `/images/og-${lineSlug(route)}.jpg`;
  const image = fs.existsSync(path.join(process.cwd(), "public", card)) ? card : getProduct(lineSlug(route))?.image ?? "/images/tild3435-6364-4232-a539-303363373037__frame_1413375666_1.jpg";
  return {
    route,
    file: "",
    indexable: true,
    title: seoTitle(title),
    description: seoDescription(description),
    canonical,
    robots: "",
    openGraph: { url: canonical, title, description, type: "website", image: `${SITE_ORIGIN}${image}` },
    bodyHtml: "",
    headAssetsHtml: "",
    native: true,
    usesSharedShell: true,
  };
}

function useCurrentSalesPhone(source: string) {
  return applyCurrentFacts(source);
}

// Each product line has its own 1200x630 drink photo for social cards.
function lineOgImage(route: string) {
  const file = `/images/og-${lineSlug(route)}.jpg`;
  return /^\/[a-z-]+$/.test(route) && fs.existsSync(path.join(process.cwd(), "public", file)) ? `${SITE_ORIGIN}${file}` : null;
}

const DEFAULT_SHARE_IMAGE = "/images/tild3435-6364-4232-a539-303363373037__frame_1413375666_1.jpg";

/**
 * The picture a link shows in WhatsApp or LinkedIn when the page has none of its own:
 * the drink photo of its product line (a product, a recipe list of a line), else the picture of the home page.
 */
export function shareImage(route: string) {
  const [first, second, third] = route.slice(1).split("/");
  const line = first === "recipes" && second === "line" ? third : first;
  const card = `/images/og-${lineSlug(`/${line}`)}.jpg`;
  return `${SITE_ORIGIN}${line && fs.existsSync(path.join(process.cwd(), "public", card)) ? card : DEFAULT_SHARE_IMAGE}`;
}

export function getSitePage(route: string): SitePage | undefined {
  const native = nativeByPath.get(route);
  if (native) return nativePage(native);

  const definition = routeByPath.get(route);
  if (!definition) return undefined;

  const cached = pageCache.get(route);
  if (cached) return cached;

  const source = fs.readFileSync(path.join(exportRoot, definition.file), "utf8");
  const assetsMatch = source.match(/<!-- Assets -->([\s\S]*?)<\/head>/i);
  const rawBody = extractBody(source, definition.file);
  const usesSharedShell = true;

  const applyAll = (input: string, passes: ((value: string) => string)[]) =>
    passes.reduce((value, pass) => pass(value), input);

  const bodyHtml = applyAll(usesSharedShell ? stripShellRecords(rawBody) : rawBody, [
    (value) => removeInlineScriptContaining(value, '"twitter:card"'),
    (value) => removeInlineScriptContaining(value, "/api/tildafeed"),
    localizeHeroTailwind,
    removeLegacyAnalyticsRuntime,
    (value) => dropReplacedRecords(value, definition.file),
    (value) => dropTemplateDebris(value, definition.file),
    (value) => value.replace(/<a\b[^>]*\bhref=(["'])(?:(?:https?:\/\/(?:www\.)?thebasebev\.com)?\/?)#sample\1[^>]*>[\s\S]*?<\/a>/gi,
      (anchor) => anchor.replace(/\bhref=(["'])[^"']*#sample\1/i, 'href="/rnd#rnd-form"')
        .replace(/(?:request|get|order)(?: a)?(?: free)? samples?/gi, "My own Flavour")),
    retireLegacyPopups,
    relinkBlogPosts,
    (value) => normalizeContentLandmarks(value, definition.file),
    (value) => stabilizeCatalogRuntime(value, definition.file),
    deferLegacyImages,
    useResizedLegacyImages,
    (value) => replateCatalogCards(value, definition.file),
    promoteCriticalImages,
    scopeLegacyImagePasses,
    localizePageLinks,
    (value) => rewriteLegacyStructuredData(value, Boolean(getProduct(lineSlug(route)))),
    brandCaseHtml,
    useCurrentSalesPhone,
    cleanLegacyCopy,
  ]);

  const headAssetsHtml = applyAll(assetsMatch?.[1] ?? "", [
    useCurrentSalesPhone,
    (value) => removeInlineScriptContaining(value, "__tbCanonInit"),
    (value) => removeInlineScriptContaining(value, "/api/tildafeed"),
    removeLegacyAnalyticsRuntime,
    removeLegacyFontLinks,
    useResizedLegacyImages,
    (value) => preserveCatalogPrices(value, definition.file),
    (value) => stabilizeCatalogRuntime(value, definition.file),
    (value) => installCatalogFilterShim(value, definition.file),
    (value) => removeDeadLegacyRuntime(value, bodyHtml),
    (value) => value.replace(/<!--[\s\S]*?-->/g, (comment) => (/tildacdn\.(com|one)/i.test(comment) ? "" : comment)),
    // No requests to Tilda's CDN: every asset ships from our own domain.
    (value) => value.replace(/<script\b[^>]*\bsrc=["'][^"']*tildacdn\.(?:com|one)[^"']*["'][^>]*>\s*<\/script>|<link\b[^>]*\bhref=["'][^"']*tildacdn\.(?:com|one)[^"']*["'][^>]*>/gi, ""),
  ]);

  const seo = SEO_OVERRIDES[route];
  const result: SitePage = {
    ...definition,
    title: seoTitle(seo?.title ?? matchFirst(source, /<title[^>]*>([\s\S]*?)<\/title>/i)),
    description: seoDescription(seo?.description ?? meta(source, "description")),
    canonical: publicUrl(
      matchFirst(source, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i) ||
        `${SITE_ORIGIN}${definition.route === "/" ? "" : definition.route}`,
    ),
    robots: meta(source, "robots"),
    openGraph: {
      url: publicUrl(meta(source, "og:url")),
      title: seo?.title ?? meta(source, "og:title"),
      description: seo?.description ?? meta(source, "og:description"),
      type: meta(source, "og:type") || "website",
      image: lineOgImage(route) ?? toAbsoluteUrl(meta(source, "og:image")),
    },
    usesSharedShell,
    bodyHtml,
    headAssetsHtml,
  };

  pageCache.set(route, result);
  return result;
}

export const sitemapRoutes = friendlyRoutes.filter((definition) => definition.indexable);

export const nativeSitemapRoutes = NATIVE_ROUTES.map((definition) => definition.route);

export function getStaticSiteParams(prefix = "ae") {
  return [...new Set([...routeDefinitions, ...NATIVE_ROUTES].map((definition) => definition.route))].map((route) => ({
    path: route === "/" ? [prefix] : [prefix, ...route.slice(1).split("/")],
  }));
}
