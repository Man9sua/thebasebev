import { getShopUnitAmount } from "@/lib/shop-payment";
import { MenuCheck, type Idea } from "./MenuCheck";

const POUCH_GRAMS = 500;
const base = (line: string, flavour: string, grams: number) => `AED ${(((getShopUnitAmount(line, undefined, flavour) ?? 0) / 100 / POUCH_GRAMS) * grams).toFixed(2)}`;

// Tested recipes of the line pages with the price of the base in one cup, without VAT.
const IDEAS: readonly Idea[] = [
  { name: "Iced Matcha Latte", line: "matcha", flavour: "Classic", grams: 30, cost: base("matcha", "Classic", 30) },
  { name: "Classic Raf", line: "raf-coffee", flavour: "Vanilla", grams: 20, cost: base("raf-coffee", "Vanilla", 20) },
  { name: "Hot Chai Latte", line: "chai-latte", flavour: "Karak", grams: 25, cost: base("chai-latte", "Karak", 25) },
  { name: "Iced Tea", line: "iced-tea", flavour: "Lemon", grams: 20, cost: base("iced-tea", "Lemon", 20) },
];

export function MenuCheckPage() {
  return <MenuCheck ideas={IDEAS} />;
}
