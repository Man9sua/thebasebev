// SKU pages for the audits: <line route>/<slug> from src/content/products/*.json.
// A page is complete (indexable, in the sitemap) only when all 7 photos, the
// price and the nutrition facts exist; mirrors src/lib/sku-pages.ts.
import fs from "node:fs";
import path from "node:path";

const dir = "src/content/products";
const prices = JSON.parse(fs.readFileSync("src/data/shop-prices.json", "utf8")).records;

function hasFrame(id, index) {
  const stem = String(index + 1).padStart(2, "0");
  return ["webp", "avif", "jpg", "png"].some((ext) => fs.existsSync(path.join("public", "images", "products", id, `${stem}.${ext}`)));
}

export function readSkuRoutes() {
  return fs.readdirSync(dir).filter((file) => file.endsWith(".json")).map((file) => {
    const sku = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const priced = prices.some((row) => row.slug === sku.line && row.flavor === sku.flavour && row.unitAmount > 0);
    const photos = Array.from({ length: 7 }, (_, index) => hasFrame(sku.id, index)).every(Boolean);
    return { route: `${sku.lineRoute}/${sku.slug}`, complete: priced && photos && Array.isArray(sku.nutrition) };
  });
}
