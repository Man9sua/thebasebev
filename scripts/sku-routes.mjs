// SKU pages for the audits: <line route>/<slug> from src/content/products/*.json.
// listable (indexable, in the sitemap) needs the front pack shot or a working
// buy box; complete
// (Merchant Center feed) needs the first three photos and a price. Mirrors
// src/lib/sku-pages.ts.
import fs from "node:fs";
import path from "node:path";

const dir = "src/content/products";
const prices = JSON.parse(fs.readFileSync("src/data/shop-prices.json", "utf8")).records;
const availability = JSON.parse(fs.readFileSync("src/data/shop-payment-availability.json", "utf8"));

function hasFrame(id, index) {
  const stem = String(index + 1).padStart(2, "0");
  return ["webp", "avif", "jpg", "png"].some((ext) => fs.existsSync(path.join("public", "images", "products", id, `${stem}.${ext}`)));
}

export function readSkuRoutes() {
  return fs.readdirSync(dir).filter((file) => file.endsWith(".json")).map((file) => {
    const sku = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const priced = prices.some((row) => row.slug === sku.line && row.flavor === sku.flavour && row.unitAmount > 0);
    const feedPhotos = Array.from({ length: 3 }, (_, index) => hasFrame(sku.id, index)).every(Boolean);
    // Same two parts as sellable in src/lib/sku-pages.ts: a price and a payable row.
    const sellable = priced && availability.some((row) => row.slug === sku.line && row.flavor === sku.flavour && row.products);
    return {
      route: `${sku.lineRoute}/${sku.slug}`,
      listable: hasFrame(sku.id, 0) || sellable,
      complete: priced && feedPhotos,
    };
  });
}

/**
 * The routes a country built as its own site has in its own version: the pages and product lines
 * with a text in src/data/saudi-search.json, and the listable products of those lines.
 * Mirrors isSharedAcrossMarkets in src/lib/page-alternates.ts.
 */
export function readMarketRoutes() {
  const texts = JSON.parse(fs.readFileSync("src/data/saudi-search.json", "utf8"));
  const moved = JSON.parse(fs.readFileSync("src/data/line-routes.json", "utf8"));
  const lines = Object.keys(texts.lines).map((slug) => moved[slug] ?? `/${slug}`);
  const products = readSkuRoutes().filter(({ route, listable }) => listable && lines.includes(`/${route.split("/")[1]}`));
  return [...Object.keys(texts.pages), ...lines, ...products.map(({ route }) => route)];
}
