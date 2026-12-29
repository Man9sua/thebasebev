import { CATALOG_PRODUCTS, type CatalogProduct } from "./catalog";
import { SAMPLE_FLAVOURS } from "./sample-flavours";
import { getProductPackshot } from "./product-packshots";
import shopPrices from "./shop-prices.json";

export { SHOP_MAX_QUANTITY, SHOP_MAX_LINES } from "../lib/shop-limits";
export type ShopKind = "products" | "samples";
export type ShopProduct = CatalogProduct & { flavors: readonly string[]; format: string };

const featured = ["milkshake", "iced-tea", "cordial", "matcha", "raf-coffee", "chocolate"];
const featuredRank = new Map(featured.map((slug, index) => [slug, index]));
const formats: Readonly<Record<string, string>> = {
  tea: "100 × 1 g sachets", "sugar-free": "100 × 1 g sachets", puree: "950 ml bottle", sauce: "1.89 L bottle",
  "colour-collection": "100 g tin", "add-ons": "1–5 g sticks", electrolyte: "Sticks, packs and bulk", "at-home": "150 g pouch", garnish: "100 g pouch",
};
// A flavour can be bought when it has a sample entry or a price of its own: the stick boxes
// of At Home have a price but are no sample flavour, and the cart refused them.
const priced = new Map<string, string[]>();
for (const { slug, flavor } of shopPrices.records) priced.set(slug, [...(priced.get(slug) ?? []), flavor]);
const flavoursOf = (slug: string) => [...new Set([...(SAMPLE_FLAVOURS[slug] ?? []), ...(priced.get(slug) ?? [])])];

const names: Readonly<Record<string, string>> = { jam: "Jam", garnish: "Garnish", topping: "Cold Foam", "sugar-syrup": "Syrup" };

export const SHOP_PRODUCTS: readonly ShopProduct[] = [...CATALOG_PRODUCTS]
  .sort((left, right) => (featuredRank.get(left.slug) ?? featured.length) - (featuredRank.get(right.slug) ?? featured.length))
  .map((product) => ({
    ...product,
    name: names[product.slug] ?? product.name,
    image: getProductPackshot(product.slug)?.src ?? null,
    flavors: flavoursOf(product.slug),
    format: formats[product.slug] ?? "500 g pouch",
  }));

const productsBySlug = new Map(SHOP_PRODUCTS.map((product) => [product.slug, product]));
export function getShopProduct(slug: string): ShopProduct | undefined { return productsBySlug.get(slug); }
