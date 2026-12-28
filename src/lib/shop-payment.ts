import { SAMPLE_PRODUCTS } from "@/data/sample-flavours";
import { SITE_FACTS } from "@/content/site-facts";
import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { isShopQuantity, SHOP_MAX_LINES } from "./shop-limits";
import { UAE_DELIVERY_FEE_FILS, UAE_FREE_DELIVERY_FROM_FILS, UAE_FREE_DELIVERY_FROM_NET_FILS, UAE_VAT_RATE_BPS } from "./uae-terms";
import priceList from "@/data/shop-prices.json";
import { formatDisplayMoney, type DisplayCurrency } from "./display-currency";
import availability from "@/data/shop-payment-availability.json";

export type ShopCheckoutKind = "products" | "samples";
export type ShopShippingMethod = "standard" | "express";
export type ShopPaymentItem = Readonly<{ slug: string; flavor: string; quantity: number; kind?: ShopCheckoutKind }>;
export type ShopQuoteInput = Readonly<{
  kind: ShopCheckoutKind;
  country: string;
  shippingMethod: ShopShippingMethod;
  items: readonly ShopPaymentItem[];
}>;
type ShopQuote = Readonly<{
  ready: boolean;
  subtotal: number | null;
  shipping: number | null;
  vat: number | null;
  total: number | null;
  // The same two figures with their own VAT folded in. Every price the customer
  // sees on a product card or a cart line includes VAT, so a summary that opens
  // with an excl. VAT subtotal reads as if something had been taken off. These
  // are split here, where the per-line rounding happens, so that
  // subtotalIncl + shippingIncl is exactly total.
  subtotalIncl: number | null;
  shippingIncl: number | null;
  reason: string | null;
  currency: "aed";
}>;
type ShopShippingRates = Readonly<Partial<Record<ShopShippingMethod, number | null>>>;
export type ShopPaymentPricing = Readonly<{
  productUnitAmounts: Readonly<Record<string, number | null>>;
  shipping: Readonly<Partial<Record<ShopCheckoutKind, Readonly<Record<string, ShopShippingRates>>>>>;
  variants?: readonly ShopVariantPrice[];
  vatRateBps?: number;
  uaeDelivery?: Readonly<{ amount: number; freeFromSubtotal: number; maxSampleWeightGrams: number }>;
}>;

type ShopVariantPrice = Readonly<{
  slug: string; flavor: string; sku: string; unitAmount: number;
  packGrams: number | null; sampleWeightGrams: number | null;
}>;

export const SHOP_PAYMENT_PRICING: ShopPaymentPricing = Object.freeze({
  productUnitAmounts: Object.freeze({}),
  shipping: Object.freeze({}),
  variants: priceList.records,
  vatRateBps: UAE_VAT_RATE_BPS,
  uaeDelivery: Object.freeze({ amount: UAE_DELIVERY_FEE_FILS, freeFromSubtotal: UAE_FREE_DELIVERY_FROM_NET_FILS, maxSampleWeightGrams: 5000 }),
});

export const SHOP_ORDER_PAYMENTS_READY = true;
export const UAE_DELIVERY_TIMING = SITE_FACTS.delivery.timing;

const variantsByKey = new Map(priceList.records.map(item => [`${item.slug}::${item.flavor}`, item]));
const rangesBySlug = new Map<string, { min: number; max: number }>();
for (const item of priceList.records) {
  const range = rangesBySlug.get(item.slug);
  rangesBySlug.set(item.slug, { min: Math.min(range?.min ?? item.unitAmount, item.unitAmount), max: Math.max(range?.max ?? item.unitAmount, item.unitAmount) });
}
const VAT_SCALE = BigInt(10_000);
const VAT_HALF_SCALE = BigInt(5000);
const payableVariants = new Map(availability.map(row => [`${row.slug}::${row.flavor}`, row]));

