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

// How far a typed word may be from a real one: one slip in a short word, two in a
// long one. "choclate" is one deletion from "chocolate", "mathca" one swap from
// "matcha" — both found nothing at all before.
function allowedSlips(word: string) {
  return word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
}

// Damerau-Levenshtein, abandoned as soon as a row cannot come in under the limit.
// Swapped letters count as one slip, not two: on a phone keyboard "mathca" for
// "matcha" is the commonest way to mistype it, and plain Levenshtein scores it 2.
function withinSlips(typed: string, real: string, limit: number): boolean {
  if (Math.abs(typed.length - real.length) > limit) return false;
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: real.length + 1 }, (_value, index) => index);
  for (let i = 1; i <= typed.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= real.length; j += 1) {
      const substitution = previous[j - 1]! + (typed[i - 1] === real[j - 1] ? 0 : 1);
      row[j] = Math.min(previous[j]! + 1, row[j - 1]! + 1, substitution);
      if (i > 1 && j > 1 && typed[i - 1] === real[j - 2] && typed[i - 2] === real[j - 1]) {
        row[j] = Math.min(row[j]!, beforePrevious[j - 2]! + 1);
      }
    }
    if (Math.min(...row) > limit) return false;
    beforePrevious = previous;
    previous = row;
  }
  return previous[real.length]! <= limit;
}

function nearlyMatches(item: Entry, words: readonly string[]): boolean {
  const names = `${item.name} ${item.flavour}`.split(/[\s/-]+/).filter(Boolean);
  return words.every((word) => {
    const limit = allowedSlips(word);
    return limit > 0 && names.some((name) => withinSlips(word, name, limit));
  });
}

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
  const matches = INDEX.map((item) => ({ hit: item.hit, rank: rank(item, query, words) }))
    .filter((item) => Number.isFinite(item.rank));
  // Only when nothing matched: a misspelt flavour used to return an empty panel,
  // and the customer has no way to know they were one letter away from the product.
  const results = matches.length > 0 ? matches
    : INDEX.filter((item) => nearlyMatches(item, words)).map((item) => ({ hit: item.hit, rank: 6 }));
  return results
    .sort((left, right) => left.rank - right.rank)
    .slice(0, MAX_RESULTS)
    .map((item) => item.hit);
}

export function resultLabel(count: number): string {
  return `${count} ${count === 1 ? "result" : "results"}`;
}
