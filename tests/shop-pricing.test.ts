import assert from "node:assert/strict";
import test from "node:test";
import { getShopQuote, getShopUnitAmount, lineInclVat, SHOP_PAYMENT_PRICING, uaeFreeDelivery, withVat, type ShopPaymentPricing } from "../src/lib/shop-payment";
import { combineShopBaskets } from "../src/lib/shop-basket";
import { UAE_DELIVERY_FEE_INCL_FILS, UAE_DELIVERY_FEE_LABEL } from "../src/lib/uae-terms";
import priceList from "../src/data/shop-prices.json";
import { getShopProduct } from "../src/data/shop";

const variant = (unitAmount: number) => ({ slug: "milkshake", flavor: "Vanilla", sku: "MS-001-f500", unitAmount, packGrams: 500, sampleWeightGrams: 50 });
const pricing = (unitAmount: number): ShopPaymentPricing => ({ ...SHOP_PAYMENT_PRICING, variants: [variant(unitAmount)] });
const paid = { slug: "milkshake", flavor: "Vanilla", quantity: 1, kind: "products" as const };
const sample = { ...paid, kind: "samples" as const };
const quote = (unitAmount: number, samples = 0) => getShopQuote({ kind: "products", country: "AE", shippingMethod: "standard", items: [paid, ...(samples ? [{ ...sample, quantity: samples }] : [])] }, pricing(unitAmount));

test("approved Excel prices preserve variant, pack size and two-decimal AED amounts", () => {
  // 88 rows from the Excel list, the five pure powder tins and 68 flavours with an Odoo product,
  // all priced at the owner's request on 28 Dec 2026, plus 9 At Home stick boxes at the owner's RSP.
  assert.equal(priceList.records.length, 170);
  assert.equal(new Set(priceList.records.map(item => `${item.slug}::${item.flavor}`)).size, 170);
  assert.ok(priceList.records.every(item => Number.isSafeInteger(item.unitAmount) && item.unitAmount > 0));
  assert.equal(getShopUnitAmount("milkshake", undefined, "Vanilla"), 2800);
  assert.equal(getShopUnitAmount("milkshake", undefined, "Banana"), 2706);
  assert.equal(getShopUnitAmount("milkshake", undefined, "Strawberry"), 2835);
  // At Home at the owner's RSP with VAT: AED 14.95 for 150 g, AED 39 for a box of 10 matcha sticks.
  assert.equal(getShopUnitAmount("at-home", undefined, "Milkshake Cookies & Cream"), 1424);
  assert.equal(getShopUnitAmount("at-home", undefined, "Matcha Pink Sticks"), 3714);
  assert.equal(getShopUnitAmount("at-home", undefined, "Chocolate Mocha Sticks"), null);
  assert.equal(getShopUnitAmount("milkshake", undefined, "Cookies & Cream"), 3733);
  assert.equal(getShopUnitAmount("raf-coffee", undefined, "Banana Ice Cream"), null);
  assert.equal(getShopUnitAmount("puree", undefined, "Mango"), null);
});

test("UAE free delivery starts at AED 200 of products with VAT, which is AED 190.48 before VAT", () => {
  assert.deepEqual(quote(18_000), { ready: true, subtotal: 18_000, shipping: 1429, vat: 971, total: 20_400, subtotalIncl: 18_900, shippingIncl: 1500, reason: null, currency: "aed" });
  assert.equal(quote(19_047).shipping, 1429);
  assert.equal(quote(19_048).shipping, 0);
  assert.equal(quote(19_048).subtotalIncl, 20_000);
  assert.equal(quote(19_049).shipping, 0);
});

test("delivery below the free line is AED 15 as charged, VAT included", () => {
  assert.equal(quote(100).shippingIncl, UAE_DELIVERY_FEE_INCL_FILS);
  assert.equal(UAE_DELIVERY_FEE_LABEL, "AED 15");
});

test("the cart's free-delivery line agrees with what checkout charges", () => {
  assert.deepEqual(uaeFreeDelivery(0), { free: false, left: 20_000, shown: 0, target: 20_000 });
  assert.deepEqual(uaeFreeDelivery(19_047), { free: false, left: 1, shown: 19_999, target: 20_000 });
  assert.deepEqual(uaeFreeDelivery(19_048), { free: true, left: 0, shown: 20_000, target: 20_000 });
  for (const net of [100, 9_999, 19_000, 19_047, 19_048, 25_000]) assert.equal(uaeFreeDelivery(net).free, quote(net).shipping === 0, String(net));
});