export function hasPayableVariants(kind: ShopCheckoutKind, items: readonly ShopPaymentItem[]) {
  return items.length > 0 && items.every(item => payableVariants.get(`${item.slug}::${item.flavor}`)?.[shopItemKind(kind, item)] === true);
}

function variantFor(slug: string, flavor: string, pricing: ShopPaymentPricing) {
  return pricing === SHOP_PAYMENT_PRICING ? variantsByKey.get(`${slug}::${flavor}`)
    : pricing.variants?.find(item => item.slug === slug && item.flavor === flavor);
}


const countries = new Set(DISTRIBUTOR_MARKETS.map(({ code }) => code));

export function isShopCountry(country: string) {
  return countries.has(country);
}

function validAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function getShopUnitAmount(slug: string, pricing: ShopPaymentPricing = SHOP_PAYMENT_PRICING, flavor?: string): number | null {
  const variant = flavor ? variantFor(slug, flavor, pricing) : undefined;
  const value = variant?.unitAmount ?? pricing.productUnitAmounts[slug];
  return validAmount(value) && value > 0 ? value : null;
}

export function getShopStartingPriceLabel(slug: string): string {
  const range = getShopPriceRange(slug);
  return range ? `From ${formatShopMoney(withVat(range.min))} incl. VAT` : "-";
}

// Prices in the price list are excl. VAT. Shown prices lead with the amount incl. 5% VAT,
// rounded per unit the same way the checkout quote rounds VAT.
export function withVat(minor: number, pricing: ShopPaymentPricing = SHOP_PAYMENT_PRICING): number {
  const rate = pricing.vatRateBps ?? 0;
  return minor + Number((BigInt(minor) * BigInt(rate) + VAT_HALF_SCALE) / VAT_SCALE);
}

/**
 * One cart line with VAT. The tax is rounded on the line, the way the charge
 * is, so the lines on screen add up to the total: sixteen packs at AED 44.45
 * are AED 746.76, not sixteen times AED 46.67.
 */
export function lineInclVat(unitAmount: number, quantity: number, pricing: ShopPaymentPricing = SHOP_PAYMENT_PRICING): number {
  return withVat(unitAmount * quantity, pricing);
}

export function formatInclVat(minor: number) {
  return `${formatShopMoney(withVat(minor))} incl. VAT`;
}

export function formatExclVat(minor: number) {
  return `${formatShopMoney(minor)} ex VAT`;
}

export function getShopPriceRange(slug: string) {
  return rangesBySlug.get(slug) ?? null;
}

export function shopItemKind(kind: ShopCheckoutKind, item: ShopPaymentItem): ShopCheckoutKind {
  return item.kind ?? kind;
}

export function getShopPackLabel(slug: string, flavor: string) {
  const item = variantsByKey.get(`${slug}::${flavor}`);
  if (item?.sku.includes("dp100")) return "100 × 1 g sachets";
  if (item?.sku.endsWith("-b10")) return "Box of 10 sticks";
  if (item?.slug === "colour-collection") return `${item.packGrams} g tin`;
  return item?.packGrams ? `${item.packGrams} g pouch` : null;
}

/**
 * Amounts are held, quoted and charged in AED fils. The currency argument
 * changes how the number is shown to a visitor who asked for dollars, never
 * what is charged: see src/lib/display-currency.ts.
 */
export function formatShopMoney(minor: number, currency: DisplayCurrency = "AED"): string {
  return formatDisplayMoney(minor, currency);
}

