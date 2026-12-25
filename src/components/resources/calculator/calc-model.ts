import { parseAmount } from "@/lib/digits";
import { getShopUnitAmount } from "@/lib/shop-payment";
import { UAE_VAT_MULTIPLIER } from "@/lib/uae-terms";

export const DAYS = 30;

export type Unit = "g" | "ml" | "pc";

export type Row = {
  id: string;
  name: string;
  price: string;
  pack: string;
  unit: Unit;
  use: string;
};

type PresetRow = [name: string, price: number, pack: number, unit: Unit, use: number];
export type PresetBase = { line: string; flavour: string; name: string; grams: number };
type Preset = { base: PresetBase; rest: readonly PresetRow[] };

const BASE_PACK_GRAMS = 500;
const cup: PresetRow = ["Cup and lid", 40, 50, "pc", 1];
const milk = (ml: number): PresetRow => ["Milk", 7, 1000, "ml", ml];
const beans: PresetRow = ["Espresso beans", 120, 1000, "g", 18];

// Doses come from the recipes on the line pages, base prices from the price list. Milk, beans and cups are examples.
export const PRESETS = {
  "Raf coffee": { base: { line: "raf-coffee", flavour: "Vanilla", name: "Raf Vanilla", grams: 20 }, rest: [milk(200), beans, cup] },
  "Matcha latte": { base: { line: "matcha", flavour: "Classic", name: "Matcha Classic", grams: 20 }, rest: [milk(200), cup] },
  "Hot chocolate": { base: { line: "chocolate", flavour: "Hot Chocolate", name: "Hot Chocolate", grams: 35 }, rest: [milk(200), cup] },
  "Chai latte": { base: { line: "chai-latte", flavour: "Karak", name: "Chai Karak", grams: 25 }, rest: [milk(150), cup] },
  "Frappé": { base: { line: "frappe", flavour: "Coffee", name: "Frappe Coffee", grams: 35 }, rest: [milk(200), beans, cup] },
  "Milkshake": { base: { line: "milkshake", flavour: "Vanilla", name: "Milkshake Vanilla", grams: 30 }, rest: [milk(200), cup] },
  "Iced tea": { base: { line: "iced-tea", flavour: "Lemon", name: "Iced Tea Lemon", grams: 20 }, rest: [cup] },
} satisfies Record<string, Preset>;

export type PresetName = keyof typeof PRESETS;
export const PRESET_NAMES = Object.keys(PRESETS) as PresetName[];
export const DEFAULT_PRESET: PresetName = "Raf coffee";

/** Pack price without VAT, in AED. */
export const basePackPrice = ({ line, flavour }: { line: string; flavour: string }) => (getShopUnitAmount(line, undefined, flavour) ?? 0) / 100;

/** The base is always the first row, so the page can tell how many packs a month takes. */
export const baseRowId = (name: PresetName) => `${name}-0`;

/** Packs for a month, or null when the row is not weighed in grams or is empty. */
export function packsPerMonth(row: Row | undefined, perDay: string): number | null {
  if (!row || row.unit !== "g" || !num(row.pack)) return null;
  return Math.ceil((num(row.use) * num(perDay) * DAYS) / num(row.pack)) || null;
}

export function presetRows(name: PresetName): Row[] {
  const { base, rest } = PRESETS[name] as Preset;
  const first: PresetRow = [`${base.name} base`, basePackPrice(base), BASE_PACK_GRAMS, "g", base.grams];
  return [first, ...rest].map((row, index) => ({
    id: `${name}-${index}`,
    name: row[0],
    price: String(row[1]),
    pack: String(row[2]),
    unit: row[3],
    use: String(row[4]),
  }));
}

export const ADD_BUTTONS: { label: string; unit: Unit }[] = [
  { label: "Ingredient", unit: "g" },
  { label: "Liquid", unit: "ml" },
  { label: "Packaging", unit: "pc" },
];

export const TARGETS = [20, 25, 30] as const;

export const T = {
  title: "Drink cost calculator",
  lead: "Enter what you pay and how much goes in the cup. You get the cost per drink, your cost percentage and the price to charge.",
  start: "Start from a drink",
  ing: "Ingredient",
  packPrice: "Pack price, AED",
  packSize: "Pack size",
  inCup: "In one cup",
  cost: "Cost",
  waste: "Waste",
  wasteNote: "Milk left in the pitcher, spills, tastings. Most cafés lose 5 to 10%.",
  delivery: "Delivery app",
  commission: "Delivery app commission",
  delNote: "Talabat, Deliveroo and others take a commission from each order.",
  costCup: "Cost per drink, ex VAT",
  altCostCup: "Cost per drink, AED ex VAT",
  withWaste: "incl. {w}% waste",
  menuPrice: "Menu price, AED with 5% VAT",
  pct: "Cost %",
  none: "Enter the menu price",
  noPrice: "No price",
  ok: "Healthy",
  mid: "On the edge",
  bad: "Too high, raise the price",
  profit: "Profit per drink",
  afterVat: "after VAT",
  afterDel: "after VAT and commission",
  target: "Target cost",
  suggested: "Suggested menu price",
  use: "Use this price",
  perDay: "Drinks sold a day",
  monthly: "Profit a month",
  dl: "Download PDF",
  cmpTitle: "The Base or from scratch",
  cmpLead: "The same drink made with our base, and with syrups, sauces and powders mixed at the bar.",
  withBase: "With The Base",
  withBaseNote: "One scoop. Same taste every cup.",
  altName: "Syrup and sauce",
  altNote: "Enter your current cost and time for this drink.",
  altEmpty: "Enter your cost",
  altEmptyTime: "Enter your time",
  wage: "Barista cost per hour, AED (optional)",
  wageMonth: "Barista cost a month",
  want: "Profit you want per drink, AED",
  wantPrice: "Price for this profit",
  month: "For a month",
  pack: "{n} pack of {size} g",
  packs: "{n} packs of {size} g",
  addPack: "Add a pack to cart",
  samples: "Get free samples",
  send: "Send this to WhatsApp",
  secs: "Seconds per drink",
  diff: "Difference",
  moneyMonth: "Money a month",
  timeMonth: "Barista time a month",
  hours: "h",
  foot: "Most cafés keep drink cost at 20 to 30% of the price without VAT. Prices of The Base are from our UAE price list, without VAT. Milk, coffee and cups are examples, so put your own prices.",
  drink: "Your drink",
  remove: "Remove",
} as const;

