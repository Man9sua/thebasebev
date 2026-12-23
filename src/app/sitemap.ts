import type { MetadataRoute } from "next";
import { BLOG_PAGE_COUNT, BLOG_POSTS, blogPagePath } from "@/data/blog";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { PRODUCTS } from "@/data/products";
import { LANGUAGES, languageAlternates, languagePath, TRANSLATED_ROUTES } from "@/i18n/languages";
import { ARABIC_PAGES, arabicUrl } from "@/lib/arabic-pages";
import { SELF_RENDERED_MARKETS } from "@/lib/markets";
import { nativeSitemapRoutes, SITE_ORIGIN, sitemapRoutes } from "@/lib/site-pages";
import { publicPath } from "@/lib/site-paths";
import { SKU_PAGES } from "@/lib/sku-pages";
import { RECIPE_LINES, RECIPES } from "@/lib/recipes";

const auditedLastModified = {
  "/": "2026-08-20T20:38:39+00:00",
  "/contacts": "2026-08-20T14:18:43+00:00",
  "/about-us": "2026-08-20T14:18:45+00:00",
  "/resources": "2026-08-20T14:18:46+00:00",
  "/distributors": "2026-08-20T14:18:49+00:00",
  "/resources/blog": "2026-08-20T14:18:50+00:00",
  "/private-labeling": "2026-08-20T14:18:53+00:00",
  "/sitemap": "2026-08-20T14:18:55+00:00",
  "/resources/glossary": "2026-08-20T14:18:56+00:00",
  "/resources/tools": "2026-08-20T14:18:57+00:00",
  "/rnd": "2026-08-20T14:19:00+00:00",
  "/raf-coffee": "2026-08-20T14:19:05+00:00",
  "/cream-latte": "2026-08-20T14:19:06+00:00",
  "/chai-latte": "2026-08-20T14:19:08+00:00",
  "/milkshake": "2026-08-20T14:19:09+00:00",
  "/frappe": "2026-08-20T14:19:11+00:00",
  "/iced-tea": "2026-08-20T14:19:12+00:00",
  "/cordial": "2026-08-20T14:19:14+00:00",
  "/topping": "2026-08-20T14:19:15+00:00",
  "/matcha": "2026-08-20T14:19:16+00:00",
  "/chocolate": "2026-08-20T14:19:18+00:00",
  "/sugar-syrup": "2026-08-20T14:19:19+00:00",
  "/vending": "2026-08-20T14:19:20+00:00",
  "/jam": "2026-08-20T14:19:22+00:00",
  "/garnish": "2026-08-20T14:19:23+00:00",
  "/sugar-free": "2026-08-20T14:19:25+00:00",
  "/tea": "2026-08-20T14:19:26+00:00",
  "/shop": "2026-12-07",
} as const;

const UPDATED_LAST_MODIFIED = "2026-10-07T00:00:00+00:00";
const ARABIC_LAST_MODIFIED = "2026-12-21T00:00:00+00:00";
// Titles, texts and structure rewritten for UAE searches.
const SEARCH_UPDATE = "2026-12-23T00:00:00.000Z";
const searchRoutes = new Set(["/", "/about-us", "/rnd", "/resources", "/resources/tools", "/showroom", "/request-samples", "/certificates", ...PRODUCTS.map((product) => product.route)]);
const NEW_ROUTES = new Set(["/for-chains", "/factory", "/masterclasses", "/downloads", "/my-menu", "/menu-check", "/chain-calculator", "/base-vs-syrup-vs-scratch"]);
const updatedRoutes = new Set(["/about-us", "/private-labeling", "/resources", "/sitemap", "/distributors", ...PRODUCTS.map((product) => product.route)]);

/**
 * The same page in every market that has its own version of it.
 *
 * Search engines use these to serve the Saudi page to a search in Saudi
 * Arabia and the UAE page everywhere else. Listing only the UAE URL, which is
 * what this did before, leaves the market pages looking like duplicates.
 */
function languages(url: string) {
  const route = url.startsWith(`${SITE_ORIGIN}/ae`) ? url.slice(`${SITE_ORIGIN}/ae`.length) || "/" : null;
  const entries: Record<string, string> = { "en-AE": url, "x-default": url };
  if (route) {
    for (const code of SELF_RENDERED_MARKETS) {
      const prefix = `${SITE_ORIGIN}/${code.toLowerCase()}`;
      entries[`en-${code}`] = route === "/" ? prefix : `${prefix}${route}`;
    }
  }
  return { languages: { ...entries, ...(route ? languageAlternates(route, SITE_ORIGIN) : {}) } };
}

