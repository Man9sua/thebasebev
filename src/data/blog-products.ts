import type { BlogProductCardData } from "@/components/resources/BlogProductCard";
import type { BlogProductRef } from "@/data/blog";
import { getShopProduct } from "@/data/shop";
import { getShopPackLabel } from "@/lib/shop-payment";
import { SKU_CONTENT } from "@/content/products";
import { skuFront } from "@/lib/sku-front";

type ProductInfo = {
  name: string;
  pack: string;
  // One line: taste, where it is used, dose (doses from the Barista Standard sheet).
  line: string;
  image: { src: string; srcSet?: string };
};

const tin = (name: string) => ({
  src: `/images/products/colour-collection/tin-${name}-560.webp`,
  srcSet: `/images/products/colour-collection/tin-${name}-360.webp 360w, /images/products/colour-collection/tin-${name}-560.webp 560w`,
});

// Only products with their own photo and their own description get a card.
// Line pouches show a generic picture of the whole line, so they are left out
// until each flavour has its own pack shot.
const PRODUCTS: Readonly<Record<string, ProductInfo>> = {
  "colour-collection/Matcha": {
    name: "Matcha Powder",
    pack: "100 g tin",
    line: "Pure green tea powder, grassy and bright, for hot and iced lattes. 3 g per 8 oz hot, 4 g per 12 oz iced.",
    image: tin("matcha"),
  },
  "colour-collection/Hojicha": {
    name: "Hojicha Powder",
    pack: "100 g tin",
    line: "Roasted green tea powder, nutty and toasty, for lattes and foam dusting. 3 g per 8 oz hot, 4 g per 12 oz iced.",
    image: tin("hojicha"),
  },
  "colour-collection/Butterfly Pea": {
    name: "Butterfly Pea Powder",
    pack: "100 g tin",
    line: "Blue flower powder with a mild earthy taste, for blue iced drinks and layers. 4 g per 12 oz iced.",
    image: tin("butterfly-pea"),
  },
  "colour-collection/Dragon Fruit": {
    name: "Dragon Fruit Powder",
    pack: "100 g tin",
    line: "Pink fruit powder, lightly fruity, for pink iced lattes and coolers. 4 g per 12 oz iced.",
    image: tin("dragon-fruit"),
  },
  "colour-collection/Ube": {
    name: "Ube Powder",
    pack: "100 g tin",
    line: "100% purple yam, no sugar or colourants, for purple hot and iced lattes. 5 g per 300 ml drink.",
    image: tin("ube"),
  },
  "tea/Green": {
    name: "Green Tea",
    pack: "100 × 1 g sachets",
    line: "Green tea powder in single sachets for hot tea service. 1 sachet per 250 to 300 ml water.",
    image: { src: "/images/packshots/tea-640.webp", srcSet: "/images/packshots/tea-320.webp 320w, /images/packshots/tea-640.webp 640w" },
  },
};

// Every other flavour gets a card from the catalogue once its own pack front exists:
// the product page, the pack, and the dose and cups per pack from its product file.
function catalogueCard(ref: BlogProductRef): BlogProductCardData | null {
  const sku = SKU_CONTENT.find((item) => item.line === ref.slug && item.flavour === ref.flavor);
  const front = skuFront(ref.slug, ref.flavor);
  if (!sku || !front) return null;
  const { dose, cupsPerPack } = sku.numbers;
  const line = [dose && `Dose: ${dose}`, cupsPerPack && `${cupsPerPack} per pack`].filter(Boolean).join(". ");
  return {
    slug: ref.slug,
    flavor: ref.flavor,
    name: sku.name,
    pack: getShopPackLabel(ref.slug, ref.flavor) ?? sku.pack,
    line: line ? `${line}.` : sku.description[0] ?? "",
    route: `${sku.lineRoute}/${sku.slug}`,
    image: { src: front, alt: `${sku.name}, ${sku.pack}` },
  };
}

export function blogProductCard(ref: BlogProductRef): BlogProductCardData | null {
  const info = PRODUCTS[`${ref.slug}/${ref.flavor}`];
  const product = getShopProduct(ref.slug);
  if (!info || !product) return catalogueCard(ref);
  return {
    slug: ref.slug,
    flavor: ref.flavor,
    name: info.name,
    pack: getShopPackLabel(ref.slug, ref.flavor) ?? info.pack,
    line: info.line,
    route: product.route,
    image: { ...info.image, alt: `${info.name}, ${info.pack}` },
  };
}

export function hasBlogProductCard(ref: BlogProductRef) {
  return Boolean(PRODUCTS[`${ref.slug}/${ref.flavor}`]) || catalogueCard(ref) !== null;
}
