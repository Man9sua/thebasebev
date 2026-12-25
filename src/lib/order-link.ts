import skuCodeData from "@/data/sku-codes.json";
import { getShopProduct } from "@/data/shop";
import type { CartItem } from "./cart-store";
import { SHOP_MAX_LINES } from "./shop-limits";
import { getShopUnitAmount } from "./shop-payment";

// A cart inside a link: /ae/quick-order?order=MT-002-f500x3.CH-001-f500x2
// It carries codes and quantities only. Prices always come from today's price
// list, so a link cannot promise an old price or invent a new one.

export const ORDER_PARAM = "order";
// A typo in a link must not turn into a truckload at the checkout, but a pallet
// is 1,080 packs and the product page offers one, so the limit sits above that.
export const ORDER_LINK_MAX_QUANTITY = 9_999;

const codes = skuCodeData as Record<string, string>;
const byCode = new Map(Object.entries(codes).map(([key, code]) => {
  const split = key.indexOf("|");
  return [code.toLowerCase(), { slug: key.slice(0, split), flavor: key.slice(split + 1) }] as const;
}));

export function orderQuery(items: readonly CartItem[]): string | null {
  const parts = items.flatMap((item) => {
    const code = codes[`${item.slug}|${item.flavor}`];
    return code ? [`${code}x${Math.min(item.quantity, ORDER_LINK_MAX_QUANTITY)}`] : [];
  });
  return parts.length ? `${ORDER_PARAM}=${parts.join(".")}` : null;
}

/** Lines of the cart a link cannot carry as they are: no code for them, or more packs than a link may hold. */
export function orderLinkGaps(items: readonly CartItem[]): { missing: number; trimmed: number } {
  let missing = 0;
  let trimmed = 0;
  for (const item of items) {
    if (!codes[`${item.slug}|${item.flavor}`]) missing += 1;
    else if (item.quantity > ORDER_LINK_MAX_QUANTITY) trimmed += 1;
  }
  return { missing, trimmed };
}

/** Lines we can sell today, and how many of the link's lines we could not read or no longer sell. */
export function readOrderLink(search: string): { items: CartItem[]; skipped: number } | null {
  const value = new URLSearchParams(search).get(ORDER_PARAM);
  if (!value) return null;
  const lines = new Map<string, CartItem>();
  let skipped = 0;
  for (const part of value.split(".").filter(Boolean).slice(0, SHOP_MAX_LINES)) {
    const match = /^([a-z0-9-]+)x(\d{1,4})$/i.exec(part);
    const product = match && byCode.get(match[1].toLowerCase());
    const quantity = match ? Number(match[2]) : 0;
    if (!product || quantity < 1 || !getShopProduct(product.slug)?.flavors.includes(product.flavor)
      || getShopUnitAmount(product.slug, undefined, product.flavor) === null) { skipped += 1; continue; }
    const key = `${product.slug}|${product.flavor}`;
    lines.set(key, { ...product, quantity: Math.min((lines.get(key)?.quantity ?? 0) + quantity, ORDER_LINK_MAX_QUANTITY) });
  }
  return { items: [...lines.values()], skipped };
}
