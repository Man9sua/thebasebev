import { briefText } from "@/components/private-label/client-text";
import { SITE_FACTS } from "@/content/site-facts";
import { translator } from "@/i18n/translate";
import { getShopUnitAmount } from "@/lib/shop-payment";
import { ChainPlanner } from "./ChainPlanner";
import type { ChainBase } from "./chain-plan";

const make = (name: string, line: string, flavour: string, grams: number): ChainBase => ({ id: line, name, line, flavour, grams, packPrice: (getShopUnitAmount(line, undefined, flavour) ?? 0) / 100 });

// Hot 8 oz doses of the line pages and the UAE price list, without VAT.
const BASES: readonly ChainBase[] = [
  make("Matcha latte", "matcha", "Classic", 20),
  make("Raf coffee", "raf-coffee", "Vanilla", 20),
  make("Chai latte", "chai-latte", "Karak", 25),
  make("Hot chocolate", "chocolate", "Hot Chocolate", 35),
  make("Frappe", "frappe", "Coffee", 35),
  make("Milkshake", "milkshake", "Vanilla", 30),
  make("Iced tea", "iced-tea", "Lemon", 20),
].filter((base) => base.packPrice > 0);

export function ChainPlannerPage() {
  const { pouchesPerCarton, cartons } = SITE_FACTS.pallet;
  return <ChainPlanner bases={BASES} logistics={{ packsInCarton: pouchesPerCarton, cartonsOnPallet: cartons }} brief={briefText(translator("en"))} />;
}
