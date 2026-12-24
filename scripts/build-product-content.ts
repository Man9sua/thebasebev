// Generator for src/content/products/<sku>.json (one file per SKU) and the
// typed index. It only copies facts that already exist in the repo: catalogue,
// price list, product page specs and FAQ. Every field without a source stays
// null and shows as "Coming soon" on the page. Rerun after adding flavours or
// pack photos; existing JSON files are never overwritten.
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
  faq?: { question: string; answer: string }[];
};

const slugify = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9.]+/g, "-").replace(/\./g, "-").replace(/^-|-$/g, "");
const out = path.join("src", "content", "products");

function dose(detail: Detail | undefined) {
  const rows = (detail?.calculation?.rows?.filter((row) => row[3] === true) ?? [])
    .sort((a, b) => Number(/^The Base/.test(String(b[0]))) - Number(/^The Base/.test(String(a[0]))));
  if (!rows.length) return null;
  return rows.map((row) => `${String(row[1]).replace(/(\d)(m?l|g)\b/gi, "$1 $2").replace(/mL/g, "ml")} ${String(row[0]).replace(/^The Base \((.+)\)$/, "$1 base").toLowerCase()}`).join(" + ");
}

function packShort(format: string, grams: number | null) {
  const sachets = /^(\d+)\s*×\s*(\d+)\s*g/.exec(format);
  if (sachets) return `${sachets[1]} × ${sachets[2]} g`;
  if (grams) return `${grams} g`;
  const single = /^(\d+(?:\.\d+)?)\s*(g|ml|L)\b/.exec(format);
  return single ? `${single[1]} ${single[2]}` : null;
}

// Renamed flavours keep their published page address.
const KEPT_SLUGS: Record<string, string> = { "sauce|Salted Caramel": "sauces-caramel-1-89l" };

const files: string[] = [];
const pathMap: Record<string, string> = {};
const codeMap: Record<string, string> = {};
const frontMap: Record<string, string> = {};
for (const product of CATALOG_PRODUCTS) {
  const shop = SHOP_PRODUCTS.find((item) => item.slug === product.slug)!;
  const detail = (details as Record<string, Detail>)[product.slug];
  const priced = prices.records.filter((record) => record.slug === product.slug);
  const flavours = [...new Set([...(SAMPLE_FLAVOURS[product.slug] ?? []), ...priced.map((record) => record.flavor)])];
  const feature = (label: RegExp) => detail?.features?.find((item) => label.test(item.label))?.value ?? null;
  const spec = (label: RegExp) => detail?.specs?.find((item) => label.test(item.label))?.value ?? null;
  const lineWords = shop.name.toLowerCase().split(/\s+/).filter((word) => word.length > 2);
  for (const flavour of flavours) {
    const record = priced.find((item) => item.flavor === flavour);
    const short = packShort(shop.format, record?.packGrams ?? null);
    const flavourHasLine = lineWords.some((word) => flavour.toLowerCase().includes(word));
    const base = flavourHasLine ? flavour : `${shop.name} ${flavour}`;
    // The address follows the name on the pack: Cold Foam, not Topping, and "ube-powder-100g".
    // Old addresses redirect from src/data/retired-routes.json.
    const size = short?.replace(/\s/g, "").replace("×", "x");
    const named = (name: string) => slugify([name, size].filter(Boolean).join(" "));
    const slug = KEPT_SLUGS[`${product.slug}|${flavour}`]
      ?? (product.slug === "colour-collection" ? named(`${flavour} powder`)
        : product.slug === "topping" ? named(`Cold Foam ${flavour}`)
        : named(base));
    // The file and the photo folder keep the id they were made with.
    const firstName = { topping: `Topping ${flavour}`, "colour-collection": `Colour Collection ${flavour}` }[product.slug];
    const id = record?.sku ?? (firstName ? named(firstName) : slug);
    const cups = spec(/proportion/i);
    const data = {
      id,
      sku: record?.sku ?? null,
      slug,
      line: product.slug,
      lineName: shop.name,
      lineRoute: product.route,
      flavour,
      name: [base, short].filter(Boolean).join(" "),
      pack: shop.format.replace(/^\d+(?:\.\d+)?\s*(?:g|ml|L)\b/, short ?? "$&"),
      packGrams: record?.packGrams ?? null,
      gtin: null,
      description: detail?.description ?? [product.description],
      numbers: {
        dose: dose(detail),
        cupsPerPack: cups ? cups.replace(/^1 Doypack =\s*/i, "").replace(/Cups$/, "cups") : null,
        prepTime: spec(/prep time/i),
        shelfLife: feature(/shelf life/i),
      },
      recipes: { hot: null, iced: null, frappe: null },
      nutrition: null,
      ingredients: null,
      allergens: null,
      storage: null,
      packaging: { unitsPerCarton: null, cartonWeight: null, cartonSize: null, pallet: null },
      specSheet: null,
      faq: (detail?.faq ?? []).map(({ question, answer }) => ({ q: question, a: answer })),
    };
    const file = path.join(out, `${id}.json`);
    // Copied product text is US English in places; the site writes "flavour".
    const json = JSON.stringify(data, null, 2).replace(/\b([Ff])lavor(s|ful)?\b/g, "$1lavour$2");
    if (!fs.existsSync(file)) fs.writeFileSync(file, `${json}\n`);
    files.push(id);
    const stored = JSON.parse(fs.readFileSync(file, "utf8")) as { lineRoute: string; slug: string; sku: string | null; id: string };
    pathMap[`${product.slug}|${flavour}`] = `${stored.lineRoute}/${stored.slug}`;
    codeMap[`${product.slug}|${flavour}`] = stored.sku ?? stored.id;
    const front = `/images/products/${id}/01-400.webp`;
    if (fs.existsSync(path.join("public", front))) frontMap[`${product.slug}|${flavour}`] = front;
  }
}
const ident = (index: number) => `p${index}`;
const index = `// Generated by scripts/build-product-content.ts. One import per SKU file.
${files.map((id, i) => `import ${ident(i)} from "./${id}.json";`).join("\n")}

export const PRODUCT_FILES: readonly unknown[] = [${files.map((_file, i) => ident(i)).join(", ")}];
`;
fs.writeFileSync(path.join(out, "files.ts"), index);
// Key order follows whichever product file was read first, so the generated maps
// differed run to run and every regeneration showed a diff that changed nothing.
const sorted = (map: Record<string, string>) => Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
// Small line|flavour → page map for client components (shop grid), so they do not load every SKU file.
fs.writeFileSync(path.join("src", "data", "sku-paths.json"), `${JSON.stringify(sorted(pathMap), null, 2)}\n`);
// Same keys → the code the Merchant Center feed publishes as g:id, so analytics
// items and Shopping items are the same product to Google.
fs.writeFileSync(path.join("src", "data", "sku-codes.json"), `${JSON.stringify(sorted(codeMap), null, 2)}\n`);
// Same keys → 400 px pack front for shop cards, only where the SKU has its own photo.
fs.writeFileSync(path.join("src", "data", "sku-fronts.json"), `${JSON.stringify(sorted(frontMap), null, 2)}\n`);
console.log(`${files.length} SKU files in ${out}`);
