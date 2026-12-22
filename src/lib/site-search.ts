import { PRODUCTS } from "@/data/products";
import { SHOP_PRODUCTS } from "@/data/shop";
import skuFrontData from "@/data/sku-fronts.json";
import skuPathData from "@/data/sku-paths.json";
import { HIDDEN_LINES } from "@/lib/line-order";
import { SITE_NAV, SITE_NAV_SECONDARY } from "@/lib/site-config";

export type SearchHit = { href: string; name: string; kind: "Page" | "Product" | "Flavour"; image: string | null };
type Entry = { hit: SearchHit; name: string; flavour: string; text: string };

const MAX_RESULTS = 12;
const skuPaths = skuPathData as Record<string, string>;
const skuFronts = skuFrontData as Record<string, string>;
const packImage = (slug: string) => `/images/pack-${slug}.webp`;

function entry(hit: SearchHit, flavour = "", extra = ""): Entry {
  return { hit, name: hit.name.toLowerCase(), flavour: flavour.toLowerCase(), text: `${hit.name} ${hit.kind} ${extra}`.toLowerCase() };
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
    const name = `${product.name} ${flavour}`;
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

export function searchSite(input: string): SearchHit[] {
  const query = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!query) return [];
  const words = query.split(" ");
  return INDEX.map((item) => ({ hit: item.hit, rank: rank(item, query, words) }))
    .filter((item) => Number.isFinite(item.rank))
    .sort((left, right) => left.rank - right.rank)
    .slice(0, MAX_RESULTS)
    .map((item) => item.hit);
}

export function resultLabel(count: number): string {
  return `${count} ${count === 1 ? "result" : "results"}`;
}
