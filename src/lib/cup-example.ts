import { formatShopMoney, getShopUnitAmount, withVat } from "./shop-payment";

// One real product for the examples on About and Showroom. The sums follow the price list.
const POUCH_GRAMS = 500;
const DOSE_GRAMS = 20;
const CUPS_A_DAY = 100;

export const CUP_EXAMPLE = (() => {
  const pouch = withVat(getShopUnitAmount("matcha", undefined, "Classic") ?? 0);
  const cups = POUCH_GRAMS / DOSE_GRAMS;
  const pouches = CUPS_A_DAY / cups;
  return { cups, cupsADay: CUPS_A_DAY, pouches, perCup: formatShopMoney(Math.round(pouch / cups)), perDay: formatShopMoney(pouch * pouches) };
})();
