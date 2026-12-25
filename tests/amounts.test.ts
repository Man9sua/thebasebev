import assert from "node:assert/strict";
import test from "node:test";
import { asciiDigits, parseAmount, typedQuantity } from "../src/lib/digits";
import { aed, calculate, isAmount, isPercent, num, percent, wholeAed } from "../src/components/resources/calculator/calc-model";

test("a comma before three digits is a thousands separator, except after a bare zero", () => {
  assert.equal(parseAmount("1,200"), 1200, "A café writing 1,200 g means twelve hundred");
  assert.equal(parseAmount("1,200,000"), 1200000);
  assert.equal(parseAmount("1,200.50"), 1200.5);
  assert.equal(parseAmount("0,125"), 0.125, "Grouping a bare zero into thousands would mean nothing");
  assert.equal(parseAmount("0,5"), 0.5);
  assert.equal(parseAmount("12,50"), 12.5, "Two digits after the comma is money, not thousands");
});

test("spaces and Arabic digits are read, letters are not", () => {
  assert.equal(parseAmount("1 200"), 1200);
  assert.equal(parseAmount("1\u00a0200"), 1200, "A non-breaking space is what a paste from Excel carries");
  assert.equal(parseAmount("١٢٠٠"), 1200);
  assert.equal(asciiDigits("٠٫٥"), "0\u066b5");
  assert.equal(parseAmount("12abc"), null, "Half a number is not a number");
  assert.equal(parseAmount("-5"), null, "Nothing in the calculator can be negative");
  assert.equal(parseAmount(""), null);
});

// Found by testing on 25 Dec 2026: the quantity field in the cart dropped ٣ and
// １２ without a word, so a buyer on an Arabic, Japanese or Korean keyboard could not type a number.
test("a quantity typed on an Arabic or full-width keyboard is a quantity", () => {
  assert.equal(asciiDigits("１２"), "12");
  assert.equal(parseAmount("１２"), 12);
  assert.equal(typedQuantity("٣"), "3");
  assert.equal(typedQuantity("۱۲"), "12");
  assert.equal(typedQuantity("１２"), "12");
  assert.equal(typedQuantity(" 20 "), "20");
  assert.equal(typedQuantity(""), "");
  assert.equal(typedQuantity("1.5"), null);
  assert.equal(typedQuantity("-1"), null);
  assert.equal(typedQuantity("12a"), null);
});

test("the calculator falls back to zero but marks the field that made it", () => {
  assert.equal(num("1,200"), 1200);
  assert.equal(num("12abc"), 0);
  assert.equal(num(Number.NaN), 0);
  assert.equal(isAmount("1,200"), true);
  assert.equal(isAmount(""), true, "An empty field is not yet wrong");
  assert.equal(isAmount("12abc"), false);
});

// The sixth mutation in the December review — UAE VAT distorted in the cost
// calculator — was the only one no test noticed. These are those tests. A café
// prices its menu on these numbers, so a wrong rate is a wrong menu.
const ROW = { id: "r1", name: "Chocolate", price: "60", pack: "1000", use: "25", unit: "g" as const };

function input(overrides: Partial<Parameters<typeof calculate>[0]> = {}) {
  return { rows: [ROW], waste: "0", price: "21", target: 25, perDay: "0", delivery: false,
    commission: "0", ourSec: "0", altCost: "0", altSec: "0", ...overrides };
}

test("the calculator takes 5% UAE VAT off the menu price, not off the cost", () => {
  const { cost, pct, profit } = calculate(input());
  assert.equal(cost, 1.5, "60 AED a kilo, 25 g a drink");
  // 21 AED on the menu is 20 ex VAT, so the cost share is 1.5 / 20.
  assert.equal(Number(pct.toFixed(4)), 7.5);
  assert.equal(Number(profit.toFixed(4)), 18.5);
});

test("waste, delivery commission and the target margin all move the numbers", () => {
  assert.equal(Number(calculate(input({ waste: "10" })).cost.toFixed(4)), 1.65, "Costs run in floats here, so the display rounds");
  // A 30% delivery commission comes off the ex-VAT price: 20 * 0.7 - 1.5.
  assert.equal(Number(calculate(input({ delivery: true, commission: "30" })).profit.toFixed(4)), 12.5);
  assert.equal(calculate(input({ commission: "30" })).profit, 18.5, "Commission only counts when delivery is on");
  // Target 25%: cost 1.5 needs 6 ex VAT, 6.30 with VAT, rounded up to the half.
  assert.equal(calculate(input({ target: 25 })).suggested, 6.5);
});

test("the verdict follows the 30 and 35 per cent lines a café is judged on", () => {
  assert.equal(calculate(input({ price: "5.25" })).verdict, "ok", "Exactly 30%");
  assert.equal(calculate(input({ price: "4.7" })).verdict, "mid");
  assert.equal(calculate(input({ price: "4" })).verdict, "bad");
});

// Found by testing on 25 Dec 2026, by putting 0, nothing, twelve nines and 120%
// into every field of the calculators.
test("an empty menu price is not a healthy cost share", () => {
  for (const price of ["", "0", "abc"]) {
    const result = calculate(input({ price }));
    assert.equal(result.verdict, "none", JSON.stringify(price));
    assert.equal(result.profit, 0, "No price, no profit to show");
    assert.equal(result.monthly, 0);
  }
  assert.equal(calculate(input({ price: "21" })).verdict, "ok");
});

test("money prints with separators, a real minus and no negative zero or exponent", () => {
  assert.equal(aed(5.705), "AED 5.71");
  assert.equal(aed(62400), "AED 62,400.00");
  assert.equal(aed(-5.71), "\u2212AED 5.71");
  assert.equal(aed(-0.001), "AED 0.00");
  assert.equal(aed(Number.NaN), "AED 0.00");
  assert.equal(aed(4.000000000392e22).includes("e+"), false);
  assert.equal(wholeAed(-595.4), "\u2212AED 595");
  assert.equal(wholeAed(-0.2), "AED 0");
  assert.equal(wholeAed(18291.3), "AED 18,291");
});

test("a number too large to be a café is marked and counted as nothing", () => {
  assert.equal(num("1000000"), 1_000_000);
  assert.equal(num("999999999999"), 0);
  assert.equal(isAmount("999999999999"), false);
  assert.equal(isAmount("1,000,000"), true);
  const result = calculate(input({ rows: [{ ...ROW, price: "999999999999", pack: "999999999999", use: "999999999999" }], perDay: "999999999999" }));
  assert.equal(result.cost, 0);
  assert.equal(aed(result.cost), "AED 0.00");
});

test("waste and commission stop short of 100%", () => {
  assert.equal(percent("10"), 10);
  assert.equal(percent("95"), 95);
  assert.equal(percent("100"), 0);
  assert.equal(isPercent("95"), true);
  assert.equal(isPercent("120"), false);
  assert.equal(isPercent(""), true);
  assert.equal(calculate(input({ waste: "150" })).cost, 1.5, "150% waste is a typing slip, so the cost stays the cost");
  const delivered = calculate(input({ delivery: true, commission: "100" }));
  assert.ok(Number.isFinite(delivered.suggested) && delivered.suggested > 0);
  assert.equal(delivered.suggested, calculate(input()).suggested, "a commission that cannot be is ignored, not turned into a price of nothing");
});
