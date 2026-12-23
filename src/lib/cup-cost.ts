import { formatShopMoney, withVat } from "./shop-payment";
import { skuPageFor, type SkuPage } from "./sku-pages";

/** Price of the base in one cup, from the shop price and the yield. Null when either is not one clear number. */
export function cupCost(page: SkuPage | undefined): string | null {
  const cups = page?.content.numbers.cupsPerPack?.match(/^(\d+) (?:cups?|servings?)$/)?.[1];
  if (!page || !cups || page.unitAmount === null) return null;
  return formatShopMoney(Math.round(withVat(page.unitAmount) / Number(cups)));
}

const EXAMPLES = [["chocolate", "Hot Chocolate"], ["matcha", "Classic"], ["iced-tea", "Lemon"]] as const;

/** Three everyday products for the FAQ and the comparison page. */
export const CUP_COSTS = EXAMPLES.flatMap(([line, flavour]) => {
  const page = skuPageFor(line, flavour);
  const cost = cupCost(page);
  return page && cost ? [{ name: page.content.name.replace(/\s*500\s*g$/, ""), href: page.path, dose: page.content.numbers.dose!, cost }] : [];
});