export function getShopQuote(input: ShopQuoteInput, pricing: ShopPaymentPricing = SHOP_PAYMENT_PRICING): ShopQuote {
  const pending = (reason: string, subtotal: number | null = null): ShopQuote =>
    ({ ready: false, subtotal, shipping: null, vat: null, total: null, subtotalIncl: null, shippingIncl: null, reason, currency: "aed" });
  if (!isShopCountry(input.country) || !["products", "samples"].includes(input.kind)
    || !["standard", "express"].includes(input.shippingMethod)) return pending("Delivery is not available for this selection.");
  if (!input.items.length || input.items.length > SHOP_MAX_LINES) return pending("Please review the items in your bag.");

  let subtotal = 0;
  const lineAmounts: number[] = [];
  const seen = new Set<string>();
  for (const item of input.items) {
    const product = SAMPLE_PRODUCTS.find(({ slug }) => slug === item.slug);
    const lineKind = shopItemKind(input.kind, item);
    const key = JSON.stringify([lineKind, item.slug, item.flavor]);
    if (!["products", "samples"].includes(lineKind) || (input.kind === "samples" && lineKind !== "samples")) return pending("Please review the items in your bag.");
    if (!product?.flavours.includes(item.flavor) || seen.has(key) || !isShopQuantity(item.quantity)) return pending("Please review the items in your bag.");
    seen.add(key);
    if (lineKind === "samples") continue;
    const amount = getShopUnitAmount(item.slug, pricing, item.flavor);
    if (amount === null) return pending("Product prices are being confirmed. Please contact us for a quote.");
    subtotal += amount * item.quantity;
    lineAmounts.push(amount * item.quantity);
    if (!Number.isSafeInteger(subtotal)) return pending("Please contact us for this order.");
  }

  const sampleOnly = input.items.every(item => shopItemKind(input.kind, item) === "samples");
  let shipping = pricing.shipping[sampleOnly ? "samples" : "products"]?.[input.country]?.[input.shippingMethod];
  if (input.country === "AE" && pricing.uaeDelivery && input.shippingMethod === "standard") {
    if (sampleOnly) {
      let weight = 0;
      for (const item of input.items) {
        const grams = variantFor(item.slug, item.flavor, pricing)?.sampleWeightGrams;
        if (!grams || !Number.isSafeInteger(grams) || grams < 0) return pending("We will confirm the sample parcel weight and delivery charge.", subtotal);
        weight += grams * item.quantity;
      }
      if (weight > pricing.uaeDelivery.maxSampleWeightGrams) return pending("Sample parcels over 5 kg need a delivery quote.", subtotal);
    }
    shipping = !sampleOnly && subtotal >= pricing.uaeDelivery.freeFromSubtotal ? 0 : pricing.uaeDelivery.amount;
  }
  if (!validAmount(shipping) || (sampleOnly && shipping === 0)) {
    return pending("The delivery charge needs to be confirmed before payment.", subtotal);
  }
  const rate = pricing.vatRateBps ?? 0;
  if (!Number.isSafeInteger(rate) || rate < 0 || rate > 10_000) return pending("Tax needs to be confirmed before payment.", subtotal);
  const vatRate = BigInt(rate);
  const taxOn = (amount: number) => Number((BigInt(amount) * vatRate + VAT_HALF_SCALE) / VAT_SCALE);
  const productsVat = lineAmounts.reduce((sum, amount) => sum + taxOn(amount), 0);
  const shippingVat = taxOn(shipping);
  const vat = productsVat + shippingVat;
  const total = subtotal + shipping + vat;
  if (!Number.isSafeInteger(total) || total <= 0) return pending("Please contact us for this order.", subtotal);
  return { ready: true, subtotal, shipping, vat, total, subtotalIncl: subtotal + productsVat, shippingIncl: shipping + shippingVat, reason: null, currency: "aed" };
}

/**
 * How far a cart is from free UAE delivery, in the money the customer sees: products with VAT.
 * Checkout charges by the products before VAT, so "free" is decided on that amount, and the
 * sums shown never disagree with what is charged.
 */
export function uaeFreeDelivery(netSubtotal: number): { free: boolean; left: number; shown: number; target: number } {
  const target = UAE_FREE_DELIVERY_FROM_FILS;
  const shown = Math.round((netSubtotal * (10_000 + UAE_VAT_RATE_BPS)) / 10_000);
  const free = netSubtotal >= UAE_FREE_DELIVERY_FROM_NET_FILS;
  return { free, left: free ? 0 : Math.max(1, target - shown), shown: Math.min(shown, target), target };
}
