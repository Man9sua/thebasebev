import assert from "node:assert/strict";
import test from "node:test";
import { deliveryEstimate, formatUaeMobile, isEmail, isTrn, isUaeMobile, lineTitle, normaliseTrn, suggestAddOns, uaeMobileE164, whatsappOrderText } from "../src/lib/checkout-form";

test("UAE mobile mask accepts what browsers autofill and people paste", () => {
  for (const value of ["+971 55 765 4321", "+971557654321", "00971557654321", "0557654321", "55 765 4321"]) {
    assert.equal(formatUaeMobile(value), "55 765 4321");
    assert.equal(isUaeMobile(value), true);
    assert.equal(uaeMobileE164(value), "+971557654321");
  }
  assert.equal(isUaeMobile("5012"), false);
  assert.equal(isUaeMobile("42800375"), false, "A landline is not a mobile");
});

test("UAE mobile reads Arabic digits and shows one digit too many instead of hiding it", () => {
  assert.equal(formatUaeMobile("٠٥٥٧٦٥٤٣٢١"), "55 765 4321", "Arabic-Indic digits");
  assert.equal(formatUaeMobile("۰۵۵۷۶۵۴۳۲۱"), "55 765 4321", "Persian digits");
  assert.equal(isUaeMobile("٠٥٥٧٦٥٤٣٢١"), true);
  assert.equal(formatUaeMobile("5576543219"), "55 765 4321 9", "The extra digit stays visible");
  assert.equal(isUaeMobile("5576543219"), false, "Ten digits is a typo, not a number");
});

test("TRN keeps a mistyped extra digit so the customer is told, not quietly corrected", () => {
  assert.equal(normaliseTrn("100 1234 5670 0003"), "100123456700003");
  assert.equal(normaliseTrn("١٠٠١٢٣٤٥٦٧٠٠٠٠٣"), "100123456700003", "Arabic digits");
  assert.equal(isTrn("١٠٠١٢٣٤٥٦٧٠٠٠٠٣"), true);
  assert.equal(isTrn("1001234567000031"), false, "Sixteen digits is not a TRN");
});

test("an email needs something on both sides of every dot", () => {
  for (const value of ["sales@thebasebev.com", "a.b+tag@mail.co.uk", " ops@thebasebev.com "]) assert.equal(isEmail(value), true, value);
  for (const value of ["a@b..co", "a@b.", "a@.co", ".a@b.co", "a@bco", "a b@c.co"]) assert.equal(isEmail(value), false, value);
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

// Found by testing on 25 Dec 2026: with card payment unavailable the Pay button
// was switched off and nothing else on the page finished the order.
test("an order that cannot be paid by card can be sent on WhatsApp", () => {
  assert.equal(
    whatsappOrderText([{ name: "Matcha Classic", quantity: 2 }, { name: "Hot Chocolate", quantity: 1 }], "AED 171.23"),
    "Hello The Base, card payment is not available on the site and I would like to order:\nMatcha Classic x 2\nHot Chocolate x 1\nTotal on the site: AED 171.23",
  );
  const long = whatsappOrderText(Array.from({ length: 32 }, (_, index) => ({ name: `Product ${index + 1}`, quantity: 1 })), null);
  assert.equal(long.split("\n").length, 32, "thirty lines, the heading and the rest in one line");
  assert.ok(long.endsWith("and 2 more products"));
  assert.ok(!long.includes("Total"));
});
