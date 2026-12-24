import { DISTRIBUTOR_MARKETS } from "../data/distributor-markets";
import { SELF_RENDERED_MARKETS } from "./markets";
import retiredRoutes from "../data/retired-routes.json";

const RETIRED_ROUTES: Readonly<Record<string, string>> = retiredRoutes;

export const DEFAULT_COUNTRY_CODE = "AE";
export const COUNTRY_CODES = DISTRIBUTOR_MARKETS.map(({ code }) => code);
export const COUNTRY_ALIAS_PREFIXES = COUNTRY_CODES
  .filter((code) => code !== DEFAULT_COUNTRY_CODE)
  .map((code) => code.toLowerCase());

/**
 * The markets that are served by rewriting them onto the UAE pages. A market
 * with pages of its own is not among them: rewriting it would serve the UAE
 * document under its URL, which is how /sa came to show Dubai contacts to
 * every crawler.
 */
export const COUNTRY_REWRITE_PREFIXES = COUNTRY_ALIAS_PREFIXES.filter(
  (prefix) => !SELF_RENDERED_MARKETS.includes(prefix.toUpperCase()),
);

/** Lower-case prefixes of markets that are built as their own site. */
export const SELF_RENDERED_PREFIXES = SELF_RENDERED_MARKETS.map((code) => code.toLowerCase());

const countryCodes = new Set(COUNTRY_CODES);
const countryPrefix = /^\/([a-z]{2})(?=\/|$)/i;
const reservedSegments = "api|_next|__static_pages|images|css|js|video|files|fonts|checkout";
const reservedFiles = "robots\\.txt|sitemap\\.xml|rss\\.xml|llms\\.txt|favicon\\.ico";
const reservedPath = new RegExp(`^/(?:${reservedSegments})(?:/|$)|^/(?:${reservedFiles})$`, "i");

export const COUNTRY_DOCUMENT_PATH_PATTERN = `(?!(?:${reservedSegments})(?:/|$)|(?:${reservedFiles})$).+`;

function splitHref(href: string) {
  const suffixAt = href.search(/[?#]/);
  return suffixAt < 0
    ? { pathname: href, suffix: "" }
    : { pathname: href.slice(0, suffixAt), suffix: href.slice(suffixAt) };
}

function pathCountry(pathname: string) {
  const match = countryPrefix.exec(pathname);
  if (!match) return null;
  const code = match[1].toUpperCase();
  return countryCodes.has(code) ? { code, prefix: match[0] } : null;
}

function documentPath(pathname: string) {
  const country = pathCountry(pathname);
  const route = country ? pathname.slice(country.prefix.length) || "/" : pathname;
  let decodedRoute: string;
  try {
    decodedRoute = decodeURIComponent(route);
  } catch {
    return null;
  }
  if (decodedRoute.includes("\\") || reservedPath.test(decodedRoute)) return null;
  return { country, route };
}

export function countryCodeFromPath(pathname: string) {
  return pathCountry(splitHref(pathname).pathname)?.code ?? DEFAULT_COUNTRY_CODE;
}

export function countryPath(href: string, code: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const { pathname } = splitHref(href);
  const country = pathCountry(pathname);
  if (country && country.code !== DEFAULT_COUNTRY_CODE) return href;
  return switchCountryPath(href, code);
}

export function switchCountryPath(href: string, code: string) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const { pathname, suffix } = splitHref(href);
  const parsed = documentPath(pathname);
  if (!parsed) return href;
  const requested = code.toUpperCase();
  const country = countryCodes.has(requested) ? requested : DEFAULT_COUNTRY_CODE;
  const route = RETIRED_ROUTES[parsed.route] ?? parsed.route;
  return `/${country.toLowerCase()}${route === "/" ? "" : route}${suffix}`;
}

export function retiredRouteRedirect(pathname: string) {
  const country = pathCountry(pathname);
  const route = country ? pathname.slice(country.prefix.length) || "/" : pathname;
  const replacement = RETIRED_ROUTES[route];
  if (!replacement) return null;
  return `/${(country?.code ?? DEFAULT_COUNTRY_CODE).toLowerCase()}${replacement}`;
}

export const RETIRED_ROUTE_REDIRECTS = Object.entries(RETIRED_ROUTES).flatMap(([route, replacement]) => [
  { source: route, destination: `/${DEFAULT_COUNTRY_CODE.toLowerCase()}${replacement}` },
  ...COUNTRY_CODES.map((code) => ({
    source: `/${code.toLowerCase()}${route}`,
    destination: `/${code.toLowerCase()}${replacement}`,
  })),
]);

export function toDefaultCountryPath(pathname: string) {
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return pathname;
  const parsed = documentPath(pathname);
  if (!parsed?.country || parsed.country.code === DEFAULT_COUNTRY_CODE) return pathname;
  // A market built as its own site has documents of its own. Mapping it onto
  // the UAE here serves Dubai contacts under its prefix and hides anything it
  // has that the UAE does not, such as the Arabic pages under /sa/ar.
  if (SELF_RENDERED_MARKETS.includes(parsed.country.code)) return pathname;
  return `/ae${parsed.route === "/" ? "" : parsed.route}`;
}
