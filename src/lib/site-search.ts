import { PRODUCTS } from "@/data/products";
import { SHOP_PRODUCTS } from "@/data/shop";
import skuFrontData from "@/data/sku-fronts.json";
import skuPathData from "@/data/sku-paths.json";
import { HIDDEN_LINES } from "@/lib/line-order";
import { lineTitle } from "@/lib/line-title";
import { matchByWords, searchWords } from "@/lib/search-text";
import { SITE_NAV, SITE_NAV_SECONDARY } from "@/lib/site-config";

export type SearchHit = { href: string; name: string; kind: "Page" | "Product" | "Flavour"; image: string | null };
type Entry = { hit: SearchHit; name: string; flavour: string; text: string; words: readonly string[] };

export const MAX_RESULTS = 12;
const skuPaths = skuPathData as Record<string, string>;
const skuFronts = skuFrontData as Record<string, string>;
// The 44px thumbnail in the search panel was loading the full pack shot: six of
// them, 302 KB, on every page of the site, for a panel nobody had opened. The
// menu variant is the same picture at about 5 KB and already exists for every line.
const packImage = (slug: string) => `/images/menu-${slug}.webp`;

const plain = (text: string) => searchWords(text).join(" ");

function entry(hit: SearchHit, flavour = "", extra = ""): Entry {
  return { hit, name: plain(hit.name), flavour: plain(flavour), text: plain(`${hit.name} ${hit.kind} ${extra}`), words: searchWords(hit.name) };
}

const LINES = PRODUCTS.filter((product) => !HIDDEN_LINES.has(product.slug));
const routes = new Map(LINES.map((product) => [product.slug, product.route]));

const lineEntries = LINES.map((product) =>
  entry({ href: product.route, name: product.name, kind: "Product", image: packImage(product.slug) }, "",
    [product.headline, product.description].filter(Boolean).join(" ")));

// One entry per flavour; a flavour without its own page opens the shop filtered by its name.
const flavourEntries = SHOP_PRODUCTS.filter((product) => !HIDDEN_LINES.has(product.slug)).flatMap((product) =>
  product.flavors.map((flavour) => {
    const key = `${product.slug}|${flavour}`;
    const name = lineTitle(product.name, flavour);
    return entry({ href: skuPaths[key] ?? `/shop?search=${encodeURIComponent(name)}`, name, kind: "Flavour",
      image: skuFronts[key] ?? packImage(product.slug) }, flavour, routes.get(product.slug));
  }));

const pageEntries = [...SITE_NAV, ...SITE_NAV_SECONDARY].map((item) =>
  entry({ href: item.href, name: item.label, kind: "Page", image: null }));

const INDEX: readonly Entry[] = [...lineEntries, ...flavourEntries, ...pageEntries];
export const PRODUCT_HITS: readonly SearchHit[] = lineEntries.map((item) => item.hit);

function rank(item: Entry, query: string, words: readonly string[]): number {
  if (item.name === query) return 0;
  if (item.flavour === query) return 1;
  if (item.name.startsWith(query)) return 2;
  if (item.name.includes(query)) return 3;
  if (words.every((word) => item.name.includes(word))) return 4;
  return words.every((word) => item.text.includes(word)) ? 5 : Number.POSITIVE_INFINITY;
}

// Every match, best first. The header shows the first MAX_RESULTS and links to the rest.
export function searchAll(input: string): SearchHit[] {
  const query = plain(input);
  if (!query) return [];
  const words = query.split(" ");
  const exact = INDEX.map((item) => ({ hit: item.hit, rank: rank(item, query, words) }))
    .filter((item) => Number.isFinite(item.rank))
    .sort((left, right) => left.rank - right.rank)
    .map((item) => item.hit);
  return exact.length ? exact : matchByWords(INDEX, query, (item) => item.words).map((item) => item.hit);
}

export function searchSite(input: string): SearchHit[] {
  return searchAll(input).slice(0, MAX_RESULTS);
}

export function resultLabel(count: number): string {
  return `${count} ${count === 1 ? "result" : "results"}`;
}
