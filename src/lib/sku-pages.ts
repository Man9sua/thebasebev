import fs from "node:fs";
import path from "node:path";
import { PRODUCT_LINES, type ProductLineContent, type SkuContent } from "@/content/products";
import { getProductPackshot } from "@/data/product-packshots";
import prices from "@/data/shop-prices.json";
import availability from "@/data/shop-payment-availability.json";
import { SITE_FACTS } from "@/content/site-facts";

export type SkuImage = { src: string; srcSet?: string; alt: string; own: boolean };

export type SkuPage = {
  path: string;
  line: ProductLineContent;
  sku: SkuContent;
  name: string;
  pack: string;
  unitAmount: number | null;
  images: SkuImage[];
  title: string;
  description: string;
};

// Photos dropped into public/images/products/<sku>/ win over everything else.
function ownFolderImages(sku: string | null): string[] {
  if (!sku) return [];
  const dir = path.join(process.cwd(), "public", "images", "products", sku);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((file) => /\.(webp|avif|png|jpe?g)$/i.test(file))
    .sort()
    .map((file) => `/images/products/${sku}/${file}`);
}

function skuName(line: ProductLineContent, flavour: string) {
  const lineWords = line.name.toLowerCase().split(/\s+/);
  const lower = flavour.toLowerCase();
  if (lineWords.some((word) => word.length > 2 && lower.includes(word))) return flavour;
  return `${flavour} ${line.name}`;
}

function packLabel(line: ProductLineContent, sku: SkuContent) {
  if (sku.packGrams && /pouch|tin/i.test(line.pack)) return line.pack.replace(/^\d+\s*g/, `${sku.packGrams} g`);
  return line.pack;
}

function clip(value: string, max: number) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

// Only the flavour's own price list row counts; the line's starting price is never shown as a SKU price.
function exactUnitAmount(slug: string, flavour: string) {
  const record = prices.records.find((row) => row.slug === slug && row.flavor === flavour);
  const sellable = availability.some((row) => row.slug === slug && row.flavor === flavour && row.products);
  return record && sellable && record.unitAmount > 0 ? record.unitAmount : null;
}

function build(line: ProductLineContent, sku: SkuContent): SkuPage {
  const name = skuName(line, sku.flavour);
  const pack = packLabel(line, sku);
  const own = [...ownFolderImages(sku.sku), ...sku.images].map((src) => ({ src, alt: `${name}, ${pack}`, own: true }));
  const packshot = getProductPackshot(line.line);
  const images: SkuImage[] = own.length
    ? own
    : packshot ? [{ src: packshot.src, srcSet: packshot.srcSet, alt: `${line.name} by The Base`, own: false }] : [];
  const title = clip(`${name} ${pack} | The Base`, 60);
  const lead = line.dose ? `Dose: ${line.dose}.` : line.description[0] ?? "";
  const description = clip(`${name}, ${pack}, made in the UAE by The Base. ${lead} ${SITE_FACTS.minimumOrder}, lead time from 15 days.`, 155);
  return {
    path: `${line.route}/${sku.slug}`,
    line,
    sku,
    name,
    pack,
    unitAmount: exactUnitAmount(line.line, sku.flavour),
    images,
    title,
    description,
  };
}

export const SKU_PAGES: readonly SkuPage[] = PRODUCT_LINES.flatMap((line) => line.skus.map((sku) => build(line, sku)));

const BY_PATH = new Map(SKU_PAGES.map((page) => [page.path, page]));

export function findSkuPage(route: string) {
  return BY_PATH.get(route.replace(/\/+$/, ""));
}

export function skuPagesForLine(slug: string) {
  return SKU_PAGES.filter((page) => page.line.line === slug);
}
