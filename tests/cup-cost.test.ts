import assert from "node:assert/strict";
import test from "node:test";
import { cupPrice, cupPriceLabel } from "../src/lib/cup-cost";
import { CUP_EXAMPLE } from "../src/lib/cup-example";
import { costLabel, withVatFils } from "../src/lib/my-menu";
import { withVat } from "../src/lib/shop-payment";

// The table from the brief of 24 Dec 2026: pack price without VAT in fils, servings, serving ex VAT, serving incl. VAT.
const TABLE = [
  ["Matcha Classic 500 g", 4445, 25, 178, 187],
  ["Hot Chocolate 500 g", 2992, 14, 214, 224],
  ["Frappe Coffee 500 g", 3568, 14, 255, 268],
  ["Iced Tea Lemon 500 g", 3002, 25, 120, 126],
] as const;

// Money is printed with a fixed space after the currency. The checks below read it as a plain one.
const plain = (text: string) => text.replace(/\u00a0/g, " ");

test("a serving is counted from the pack price without VAT, half up to the fils", () => {
  for (const [name, pack, servings, exVat, inclVat] of TABLE) {
    assert.deepEqual(cupPrice(pack, servings), { exVat, inclVat }, name);
  }
});

test("a serving price always names its side of VAT, without VAT first", () => {
  assert.equal(plain(cupPriceLabel(cupPrice(4445, 25))), "AED 1.78 ex VAT (AED 1.87 incl. VAT)");
  for (const text of [CUP_EXAMPLE.perCup, CUP_EXAMPLE.perDay]) assert.match(plain(text), /^AED [\d.,]+ ex VAT \(AED [\d.,]+ incl\. VAT\)$/);
});

test("the day on the About page is whole pouches at the price list", () => {
  assert.equal(CUP_EXAMPLE.pouches, 4);
  // 4 x 44.45 and 4 x 46.67, while Matcha Classic keeps the price of the brief.
  if (plain(CUP_EXAMPLE.perCup).startsWith("AED 1.78 ")) assert.equal(plain(CUP_EXAMPLE.perDay), "AED 177.80 ex VAT (AED 186.68 incl. VAT)");
});

test("the menu builder and the solutions page print a serving the way the product pages do", () => {
  // The builder runs in the browser and does not carry the price list, so it rounds VAT by itself: to the same fils as the checkout.
  for (let fils = 1; fils <= 2000; fils += 1) {
    assert.equal(withVatFils(fils), withVat(fils));
    assert.equal(costLabel(fils), cupPriceLabel({ exVat: fils, inclVat: withVat(fils) }));
  }
  assert.equal(plain(costLabel(178)), "AED 1.78 ex VAT (AED 1.87 incl. VAT)");
});
