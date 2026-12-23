import { num } from "@/components/resources/calculator/calc-model";
import { UAE_VAT_MULTIPLIER } from "@/lib/uae-terms";

// Menu engineering by Kasavana and Smith: every drink is placed by how often it sells and how much one cup earns.
export type MenuRow = { id: string; name: string; price: string; cost: string; sold: string };
export type Group = "keep" | "price" | "show" | "replace";
export type Checked = { id: string; name: string; earns: number; month: number; sold: number; group: Group };

// A drink counts as popular from 70% of an equal share of the sales.
const POPULAR_SHARE = 0.7;
export const MIN_DRINKS = 3;

export function checkMenu(rows: readonly MenuRow[]) {
  const drinks = rows.filter((row) => row.name.trim() && num(row.price) > 0).map((row) => {
    const earns = num(row.price) / UAE_VAT_MULTIPLIER - num(row.cost);
    const sold = num(row.sold);
    return { id: row.id, name: row.name.trim(), earns, sold, month: earns * sold };
  });
  const sold = drinks.reduce((sum, drink) => sum + drink.sold, 0);
  const month = drinks.reduce((sum, drink) => sum + drink.month, 0);
  const average = sold ? month / sold : 0;
  const popularFrom = drinks.length ? (sold / drinks.length) * POPULAR_SHARE : 0;
  const checked: Checked[] = drinks.map((drink) => {
    const rich = drink.earns >= average;
    const group: Group = drink.sold >= popularFrom ? (rich ? "keep" : "price") : rich ? "show" : "replace";
    return { ...drink, group };
  }).sort((a, b) => b.month - a.month);
  return { checked, month, average, ready: drinks.length >= MIN_DRINKS && sold > 0 };
}

/** One dirham more on the menu, after 5% VAT, at the same sales. */
export const oneDirhamMore = (sold: number) => sold / UAE_VAT_MULTIPLIER;

export const EXAMPLE: readonly MenuRow[] = [
  { id: "e1", name: "Cappuccino", price: "18", cost: "4.1", sold: "1100" },
  { id: "e2", name: "Spanish latte", price: "24", cost: "5.8", sold: "900" },
  { id: "e3", name: "Iced matcha latte", price: "28", cost: "9.5", sold: "240" },
  { id: "e4", name: "Hot chocolate", price: "20", cost: "8", sold: "160" },
  { id: "e5", name: "Lemonade", price: "24", cost: "4.5", sold: "420" },
];
