import { cupPrice, cupPriceLabel } from "./cup-cost";
import { getShopUnitAmount, withVat } from "./shop-payment";

// One real product for the examples on About and Showroom. The sums follow the price list.
const POUCH_GRAMS = 500;
const DOSE_GRAMS = 20;
const CUPS_A_DAY = 100;

export const CUP_EXAMPLE = (() => {
  const pouch = getShopUnitAmount("matcha", undefined, "Classic") ?? 0;
  const cups = POUCH_GRAMS / DOSE_GRAMS;
  const pouches = CUPS_A_DAY / cups;
  const perCup = cupPrice(pouch, cups);
  // The day is so many whole pouches at the shelf price, without VAT and with it.
  const perDay = { exVat: pouch * pouches, inclVat: withVat(pouch) * pouches };
  // The labels go into sentences. A table takes the two figures apart: `sums`.
  return { cups, cupsADay: CUPS_A_DAY, pouches, perCup: cupPriceLabel(perCup), perDay: cupPriceLabel(perDay), sums: { perCup, perDay } };
})();
