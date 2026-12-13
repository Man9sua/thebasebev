// One-off generator for src/content/products/<line>.json. It only copies facts
// that already exist in the repo (catalogue, price list, product pages). Fields
// with no source stay null and are listed in the report as gaps.
import fs from "node:fs";
import path from "node:path";
import { CATALOG_PRODUCTS } from "../src/data/catalog";
import { SAMPLE_FLAVOURS } from "../src/data/sample-flavours";
import { SHOP_PRODUCTS } from "../src/data/shop";
import prices from "../src/data/shop-prices.json";
import details from "../src/data/product-details.json";

type Detail = {
  description?: string[];
  features?: { label: string; value: string }[];
  specs?: { label: string; value: string }[];
  calculation?: { rows: (string | boolean)[][] };
  usage?: { lines?: string[] };
  faq?: { question: string; answer: string }[];
};

const slugify = (value: string) => value.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const out = path.join("src", "content", "products");
const imagesRoot = path.join("public", "images", "products");

function flavourImages(line: string, flavour: string): string[] {
  const dir = path.join(imagesRoot, line);
  if (!fs.existsSync(dir)) return [];
  const key = slugify(flavour);
  const names = fs.readdirSync(dir).filter((file) => file.endsWith(".webp"));
  const match = (stem: string) => names.filter((file) => file.replace(/-\d+\.webp$/, "") === stem);
  for (const stem of [key, `tin-${key}`, `${line}-${key}`]) {
    const found = match(stem);
    if (found.length) {
      const largest = found.sort((a, b) => Number(b.match(/-(\d+)\.webp$/)?.[1] ?? 0) - Number(a.match(/-(\d+)\.webp$/)?.[1] ?? 0))[0];
      return [`/images/products/${line}/${largest}`];
    }
  }
  return [];
}

function dose(detail: Detail | undefined) {
  const rows = (detail?.calculation?.rows?.filter((row) => row[3] === true) ?? [])
    .sort((a, b) => Number(/^The Base/.test(String(b[0]))) - Number(/^The Base/.test(String(a[0]))));
  if (!rows.length) return null;
  return rows.map((row) => `${String(row[1]).replace(/(\d)(m?l|g)\b/gi, "$1 $2").replace(/mL/g, "ml")} ${String(row[0]).replace(/^The Base \((.+)\)$/, "$1 base").toLowerCase()}`).join(" + ");
}

for (const product of CATALOG_PRODUCTS) {
  const shop = SHOP_PRODUCTS.find((item) => item.slug === product.slug)!;
  const detail = (details as Record<string, Detail>)[product.slug];
  const priced = prices.records.filter((record) => record.slug === product.slug);
  const flavours = [...new Set([...(SAMPLE_FLAVOURS[product.slug] ?? []), ...priced.map((record) => record.flavor)])];
  const feature = (label: RegExp) => detail?.features?.find((item) => label.test(item.label))?.value ?? null;
  const spec = (label: RegExp) => detail?.specs?.find((item) => label.test(item.label))?.value ?? null;
  const data = {
    line: product.slug,
    name: shop.name,
    route: product.route,
    category: product.categoryId,
    pack: shop.format,
    description: detail?.description ?? [product.description],
    dose: dose(detail),
    prep: detail?.usage?.lines ?? [],
    servingsPerPack: spec(/proportion/i),
    servingSize: spec(/per serving/i),
    shelfLife: feature(/shelf life/i),
    faq: (detail?.faq ?? []).map(({ question, answer }) => ({ q: question, a: answer })),
    skus: flavours.map((flavour) => {
      const record = priced.find((item) => item.flavor === flavour);
      return {
        slug: slugify(flavour),
        flavour,
        sku: record?.sku ?? null,
        packGrams: record?.packGrams ?? null,
        gtin: null,
        ingredients: null,
        allergens: null,
        images: flavourImages(product.slug, flavour),
      };
    }),
  };
  fs.writeFileSync(path.join(out, `${product.slug}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
console.log(`Wrote ${CATALOG_PRODUCTS.length} product line files to ${out}`);
