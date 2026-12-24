import { SAUDI_LINES, SAUDI_PAGES } from "@/data/saudi-search";
import { languageAlternates } from "@/i18n/languages";
import { arabicPageForEnglish, arabicUrl } from "@/lib/arabic-pages";
import { lineRoute } from "@/lib/line-routes";
import { SELF_RENDERED_MARKETS } from "@/lib/markets";
import { publicPath, SITE_ORIGIN } from "@/lib/site-paths";

export function marketPath(code: string, route: string) {
  const prefix = `/${code.toLowerCase()}`;
  return route === "/" ? prefix : `${prefix}${route}`;
}

// What a country has in its own version: the pages written for it (src/data/saudi-search.json).
// Those are the home page, the catalogue, the contacts, the product lines with a text for that
// country and the products of those lines, which there have no UAE price and name the distributor.
// Everything else (articles, terms, recipes, calculators in dirhams, UAE delivery, the Dubai showroom,
// a line nobody has written for that country yet) is a copy of the UAE page. A copy has one address
// for search, the UAE one: it is not in hreflang and not in the sitemap of the country.
const OWN_PAGES = new Set(Object.keys(SAUDI_PAGES));
const OWN_LINES = new Set(Object.keys(SAUDI_LINES).map(lineRoute));

/** True for a page a country shows as a copy of the UAE page, without anything of its own. */
export function isSharedAcrossMarkets(route: string) {
  if (OWN_PAGES.has(route)) return false;
  // A line is /matcha, a product of it is /matcha/matcha-pure-500g. Nothing lies deeper.
  const [line, , deeper] = route.slice(1).split("/");
  return deeper !== undefined || !OWN_LINES.has(`/${line}`);
}

/** hreflang of one route: every country and language that has it. All of them print the same list. */
export function pageAlternates(route: string) {
  const languages: Record<string, string> = {
    "en-AE": `${SITE_ORIGIN}${publicPath(route)}`,
  };
  for (const code of isSharedAcrossMarkets(route) ? [] : SELF_RENDERED_MARKETS) {
    languages[`en-${code}`] = `${SITE_ORIGIN}${marketPath(code, route)}`;
  }

  // The pages that also exist in Arabic for Saudi Arabia. Without the pair, Google has an
  // Arabic page and an English page covering the same thing on one site and
  // picks whichever it likes.
  const arabic = arabicPageForEnglish(route);
  if (arabic) {
    languages["ar-SA"] = arabicUrl(arabic.slug);
  }

  Object.assign(languages, languageAlternates(route, SITE_ORIGIN));

  languages["x-default"] = languages["en-AE"];
  return languages;
}
