// Pure helpers for the /checkout form: UAE mobile mask, TRN check, delivery date,
// suggested add-ons and the details a returning customer asked us to remember.
import { getShopProduct, type ShopProduct } from "@/data/shop";
import { getShopPackLabel, getShopUnitAmount } from "./shop-payment";
import type { CartItem } from "./cart-store";
// A UAE customer typing their own number on an Arabic keyboard would otherwise be
// told it is not a number at all.
import { isEmailAddress } from "./contact-format";
import { asciiDigits } from "./digits";

export const BUSINESS_TYPES = ["Café", "Restaurant", "Hotel", "Office", "Home", "Other"] as const;
export const EMIRATES = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"] as const;

// ---- UAE mobile: +971 fixed, then 5X XXX XXXX --------------------------------

const UAE_MOBILE = /^5[0-9]\d{7}$/;
const UAE_MOBILE_PREFIXES = new Set(["50", "52", "53", "54", "55", "56", "57", "58"]);

// Accepts what people paste: "+971 50…", "00971…", "050…" or "50…". One digit past
// the nine is kept, not trimmed: a mistyped number has to show, or the customer
// corrects nothing and we deliver to a number that does not exist.
export function uaeMobileDigits(value: string) {
  let digits = asciiDigits(value).replace(/\D/g, "");
  if (digits.startsWith("00971")) digits = digits.slice(5);
  else if (digits.startsWith("971")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return digits.slice(0, 10);
}

export function formatUaeMobile(value: string) {
  const digits = uaeMobileDigits(value);
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 9), digits.slice(9)].filter(Boolean).join(" ");
}

export function isUaeMobile(value: string) {
  const digits = uaeMobileDigits(value);
  return UAE_MOBILE.test(digits) && UAE_MOBILE_PREFIXES.has(digits.slice(0, 2));
}

export function uaeMobileE164(value: string) {
  return `+971${uaeMobileDigits(value)}`;
}

// ---- TRN: 15 digits issued by the UAE Federal Tax Authority, starting with 100 ----

// Nothing is trimmed to 15 here either: a 16-digit TRN is a typo the accountant
// has to see, not something to silently shorten into a plausible-looking one.
export function normaliseTrn(value: string) {
  return asciiDigits(value).replace(/\D/g, "");
}

export function isTrn(value: string) {
  return /^100\d{12}$/.test(normaliseTrn(value));
}

// The same rule as every other form and the server: see contact-format.
export function isEmail(value: string) {
  return isEmailAddress(value);
}

// ---- Delivery date ----------------------------------------------------------------
// Deliveries run Monday to Saturday. Orders placed Monday to Friday arrive the next day;
// Saturday orders arrive Monday (2 days) and Sunday orders Monday (1 day).

const DUBAI = "Asia/Dubai";

function dubaiParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: DUBAI, year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).formatToParts(date);
  const get = (type: string) => parts.find(part => part.type === type)?.value ?? "";
  return { year: Number(get("year")), month: Number(get("month")), day: Number(get("day")), weekday: get("weekday") };
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function deliveryEstimate(now: Date = new Date()) {
  const today = dubaiParts(now);
  const weekday = WEEKDAYS.indexOf(today.weekday);
  const days = weekday === 6 ? 2 : 1;
  const arrival = new Date(Date.UTC(today.year, today.month - 1, today.day + days, 8));
  const label = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(arrival);
  return { days, date: arrival, label: days === 1 ? `tomorrow, ${label}` : label };
}

// ---- Suggested add-ons ------------------------------------------------------------
// Concrete priced SKUs that finish a drink made with what is already in the cart.

