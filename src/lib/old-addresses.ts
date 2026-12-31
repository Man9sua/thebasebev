import legacyPosts from "../data/legacy-post-redirects.json";
import legacyRoutes from "../data/legacy-route-redirects.json";
import lineRoutes from "../data/line-routes.json";
import oldPostIds from "../data/old-post-ids.json";
import publicRoutes from "../data/public-route-paths.json";
import retiredRoutes from "../data/retired-routes.json";
import translatedPages from "../data/translated-pages.json";
import { DISTRIBUTOR_MARKETS } from "../data/distributor-markets";

/**
 * Addresses of the first site that Google and old links still ask for.
 * Search Console listed 178 of them as "Not found" in December 2026.
 *
 * An exact old address belongs in a redirect list. These are the families no
 * list can hold: a post whose title changed, a product of the old shop, the
 * old language folders. Each rule answers with the route as it is today,
 * without the country: "/blog/x", "/ar/matcha".
 */

const RETIRED: Readonly<Record<string, string>> = retiredRoutes;
const LINE_ROUTES: Readonly<Record<string, string>> = lineRoutes;
const LEGACY = new Map(legacyRoutes.map(({ source, destination }) => [source, destination]));
const ROUTES = new Set<string>(publicRoutes);
// A language code that is also a market's country code (uz is Uzbekistan) is a country folder,
// /uz/matcha, never an old language folder.
const MARKETS = new Set(DISTRIBUTOR_MARKETS.map(({ code }) => code.toLowerCase()));
const LANGUAGES = translatedPages.codes.filter((code) => !MARKETS.has(code)).join("|");
const TRANSLATED = new Set([...translatedPages.pages, ...translatedPages.lines.map((line) => LINE_ROUTES[line] ?? `/${line}`)]);

// Tilda kept the id of a post and rebuilt the rest of its address from the title.
const POSTS = new Map<string, string>([
  ...legacyPosts.map(({ source, destination }) => [source.split("/")[2].split("-")[0], destination] as [string, string]),
  ...Object.entries(oldPostIds as Record<string, string>),
]);

const OLD_POST = new RegExp(`^(?:/(?:ae|${LANGUAGES}))?/tpost/([a-z0-9]+)-`);
const OLD_PRODUCT = /(?:^|\/)tproduct\/\d+-([a-z0-9-]+)$/;
const OLD_RECIPES = new RegExp(`^(?:/(?:ae|${LANGUAGES}))?/resources/recipes(?:/|$)`);
const OLD_LANGUAGE = new RegExp(`^/(${LANGUAGES})(/.*)?$`);
const NUMBERED_COPY = /^(\/[a-z0-9-]+)-0$/;

/** A route of the first site under the name it has now. */
const current = (route: string) => RETIRED[route] ?? LEGACY.get(route) ?? route;

export function oldAddress(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";

  const post = OLD_POST.exec(path);
  const article = post && POSTS.get(post[1]);
  if (article) return article;
  // A post written after the move has the id only in our data. If someone finds that address, the article is one step away.
  const slug = post && path.slice(path.indexOf(post[1]) + post[1].length + 1);
  if (slug && ROUTES.has(`/blog/${slug}`)) return `/blog/${slug}`;

  const product = OLD_PRODUCT.exec(path);
  if (product) {
    const line = current(`/${product[1]}`);
    return ROUTES.has(line) ? line : "/shop";
  }

  if (OLD_RECIPES.test(path)) return "/recipes";

  // A language was a folder of its own, /ar/matcha. Now it lives inside a country: /ae/ar/matcha.
  const language = OLD_LANGUAGE.exec(path);
  if (language) {
    const route = current(language[2] ?? "/");
    return TRANSLATED.has(route) && route !== "/" ? `/${language[1]}${route}` : `/${language[1]}`;
  }

  // Tilda numbered the copy of a page: /chai-latte-0.
  const copy = NUMBERED_COPY.exec(path);
  if (copy && ROUTES.has(current(copy[1]))) return current(copy[1]);

  return null;
}