/** Every UAE entry, repeated under each market that is built as its own site. */
function marketEntries(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return SELF_RENDERED_MARKETS.flatMap((code) =>
    entries
      .filter((entry) => entry.url.startsWith(`${SITE_ORIGIN}/ae`))
      .map((entry) => ({
        ...entry,
        url: `${SITE_ORIGIN}/${code.toLowerCase()}${entry.url.slice(`${SITE_ORIGIN}/ae`.length)}`,
      })),
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  if (sitemapRoutes.length !== 28) {
    throw new Error(`Expected 28 audited sitemap routes, received ${sitemapRoutes.length}.`);
  }

  const publicPages = sitemapRoutes.map(({ route }) => {
    const lastModified = auditedLastModified[route as keyof typeof auditedLastModified];

    if (!lastModified) {
      throw new Error(`Missing audited sitemap lastmod for ${route}.`);
    }

    return {
      url: `${SITE_ORIGIN}${publicPath(route)}`,
      lastModified: searchRoutes.has(route) ? SEARCH_UPDATE : updatedRoutes.has(route) ? UPDATED_LAST_MODIFIED : lastModified,
      alternates: languages(`${SITE_ORIGIN}${publicPath(route)}`),
    };
  });

  const nativePages = nativeSitemapRoutes.map((route) => ({
    url: `${SITE_ORIGIN}${publicPath(route)}`,
    lastModified: searchRoutes.has(route) || NEW_ROUTES.has(route) ? SEARCH_UPDATE : UPDATED_LAST_MODIFIED,
    alternates: languages(`${SITE_ORIGIN}${publicPath(route)}`),
  }));

  const glossaryArticles = GLOSSARY_ENTRIES.map((entry) => ({
    url: `${SITE_ORIGIN}${publicPath(entry.path)}`,
    lastModified: `${entry.published}T00:00:00.000Z`,
    alternates: languages(`${SITE_ORIGIN}${publicPath(entry.path)}`),
  }));

  const blogArticles = BLOG_POSTS.map((post) => ({
    url: `${SITE_ORIGIN}${publicPath(post.path)}`,
    lastModified: `${post.modified ?? post.published}T00:00:00.000Z`,
    alternates: languages(`${SITE_ORIGIN}${publicPath(post.path)}`),
  }));

  const blogPages = Array.from({ length: BLOG_PAGE_COUNT - 1 }, (_, index) => {
    const url = `${SITE_ORIGIN}${publicPath(blogPagePath(index + 2))}`;
    return { url, lastModified: `${BLOG_POSTS[0]?.published ?? "2026-12-13"}T00:00:00.000Z`, alternates: languages(url) };
  });

  const SKU_LAST_MODIFIED = "2026-12-13T00:00:00.000Z";
  const skuPages = SKU_PAGES.filter((page) => page.listable).map((page) => ({
    url: `${SITE_ORIGIN}${publicPath(page.path)}`,
    lastModified: SKU_LAST_MODIFIED,
    alternates: languages(`${SITE_ORIGIN}${publicPath(page.path)}`),
  }));

  const recipePages = [
    { route: "/recipes", lastModified: RECIPES[0]?.updated_at ?? "2026-12-13" },
    ...RECIPE_LINES.map((line) => ({ route: line.path, lastModified: RECIPES.find((recipe) => recipe.line === line.slug)?.updated_at ?? "2026-12-13" })),
    ...RECIPES.map((recipe) => ({ route: recipe.path, lastModified: recipe.updated_at })),
  ].map(({ route, lastModified }) => ({
    url: `${SITE_ORIGIN}${publicPath(route)}`,
    lastModified: `${lastModified}T00:00:00.000Z`,
    alternates: languages(`${SITE_ORIGIN}${publicPath(route)}`),
  }));

  // The Arabic section is six pages of its own, not a copy of the English
  // tree, so it is listed directly rather than repeated per market.
  const arabicPages = ARABIC_PAGES.map((page) => {
    const english = `${SITE_ORIGIN}/sa${page.english === "/" ? "" : page.english}`;
    return {
      url: arabicUrl(page.slug),
      lastModified: ARABIC_LAST_MODIFIED,
      alternates: {
        languages: { "ar-SA": arabicUrl(page.slug), "en-SA": english, "x-default": english },
      },
    };
  });

  // The same UAE pages in Arabic, Russian and Malay. Each one names its English original.
  const translatedPages = LANGUAGES.flatMap(({ code }) => TRANSLATED_ROUTES.map((route) => ({
    url: `${SITE_ORIGIN}${languagePath(route, code)}`,
    lastModified: "2026-12-23T00:00:00.000Z",
    alternates: languages(`${SITE_ORIGIN}${publicPath(route)}`),
  })));

  const uae = [...publicPages, ...nativePages, ...skuPages, ...recipePages, ...glossaryArticles, ...blogArticles, ...blogPages];
  return [...uae, ...marketEntries(uae), ...arabicPages, ...translatedPages].map((entry) => ({ ...entry, lastModified: new Date(entry.lastModified ?? UPDATED_LAST_MODIFIED).toISOString() }));
}
