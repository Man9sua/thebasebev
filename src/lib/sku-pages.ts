import fs from "node:fs";
import path from "node:path";
import { SKU_CONTENT, type SkuContent } from "@/content/products";
import prices from "@/data/shop-prices.json";
import availability from "@/data/shop-payment-availability.json";
import { keepUnits } from "@/lib/typography";

// Gallery order. Files go to public/images/products/<sku id>/01.webp … 07.webp;
// a missing file shows a grey 3:4 placeholder with this label.
export const GALLERY_FRAMES = [
  "Pack on white",
  "Pack + drink",
  "Drink close-up",
  "Texture",
  "Carton",
  "Nutrition facts",
  "Certificates",
] as const;

export type GalleryFrame = { label: string; src: string | null; alt: string };

export type SkuPage = {
  path: string;
  content: SkuContent;
  unitAmount: number | null;
  sellable: boolean;
  gallery: GalleryFrame[];
  specSheet: string | null;
  missing: string[];
  complete: boolean;
  title: string;
  description: string;
};

const PUBLIC = path.join(process.cwd(), "public");

function frameFile(id: string, index: number) {
  const stem = String(index + 1).padStart(2, "0");
  for (const ext of ["webp", "avif", "jpg", "png"]) {
    const rel = `/images/products/${id}/${stem}.${ext}`;
    if (fs.existsSync(path.join(PUBLIC, rel))) return rel;
  }
  return null;
}

// Only the flavour's own price list row counts; the line's starting price is never shown as a SKU price.
function priceFor(content: SkuContent) {
  const record = prices.records.find((row) => row.slug === content.line && row.flavor === content.flavour);
  const sellable = availability.some((row) => row.slug === content.line && row.flavor === content.flavour && row.products);
  const unitAmount = record && record.unitAmount > 0 ? record.unitAmount : null;
  return { unitAmount, sellable: Boolean(unitAmount !== null && sellable) };
}

function clip(value: string, max: number) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function build(raw: SkuContent): SkuPage {
  const content: SkuContent = { ...raw, name: keepUnits(raw.name), pack: keepUnits(raw.pack) };
  const { unitAmount, sellable } = priceFor(content);
  const gallery = GALLERY_FRAMES.map((label, index) => ({
    label,
    src: frameFile(content.id, index),
    alt: `${content.name}, ${label.toLowerCase()}`,
  }));
  const specSheet = content.specSheet && fs.existsSync(path.join(PUBLIC, content.specSheet)) ? content.specSheet : null;
  const missing = [
    ...gallery.filter((frame) => !frame.src).map((frame) => `photo ${frame.label}`),
    ...(unitAmount === null ? ["price"] : []),
    ...(content.nutrition ? [] : ["nutrition facts"]),
  ];
  const dose = content.numbers.dose ? ` Dose: ${content.numbers.dose}.` : "";
  return {
    path: `${content.lineRoute}/${content.slug}`,
    content,
    unitAmount,
    sellable,
    gallery,
    specSheet,
    missing,
    // A page goes into search, the sitemap and the Merchant Center feed only when nothing is a placeholder.
    complete: missing.length === 0,
    title: clip(`${content.name} | The Base`, 60),
    description: clip(`${content.name}, ${content.pack}, made in the UAE by The Base.${dose} Order from one pack, lead time from 15 days.`, 155),
  };
}

export const SKU_PAGES: readonly SkuPage[] = SKU_CONTENT.map(build);

const BY_PATH = new Map(SKU_PAGES.map((page) => [page.path, page]));

export function findSkuPage(route: string) {
  return BY_PATH.get(route.replace(/\/+$/, ""));
}

export function skuPagesForLine(line: string) {
  return SKU_PAGES.filter((page) => page.content.line === line);
}

export function skuPageFor(line: string, flavour: string) {
  return SKU_PAGES.find((page) => page.content.line === line && page.content.flavour === flavour);
}

// "Often bought with": three priced SKUs from other lines, spread across the catalogue.
export function pairedSkuPages(page: SkuPage, count = 3) {
  const others = SKU_PAGES.filter((item) => item.content.line !== page.content.line && item.unitAmount !== null);
  const lines = [...new Set(others.map((item) => item.content.line))];
  const start = [...page.content.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % Math.max(1, lines.length);
  const picked: SkuPage[] = [];
  for (let offset = 0; picked.length < count && offset < lines.length; offset += Math.max(1, Math.floor(lines.length / count))) {
    const line = lines[(start + offset) % lines.length];
    const candidate = others.find((item) => item.content.line === line);
    if (candidate && !picked.includes(candidate)) picked.push(candidate);
  }
  return picked;
}
