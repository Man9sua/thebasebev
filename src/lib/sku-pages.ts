import fs from "node:fs";
import path from "node:path";
import { SKU_CONTENT, type SkuContent } from "@/content/products";
import prices from "@/data/shop-prices.json";
import availability from "@/data/shop-payment-availability.json";
import { priceInclVat } from "@/lib/merchant-feed";
import { keepUnits } from "@/lib/typography";

// Photos of a flavour in a setting, shown right after its pack: public/images/products/<sku id>/<file>.webp.
const SCENES: Record<string, readonly { file: string; label: string }[]> = {
  "topping-hibiscus-500g": [
    { file: "scene-2", label: "Hibiscus foam on an iced coffee" },
    { file: "scene-1", label: "Pouch and a scoop of the pink powder" },
  ],
};

// Gallery order. Own files go to public/images/products/<sku id>/01.webp … 06.webp.
// Frames 4 to 6 fall back to shared files: the line's preparation card
// (_lines/<line>.webp) and, for 500 g pouches, the carton and pallet (_shared/).
// A frame without any file shows a grey placeholder in preview only.
const GALLERY_FRAMES = [
  "Pack front",
  "Pack back",
  "Nutrition facts",
  "Preparation",
  "Carton",
  "Pallet",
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
  listable: boolean;
  feedReady: boolean;
  title: string;
  description: string;
};

const PUBLIC = path.join(process.cwd(), "public");

function publicFile(stem: string) {
  for (const ext of ["webp", "avif", "jpg", "png"]) {
    const rel = `/images/products/${stem}.${ext}`;
    if (fs.existsSync(path.join(PUBLIC, rel))) return rel;
  }
  return null;
}

function frameFile(content: SkuContent, index: number) {
  const own = publicFile(`${content.id}/${String(index + 1).padStart(2, "0")}`);
  if (own) return own;
  if (index === 3) return publicFile(`_lines/${content.line}`);
  if ((index === 4 || index === 5) && content.pack.replace(/\s/g, " ") === "500 g pouch") return publicFile(`_shared/${index === 4 ? "carton" : "pallet"}`);
  return null;
}