type Pick = readonly [slug: string, flavor: string];
const PAIRINGS: Readonly<Record<string, readonly Pick[]>> = {
  matcha: [["topping", "Classic Cheese Cream"], ["sugar-syrup", "Vanilla"], ["garnish", "Strawberry Cubes"]],
  chocolate: [["topping", "Coffee Crème"], ["sugar-syrup", "Salted Caramel"], ["garnish", "Banana Cubes"]],
  "chai-latte": [["sugar-syrup", "Vanilla"], ["topping", "Coffee Crème"], ["sugar-syrup", "Hazelnut"]],
  "raf-coffee": [["sugar-syrup", "Hazelnut"], ["topping", "Coffee Crème"], ["garnish", "Banana Cubes"]],
  "cream-latte": [["sugar-syrup", "Salted Caramel"], ["topping", "Classic Cheese Cream"], ["garnish", "Strawberry Cubes"]],
  frappe: [["sugar-syrup", "Salted Caramel"], ["topping", "Coffee Crème"], ["chocolate", "Hot Chocolate"]],
  milkshake: [["garnish", "Strawberry Cubes"], ["sugar-syrup", "Vanilla"], ["topping", "Classic Cheese Cream"]],
  "iced-tea": [["garnish", "Dragon Fruit Cubes"], ["sugar-syrup", "Raspberry"], ["cordial", "Classic Mojito"]],
  cordial: [["garnish", "Kiwi Cubes"], ["iced-tea", "Peach"], ["sugar-syrup", "Raspberry"]],
  tea: [["sugar-syrup", "Vanilla"], ["garnish", "Strawberry Cubes"], ["iced-tea", "Lemon"]],
};
const DEFAULT_PICKS: readonly Pick[] = [["topping", "Classic Cheese Cream"], ["sugar-syrup", "Vanilla"], ["garnish", "Strawberry Cubes"], ["chocolate", "Hot Chocolate No Sugar"]];

// "Chocolate Hot Chocolate" reads as "Hot Chocolate": the flavour already names the product.
export { lineTitle } from "./line-title";

export type Suggestion = Readonly<{ product: ShopProduct; flavor: string; unitAmount: number; pack: string | null }>;

export function suggestAddOns(items: readonly CartItem[], max = 3): Suggestion[] {
  const inCart = new Set(items.map(item => `${item.slug}::${item.flavor}`));
  const linesInCart = new Set(items.map(item => item.slug));
  const picks = [...items.flatMap(item => PAIRINGS[item.slug] ?? []), ...DEFAULT_PICKS];
  const chosen: Suggestion[] = [];
  const usedLines = new Set<string>();
  for (const [slug, flavor] of picks) {
    if (chosen.length >= max) break;
    if (inCart.has(`${slug}::${flavor}`) || usedLines.has(slug) || linesInCart.has(slug)) continue;
    const product = getShopProduct(slug);
    const unitAmount = getShopUnitAmount(slug, undefined, flavor);
    if (!product || !product.flavors.includes(flavor) || unitAmount === null) continue;
    usedLines.add(slug);
    chosen.push({ product, flavor, unitAmount, pack: getShopPackLabel(slug, flavor) });
  }
  return chosen;
}

// ---- Remember my details -------------------------------------------------------------

export type RememberedDetails = Partial<Record<
  "phone" | "name" | "email" | "businessType" | "company" | "trn" | "emirate" | "city" | "street" | "unit" | "notes" | "lat" | "lng",
  string>> & { invoice?: boolean };

const REMEMBER_KEY = "thebase:checkout-details:v1";
const REMEMBER_FIELDS = ["phone", "name", "email", "businessType", "company", "trn", "emirate", "city", "street", "unit", "notes", "lat", "lng"] as const;

export function loadRememberedDetails(): RememberedDetails | null {
  try {
    const raw = window.localStorage.getItem(REMEMBER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const details: RememberedDetails = {};
    for (const key of REMEMBER_FIELDS) if (typeof parsed[key] === "string" && (parsed[key] as string).length <= 500) details[key] = parsed[key] as string;
    if (typeof parsed.invoice === "boolean") details.invoice = parsed.invoice;
    return details;
  } catch { return null; }
}

export function saveRememberedDetails(details: RememberedDetails | null) {
  try {
    if (!details) window.localStorage.removeItem(REMEMBER_KEY);
    else window.localStorage.setItem(REMEMBER_KEY, JSON.stringify(details));
  } catch { /* Storage blocked: nothing to remember. */ }
}

const WHATSAPP_ORDER_LINES = 30;

/**
 * The basket as a WhatsApp message, for the moment the card form is not there.
 * A disabled Pay button and "temporarily unavailable" used to be the end of the order.
 */
export function whatsappOrderText(lines: readonly { name: string; quantity: number }[], total: string | null): string {
  const listed = lines.slice(0, WHATSAPP_ORDER_LINES).map((line) => `${line.name} x ${line.quantity}`);
  const rest = lines.length - listed.length;
  return [
    "Hello The Base, card payment is not available on the site and I would like to order:",
    ...listed,
    ...(rest > 0 ? [`and ${rest} more ${rest === 1 ? "product" : "products"}`] : []),
    ...(total ? [`Total on the site: ${total}`] : []),
  ].join("\n");
}
