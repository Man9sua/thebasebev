import { publicPath, SITE_ORIGIN } from "@/lib/site-paths";

export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;

const absolute = (path: string) => `${SITE_ORIGIN}${publicPath(path)}`;

export function jsonLd(value: object) {
  return JSON.stringify({ "@context": "https://schema.org", ...value }).replace(/</g, "\\u003c");
}

export type Crumb = { name: string; path: string };

export function breadcrumbList(crumbs: readonly Crumb[]) {
  return jsonLd({
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  });
}

type PriceRange = { min: number; max: number };

const aed = (minor: number) => (minor / 100).toFixed(2);

// `price` is the approved shop price range in AED fils, the same source the
// home page and the product page read, so search engines see the visible price.
// Without one there is no Product markup at all: Google draws a product card
// only from a price, a review or a rating, so a Product with none of them earns
// nothing and only tells Search Console that a required field is missing. We do
// not have review data and will not invent a rating, so the page keeps its
// breadcrumbs and its text and drops the empty claim to be a product listing.
export function productSchema({
  name,
  description,
  path,
  image,
  sku,
  gtin,
  price,
}: {
  name: string;
  description: string;
  path: string;
  image?: string;
  sku?: string;
  gtin?: string;
  price: PriceRange | null;
}) {
  // A merchant listing also needs a photo: eight packs without their own photo were
  // reported as invalid items, so those pages keep breadcrumbs and text only.
  if (!price || !image) return null;
  // UAE prices are published incl. 5% VAT, as on the page and in the Merchant Center feed.
  const vat = (minor: number) => minor + Math.round(minor * 0.05);
  const offer = {
    priceCurrency: "AED",
    url: absolute(path),
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": ORGANIZATION_ID },
  };
  // The pack size is the last number in the name: "Matcha Classic 500 g", "Purées Mango 950 ml".
  const size = name.match(/(\d+(?:[.,]\d+)?)\s?(g|kg|ml|l)\b(?![\s\S]*\d+\s?(?:g|kg|ml|l)\b)/i);
  const unit = size ? ({ g: "GRM", kg: "KGM", ml: "MLT", l: "LTR" } as const)[size[2].toLowerCase() as "g" | "kg" | "ml" | "l"] : null;
  const amount = size ? Number(size[1].replace(",", ".")) : null;
  return jsonLd({
    "@type": "Product",
    name,
    ...(size && unit && (unit === "GRM" || unit === "KGM")
      ? { weight: { "@type": "QuantitativeValue", value: amount, unitCode: unit } }
      : {}),
    ...(size && unit && { additionalProperty: [
      { "@type": "PropertyValue", name: "Pack size", value: `${size[1]} ${size[2]}` },
      { "@type": "PropertyValue", name: "Minimum order", value: "One pack" },
    ] }),
    description,
    url: absolute(path),
    ...(sku && { sku }),
    ...(gtin && { gtin }),
    ...(image && { image: `${SITE_ORIGIN}${image}` }),
    brand: { "@type": "Brand", name: "The Base" },
    manufacturer: { "@id": ORGANIZATION_ID },
    offers: price.min === price.max
      ? { "@type": "Offer", price: aed(vat(price.min)), ...offer, priceSpecification: { "@type": "UnitPriceSpecification", price: aed(vat(price.min)), priceCurrency: "AED", valueAddedTaxIncluded: true } }
      : { "@type": "AggregateOffer", lowPrice: aed(vat(price.min)), highPrice: aed(vat(price.max)), ...offer },
  });
}

export function faqPage(items: readonly { q: string; a: string }[]) {
  return jsonLd({
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  });
}