export function madeIn(line: string) {
  return line === "sauce" ? "Italy" : "the UAE";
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

const POWDER_LINES = new Set(["matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "frappe", "milkshake", "iced-tea", "cordial", "topping", "sugar-syrup", "vending"]);

/**
 * "Frappe Vanilla Powder 500 g, UAE | The Base": the longest version that Google shows whole.
 * A country with its own pages passes its name ("KSA"). There the country is what tells the page
 * from the UAE one, so for a long name the word Powder goes first, then our name, and the country stays.
 */
// What people type into Google for each line: "vanilla syrup", "mint hot chocolate",
// "peach iced tea". The pack name ("Syrup Vanilla", "Hot Chocolate Mint") reads
// back to front for a searcher, so the title leads with the search words instead.
export function skuSearchName(line: string, flavour: string): string | null {
  const f = flavour.trim().replace(/\b[a-z]/g, (c) => c.toUpperCase());
  switch (line) {
    case "chocolate": {
      if (f === "Hot Chocolate") return "Hot Chocolate Powder";
      const rest = f.replace(/^Hot Chocolate\s+/, "").replace(/\s*Chocolate$/, "");
      return `${rest} Hot Chocolate Powder`;
    }
    case "chai-latte": {
      if (/^Masala/.test(f)) return `${f.replace(/^Masala\s*/, "")} Masala Chai Powder`.trim();
      if (f === "Iced Karak") return "Iced Karak Tea Powder";
      return `${f.replace(/^Karak\s*/, "")} Karak Tea Powder`.trim();
    }
    case "matcha":
      if (f === "Pure") return "Pure Matcha Powder";
      if (f === "Classic") return "Matcha Latte Powder";
      if (f === "Hojicha") return "Hojicha Latte Powder";
      return `${f} Matcha Latte Powder`;
    case "cream-latte": return `${f} Latte Powder`;
    case "raf-coffee": return `${f} Raf Coffee Powder`;
    case "frappe": return `${f} Frappe Powder`;
    case "milkshake": return `${f} Milkshake Powder`;
    case "iced-tea": return `${f} Iced Tea Powder`;
    case "cordial": return /mix$/i.test(f) ? `${f} Powder` : `${f} Mocktail Mix`;
    case "puree": return `${f} Purée`;
    case "sauce": return `${f} Sauce`;
    case "tea": return `${f} Tea Sachets`;
    case "jam": return `${f} Drink Jam`;
    case "electrolyte": return `${f} Electrolyte Drink Powder`;
    case "topping": return `${f} Cold Foam Powder`;
    case "sugar-syrup": return /syrup$/i.test(f) ? `${f} Powder` : `${f} Syrup Powder`;
    case "sugar-free": return `Sugar Free ${f} Syrup Sachets`;
    case "vending": return `${f} Vending Powder`;
    default: return null;
  }
}

/**
 * "Vanilla Syrup Powder 500 g, UAE | The Base": the search words first, then the pack,
 * the longest version that Google shows whole. A country with its own pages passes its
 * name ("KSA"); there the country tells the page from the UAE one, so it stays.
 */
export function skuSearchTitle({ line, name, flavour }: Pick<SkuContent, "line" | "name"> & { flavour?: string }, country = "UAE") {
  // The 100 g tins sell to home buyers too, who search "premium hojicha powder Dubai".
  if (line === "colour-collection" && country === "UAE") {
    const premium = name.replace(/^Pure /, "Premium ");
    return [`${premium}, Dubai UAE | The Base`, `${premium} | The Base`].find((title) => title.length <= 60) ?? clip(`${premium} | The Base`, 60);
  }
  const size = name.match(/\s\d+(?:\.\d+)?\sk?g$/)?.[0] ?? "";
  const search = flavour ? skuSearchName(line, flavour) : null;
  const legacy = POWDER_LINES.has(line) && size && !/powder/i.test(name) ? `${name.slice(0, -size.length)} Powder${size}` : name;
  const unit = name.match(/\s\d+(?:\.\d+)?\s(?:k?g|ml|l)$/i)?.[0] ?? "";
  const product = search ? `${search}${line === "sugar-free" || line === "tea" ? "" : unit}` : legacy;
  const abroad = country === "UAE" ? [] : [`${search ?? name}, ${country} | The Base`, `${search ?? name}, ${country}`];
  const versions = [
    `${product}, ${country} | The Base`,
    ...(search ? [`${search}, ${country} | The Base`] : []),
    ...abroad,
    `${product} | The Base`,
    ...(search ? [`${search} | The Base`] : []),
    `${name} | The Base`,
  ];
  return versions.find((title) => title.length <= 60) ?? clip(versions.at(-1)!, 60);
}

/**
 * The search snippet of a product page. The Saudi copy of a page is indexed on its own, so it says
 * what is true there: the price and the stock come from the distributor in Riyadh, not the UAE shop.
 */
export function skuSearchDescription(content: Pick<SkuContent, "line" | "name" | "pack" | "numbers"> & { flavour?: string }, country = "UAE", unitAmount: number | null = null) {
  // A tin in the online shop: the price with VAT and the delivery terms are what the searcher compares.
  if (content.line === "colour-collection" && country === "UAE" && unitAmount !== null) {
    const price = (priceInclVat(unitAmount) / 100).toFixed(2);
    return `${content.name.replace(/^Pure /, "Premium ").replace(/\s\d+\s?g$/, "")}, ${content.pack}, AED ${price} with VAT. 100% pure, no added sugar. UAE delivery, free from AED 200.`;
  }
  const dose = content.numbers.dose ? `Dose: ${content.numbers.dose}.` : "";
  const made = `Made in ${madeIn(content.line)} by The Base.`;
  // Whole sentences only: a sentence that does not fit is left out, never cut in the middle.
  const parts = country === "KSA"
    ? [`${content.name} for cafés in Saudi Arabia: price and stock from our Riyadh distributor, free samples.`, made, dose]
    : [`${(content.flavour && skuSearchName(content.line, content.flavour)) || content.name}, ${content.pack}.`, made, dose, "Order from one pack, lead time from 15 days."];
  const fits = parts.filter(Boolean).reduce((text, part) => (text ? `${text} ${part}` : part).length <= 155 ? (text ? `${text} ${part}` : part) : text, "");
  return fits || clip(parts[0], 155);
}

function build(raw: SkuContent): SkuPage {
  const content: SkuContent = { ...raw, name: keepUnits(raw.name), pack: keepUnits(raw.pack) };
  const { unitAmount, sellable } = priceFor(content);
  const frames = GALLERY_FRAMES.map((label, index) => ({ label, src: frameFile(content, index) }));
  const scenes = (SCENES[content.id] ?? []).map(({ file, label }) => ({ label, src: publicFile(`${content.id}/${file}`) }));
  const gallery = [...frames.slice(0, 1), ...scenes, ...frames.slice(1)].map((frame) => ({ ...frame, alt: `${content.name}, ${frame.label.toLowerCase()}` }));
  const specSheet = content.specSheet && fs.existsSync(path.join(PUBLIC, content.specSheet)) ? content.specSheet : null;
  const missing = [
    ...frames.slice(0, 3).filter((frame) => !frame.src).map((frame) => `photo ${frame.label}`),
    ...(unitAmount === null ? ["price"] : []),
    ...(content.nutrition ? [] : ["nutrition facts"]),
  ];
  return {
    path: `${content.lineRoute}/${content.slug}`,
    content,
    unitAmount,
    sellable,
    gallery,
    specSheet,
    missing,
    // Search and the sitemap need a page worth landing on: the front pack shot
    // carries the name, pack and flavour, and the copy below it is already real.
    // A product someone can actually buy qualifies on its own. Twenty-nine of
    // them had a price and a working buy box and were still kept out of the
    // sitemap and marked noindex, because their pack shot has not been taken
    // yet. A product that cannot be found is worse than one photographed later.
    listable: Boolean(gallery[0].src) || sellable,
    // Merchant Center needs a price and one image of the product itself; the
    // front pack shot is that image. Requiring all seven photos kept 72 of 79
    // buyable products out of Google Shopping (28 Dec 2026).
    feedReady: Boolean(gallery[0].src) && sellable,
    title: skuSearchTitle(content),
    description: skuSearchDescription(content, "UAE", unitAmount),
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
  const others = SKU_PAGES.filter((item) => item.content.line !== page.content.line && item.unitAmount !== null && item.sellable);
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
