// How a The Base order is presented to Stripe Checkout (protocol 3).
// Goods are line items with 5% VAT tax rates; delivery is a shipping option whose
// amount already includes its 5% VAT, because Stripe cannot attach a manual tax
// rate to a shipping rate. Totals stay identical to the server quote.

import { UAE_FREE_DELIVERY_FROM_LABEL } from "./uae-terms";
export const CHECKOUT_PROTOCOL = "3";
export const CHECKOUT_SUBMIT_TEXT = `Next working day delivery in the UAE. Free from ${UAE_FREE_DELIVERY_FROM_LABEL}`;
// An unpaid session expires after one hour; the expiry webhook turns it into an abandoned-cart lead.
export const SESSION_LIFETIME_SECONDS = 60 * 60;

const VAT_BPS = BigInt(500);
const SCALE = BigInt(10_000);
const HALF = BigInt(5_000);

export function shippingVat(shipping: number) {
  return Number((BigInt(shipping) * VAT_BPS + HALF) / SCALE);
}

// "Matcha Classic, 500 g": product, flavour and pack, no dashes or dots.
export function stripeLineName(productName: string, flavor: string, packLabel: string | null) {
  const pack = packLabel?.replace(/\s+(?:pouch|bottle|tin)$/i, "").trim();
  const base = flavor.toLowerCase().includes(productName.toLowerCase()) ? flavor : `${productName} ${flavor}`;
  return [base, pack].filter(Boolean).join(", ").replace(/[—–·]/g, " ").replace(/\s{2,}/g, " ").trim();
}
