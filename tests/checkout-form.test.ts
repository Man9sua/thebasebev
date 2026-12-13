import assert from "node:assert/strict";
import test from "node:test";
import { deliveryEstimate, formatUaeMobile, isTrn, isUaeMobile, lineTitle, suggestAddOns, uaeMobileE164 } from "../src/lib/checkout-form";

test("UAE mobile mask accepts what browsers autofill and people paste", () => {
  for (const value of ["+971 55 765 4321", "+971557654321", "00971557654321", "0557654321", "55 765 4321"]) {
    assert.equal(formatUaeMobile(value), "55 765 4321");
    assert.equal(isUaeMobile(value), true);
    assert.equal(uaeMobileE164(value), "+971557654321");
  }
  assert.equal(isUaeMobile("5012"), false);
  assert.equal(isUaeMobile("42800375"), false, "A landline is not a mobile");
});

test("TRN has 15 digits and starts with 100", () => {
  assert.equal(isTrn("100123456700003"), true);
  assert.equal(isTrn("100 1234 5670 0003"), true);
  assert.equal(isTrn("200123456700003"), false);
  assert.equal(isTrn("123"), false);
});

test("delivery: weekdays next day, Saturday to Monday, Sunday to Monday (Dubai time)", () => {
  assert.deepEqual([1, "tomorrow, Tue 15 Dec"], [deliveryEstimate(new Date("2026-12-14T10:00:00+04:00")).days, deliveryEstimate(new Date("2026-12-14T10:00:00+04:00")).label]);
  assert.equal(deliveryEstimate(new Date("2026-12-18T10:00:00+04:00")).label, "tomorrow, Sat 19 Dec");
  assert.equal(deliveryEstimate(new Date("2026-12-19T10:00:00+04:00")).label, "Mon 21 Dec");
  assert.equal(deliveryEstimate(new Date("2026-12-20T23:30:00+04:00")).label, "tomorrow, Mon 21 Dec");
});

test("add-ons are priced SKUs from other lines, never what is already in the basket, at most 3", () => {
  const matcha = suggestAddOns([{ slug: "matcha", flavor: "Classic", quantity: 1 }]);
  assert.equal(matcha.length, 3);
  assert.deepEqual(matcha.map(item => item.product.slug), ["topping", "sugar-syrup", "garnish"]);
  assert.ok(matcha.every(item => item.unitAmount > 0));
  const topping = suggestAddOns([{ slug: "topping", flavor: "Classic Cheese Cream", quantity: 1 }]);
  assert.ok(topping.every(item => item.product.slug !== "topping"));
});

test("line titles do not repeat the product name", () => {
  assert.equal(lineTitle("Chocolate", "Hot Chocolate"), "Hot Chocolate");
  assert.equal(lineTitle("Matcha", "Classic"), "Matcha Classic");
});
