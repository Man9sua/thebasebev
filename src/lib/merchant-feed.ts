// Google Merchant Center feed for the UAE store (/feeds/google-ae.xml).
// Every SKU that can be bought online and has its front pack shot goes in;
// the other photos follow as additional images. Prices are AED incl. 5% VAT, as UAE rules and
// Merchant Center require; they come from the same price list as the cart.
import { SHOP_PAYMENT_PRICING } from "@/lib/shop-payment";
import { publicPath, SITE_ORIGIN } from "@/lib/site-paths";
import type { SkuPage } from "@/lib/sku-pages";

const VAT_SCALE = BigInt(10_000);
const VAT_HALF_SCALE = BigInt(5000);

export function priceInclVat(minor: number, vatRateBps = SHOP_PAYMENT_PRICING.vatRateBps ?? 0) {
  return minor + Number((BigInt(minor) * BigInt(vatRateBps) + VAT_HALF_SCALE) / VAT_SCALE);
}

function money(minor: number) {
  return `${(minor / 100).toFixed(2)} AED`;
}

function xml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function absolute(href: string) {
  return `${SITE_ORIGIN}${publicPath(href)}`;
}

function feedEligible(page: SkuPage) {
  return page.feedReady && page.unitAmount !== null;
}

function item(page: SkuPage) {
  const { content } = page;
  // Styled scenes stay out of the feed: Merchant Center wants AI made pictures marked as such.
  const images = page.gallery.flatMap((frame) => (frame.src && !/\/scene-\d+\./.test(frame.src) ? [frame.src] : []));
  const description = content.description.join(" ").trim() || page.description;
  const fields: Array<[string, string]> = [
    ["g:id", content.sku ?? content.id],
    ["g:title", content.name],
    ["g:description", description.slice(0, 5000)],
    ["g:link", absolute(page.path)],
    ["g:image_link", `${SITE_ORIGIN}${images[0]}`],
    ...images.slice(1, 11).map((src): [string, string] => ["g:additional_image_link", `${SITE_ORIGIN}${src}`]),
    ["g:availability", "in_stock"],
    ["g:price", money(priceInclVat(page.unitAmount as number))],
    ["g:condition", "new"],
    ["g:brand", "The Base"],
    ...(content.gtin ? [["g:gtin", content.gtin] as [string, string]] : [["g:identifier_exists", "no"] as [string, string]]),
    ...(content.sku ? [["g:mpn", content.sku] as [string, string]] : []),
    ["g:product_type", `${content.lineName} > ${content.flavour}`],
  ];
  return `    <item>\n${fields.map(([name, value]) => `      <${name}>${xml(value)}</${name}>`).join("\n")}\n    </item>`;
}

export function buildGoogleFeed(pages: readonly SkuPage[]) {
  const items = pages.filter(feedEligible).map(item);
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">`,
    `  <channel>`,
    `    <title>The Base, UAE</title>`,
    `    <link>${SITE_ORIGIN}${publicPath("/shop")}</link>`,
    `    <description>The Base drink bases, prices in AED incl. 5% VAT.</description>`,
    ...items,
    `  </channel>`,
    `</rss>`,
    ``,
  ].join("\n");
}