// A number the calculator can work with. Garbage counts as zero so the sheet
// still renders; isAmount tells the field to mark itself, so nobody reads a
// cost built on a value we quietly dropped.
// Above this a number is a slip of the finger, not a café. Twelve nines in a
// field used to print "AED 4.000000000392e+22" as the cost of a cup.
export const MAX_AMOUNT = 1_000_000;
// Waste and commission are shares of one cup and one sale. At 100% commission
// the price to charge is infinite, so the fields stop short of it.
export const MAX_PERCENT = 95;

export function num(value: string | number): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const parsed = parseAmount(value);
  return parsed === null || parsed > MAX_AMOUNT ? 0 : parsed;
}

export function isAmount(value: string) {
  if (value.trim() === "") return true;
  const parsed = parseAmount(value);
  return parsed !== null && parsed <= MAX_AMOUNT;
}

/** A percentage field: the same reading as num, but nothing above MAX_PERCENT. */
export function percent(value: string): number {
  const parsed = num(value);
  return parsed > MAX_PERCENT ? 0 : parsed;
}

export function isPercent(value: string) {
  return isAmount(value) && num(value) <= MAX_PERCENT;
}

const MINUS = "\u2212";

/** AED 1,234.50, a loss as −AED 5.71, and never "AED -0.00" for half a fils below zero. */
export function aed(value: number) {
  const rounded = Math.round((Number.isFinite(value) ? value : 0) * 100) / 100 || 0;
  const text = Math.abs(rounded).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${rounded < 0 ? MINUS : ""}AED ${text}`;
}

export function lineCost(row: Row): number {
  return num(row.pack) ? (num(row.price) / num(row.pack)) * num(row.use) : 0;
}

export type CalcInput = {
  rows: Row[];
  waste: string;
  price: string;
  target: number;
  perDay: string;
  delivery: boolean;
  commission: string;
  ourSec: string;
  altCost: string;
  altSec: string;
  wage?: string;
  want?: string;
};

export function calculate(s: CalcInput) {
  const raw = s.rows.reduce((sum, row) => sum + lineCost(row), 0);
  const cost = raw * (1 + percent(s.waste) / 100);
  const exVat = num(s.price) / UAE_VAT_MULTIPLIER;
  const cm = s.delivery ? percent(s.commission) / 100 : 0;
  const pct = exVat ? (cost / exVat) * 100 : 0;
  // Without a menu price there is no share and no profit to judge: an empty
  // price field used to read "0.0%, Healthy" next to a loss of the whole cost.
  const profit = exVat ? exVat * (1 - cm) - cost : 0;
  const suggested = Math.ceil((cost / (s.target / 100) / (1 - cm)) * UAE_VAT_MULTIPLIER * 2) / 2;
  const verdict: "none" | "ok" | "mid" | "bad" = !exVat ? "none" : pct <= 30 ? "ok" : pct <= 35 ? "mid" : "bad";
  const forProfit = Math.ceil(((num(s.want ?? "") + cost) / (1 - cm)) * UAE_VAT_MULTIPLIER * 2) / 2;
  const days = num(s.perDay) * DAYS;
  const saveMoney = (num(s.altCost) - cost) * days;
  const saveHours = ((num(s.altSec) - num(s.ourSec)) * days) / 3600;
  return {
    cost,
    pct,
    profit,
    suggested: Number.isFinite(suggested) ? suggested : 0,
    verdict,
    monthly: profit * days,
    saveMoney,
    saveHours,
    saveWage: saveHours * num(s.wage ?? ""),
    forProfit: Number.isFinite(forProfit) ? forProfit : 0,
  };
}

export function wholeAed(value: number) {
  const rounded = Math.round(Number.isFinite(value) ? value : 0) || 0;
  return `${rounded < 0 ? MINUS : ""}AED ${Math.abs(rounded).toLocaleString("en-US")}`;
}
export const signed = (value: number, text: string) => `${value >= 0 ? "+" : ""}${text}`;

let addedRows = 0;
export function newRowId(): string {
  addedRows += 1;
  return `added-${addedRows}`;
}