test("goods and samples share one delivery; samples never qualify an order for free delivery", () => {
  assert.equal(quote(19_047, 3).subtotal, 19_047);
  assert.equal(quote(19_047, 3).shipping, 1429);
  assert.equal(quote(19_048, 3).shipping, 0);
  assert.equal(quote(2800, 4).total, 4440);
});

test("sample-only flat delivery includes VAT and applies through 5 kg, not beyond", () => {
  const input = { kind: "samples" as const, country: "AE", shippingMethod: "standard" as const, items: [{ ...sample, quantity: 100 }] };
  assert.deepEqual(getShopQuote(input, pricing(2800)), { ready: true, subtotal: 0, shipping: 1429, vat: 71, total: 1500, subtotalIncl: 0, shippingIncl: 1500, reason: null, currency: "aed" });
  const tooHeavy = getShopQuote({ ...input, items: [{ ...sample, quantity: 101 }] }, pricing(2800));
  assert.equal(tooHeavy.ready, false);
  assert.equal(tooHeavy.shipping, null);
  assert.match(tooHeavy.reason!, /over 5 kg/);
  const unknownWeight = getShopQuote(input, { ...pricing(2800), variants: [{ ...variant(2800), sampleWeightGrams: null }] });
  assert.equal(unknownWeight.ready, false);
  assert.equal(unknownWeight.total, null);
});

test("VAT rounds per line plus delivery and never mutates a net price", () => {
  const input = { kind: "products" as const, country: "AE", shippingMethod: "standard" as const, items: [{ ...paid, quantity: 3 }] };
  const result = getShopQuote(input, pricing(2835));
  assert.equal(result.subtotal, 8505);
  assert.equal(result.vat, 496);
  assert.equal(result.total, 10_430);
});

test("unknown variants, non-UAE delivery and unapproved express fees stay on quotation", () => {
  assert.equal(getShopQuote({ kind: "products", country: "AE", shippingMethod: "standard", items: [{ ...paid, flavor: "Pecan" }] }).ready, false);
  assert.equal(getShopQuote({ kind: "products", country: "SA", shippingMethod: "standard", items: [paid] }).ready, false);
  assert.equal(getShopQuote({ kind: "products", country: "AE", shippingMethod: "express", items: [paid] }).ready, false);
});

test("combining baskets preserves identical product/sample flavours and country separation", () => {
  const saved = [{ slug: "milkshake", flavor: "Vanilla", quantity: 2 }];
  assert.deepEqual(combineShopBaskets("AE", saved, saved), [{ ...saved[0], kind: "products" }, { ...saved[0], kind: "samples" }]);
  assert.deepEqual(combineShopBaskets("SA", saved, saved), [{ ...saved[0], kind: "samples" }]);
  assert.equal(saved[0].quantity, 2);
});

// Found by testing on 25 Dec 2026: the cart showed 16 packs of Matcha Classic as
// AED 746.72 on the line and AED 746.76 under Products, because the line was
// sixteen times a rounded pack price while the charge rounds the tax on the line.
test("a line on screen is the line that is charged, so the lines add up to Products", () => {
  const unit = getShopUnitAmount("matcha", undefined, "Classic");
  assert.equal(unit, 4445);
  assert.equal(lineInclVat(4445, 1), withVat(4445));
  assert.equal(lineInclVat(4445, 16), 74_676);
  assert.notEqual(withVat(4445) * 16, 74_676);
  assert.equal(lineInclVat(4445, 1080), 5_040_630);

  const baskets = [
    [{ slug: "matcha", flavor: "Classic", quantity: 16 }],
    [{ slug: "matcha", flavor: "Classic", quantity: 20 }, { slug: "milkshake", flavor: "Banana", quantity: 7 }, { slug: "chocolate", flavor: "Hot Chocolate", quantity: 3 }],
    priceList.records.slice(0, 40).map((item, index) => ({ slug: item.slug, flavor: item.flavor, quantity: index + 1 })),
  ];
  for (const items of baskets) {
    const quoted = getShopQuote({ kind: "products", country: "AE", shippingMethod: "standard", items });
    assert.equal(quoted.ready, true);
    const lines = items.reduce((sum, item) => sum + lineInclVat(getShopUnitAmount(item.slug, undefined, item.flavor)!, item.quantity), 0);
    assert.equal(lines, quoted.subtotalIncl);
    assert.equal(lines + quoted.shippingIncl!, quoted.total);
  }
});

test("every priced flavour can go into the cart", () => {
  const atHome = getShopProduct("at-home")!;
  assert.ok(atHome.flavors.includes("Matcha Pink Sticks"));
  assert.ok(atHome.flavors.includes("Chai Karak Sticks"));
  assert.ok(!atHome.flavors.includes("Chocolate Mocha Sticks"), "no price, no cart");
});
