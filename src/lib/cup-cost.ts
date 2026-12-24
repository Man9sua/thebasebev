import { formatShopMoney, withVat } from "./shop-payment";
import { skuPageFor, type SkuPage } from "./sku-pages";

/** The base for one serving, in fils: counted from the pack price without VAT, and the same serving with VAT. */
export type CupPrice = { exVat: number; inclVat: number };

/** The price list keeps pack prices without VAT. Each figure is rounded half up to the fils. */
export function cupPrice(unitAmount: number, cups: number): CupPrice {
  return { exVat: Math.round(unitAmount / cups), inclVat: Math.round(withVat(unitAmount) / cups) };
}

/** "AED 1.78 ex VAT (AED 1.87 incl. VAT)": first the figure a VAT-registered café sets against its margin, then what it pays. */
export const cupPriceLabel = (price: CupPrice) => `${formatShopMoney(price.exVat)} ex VAT (${formatShopMoney(price.inclVat)} incl. VAT)`;

/** Price of the base in one cup, from the shop price and the yield. Null when either is not one clear number. */
export function cupCost(page: SkuPage | undefined): CupPrice | null {
  const cups = page?.content.numbers.cupsPerPack?.match(/^(\d+) (?:cups?|servings?)$/)?.[1];
  if (!page || !cups || page.unitAmount === null) return null;
  return cupPrice(page.unitAmount, Number(cups));
}

const EXAMPLES = [["chocolate", "Hot Chocolate"], ["matcha", "Classic"], ["iced-tea", "Lemon"]] as const;

/** Three everyday products for the FAQ and the comparison page. */
export const CUP_COSTS = EXAMPLES.flatMap(([line, flavour]) => {
  const page = skuPageFor(line, flavour);
  const cost = cupCost(page);
  return page && cost ? [{ name: page.content.name.replace(/\s*500\s*g$/, ""), href: page.path, dose: page.content.numbers.dose!, cost: cupPriceLabel(cost) }] : [];
});
