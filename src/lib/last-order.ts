import type { CartItem } from "./cart-store";
import { getShopProduct } from "@/data/shop";
import { getShopUnitAmount } from "./shop-payment";
import { isShopQuantity } from "./shop-limits";

// What this browser last paid for, so a café can order the same again in one tap.
// Products and quantities only: no name, address or payment detail is kept here.
// An order made on another device, or before this existed, is not known.

const KEY = "thebase:orders:v1";
const KEEP = 5;

export type LastOrder = Readonly<{ id: string; at: string; items: readonly CartItem[] }>;
export type RepeatableOrder = Readonly<{ order: LastOrder; items: readonly CartItem[]; missing: readonly CartItem[] }>;

function parse(raw: string | null): LastOrder[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((entry): entry is LastOrder => Boolean(entry) && typeof entry.id === "string" && typeof entry.at === "string"
      && !Number.isNaN(Date.parse(entry.at)) && Array.isArray(entry.items)
      && entry.items.every((item: CartItem) => typeof item?.slug === "string" && typeof item.flavor === "string" && isShopQuantity(item.quantity)));
  } catch { return []; }
}

/** Safe to call on every render of a receipt: an order already kept is left where it is. */
export function rememberOrder(id: string, items: readonly CartItem[], at = new Date()) {
  const lines = items.filter((item) => isShopQuantity(item.quantity)).map(({ slug, flavor, quantity }) => ({ slug, flavor, quantity }));
  if (!id || !lines.length) return;
  try {
    const orders = parse(window.localStorage.getItem(KEY));
    // Reopening an old receipt must not turn that order back into the last one.
    if (orders.some((order) => order.id === id)) return;
    window.localStorage.setItem(KEY, JSON.stringify([{ id, at: at.toISOString(), items: lines }, ...orders].slice(0, KEEP)));
  } catch { /* Storage blocked: the café orders by hand, as before. */ }
}

export function readOrdersRaw(): string | null {
  try { return window.localStorage.getItem(KEY); } catch { return null; }
}

/** The last order against today's price list. Lines that left it are named, not dropped in silence. */
export function lastRepeatableOrder(raw: string | null): RepeatableOrder | null {
  const order = parse(raw)[0];
  if (!order) return null;
  const available = (item: CartItem) => Boolean(getShopProduct(item.slug)?.flavors.includes(item.flavor)) && getShopUnitAmount(item.slug, undefined, item.flavor) !== null;
  const items = order.items.filter(available);
  return items.length ? { order, items, missing: order.items.filter((item) => !available(item)) } : null;
}

/** Quantities after a repeat. A second tap changes nothing, and what is already in the cart stays. */
export function repeatQuantities(items: readonly CartItem[], cart: readonly CartItem[]) {
  return items.flatMap((item) => {
    const before = cart.find((line) => line.slug === item.slug && line.flavor === item.flavor)?.quantity ?? 0;
    return before >= item.quantity ? [] : [{ slug: item.slug, flavor: item.flavor, before, after: item.quantity }];
  });
}
