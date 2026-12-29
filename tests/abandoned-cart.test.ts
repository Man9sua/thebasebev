import assert from "node:assert/strict";
import test from "node:test";
import { cartEmail, stopLink, validStop } from "../src/lib/abandoned-cart";
import type { StoredOrder } from "../src/lib/shop-order";

const order = { snapshot: { kind: "products", amounts: { subtotal: 100, shipping: 0, vat: 5, total: 22800 }, lines: [
  { slug: "milkshake", flavor: "Banana", name: "Milkshake — Banana", kind: "products", sku: "MS-007-f500", productId: 1191, quantity: 2, unitAmount: 5000 },
  { slug: "delivery", flavor: "", name: "Delivery", kind: "delivery", sku: "DEL", productId: 1, quantity: 1, unitAmount: 1500 },
] } } as unknown as StoredOrder;

test("the reminder lists the products, links back to the same basket and carries a stop link", () => {
  const mail = cartEmail(order, "Sara Ali", "https://thebasebev.com/api/email/stop?e=x&s=y");
  assert.equal(mail.items, 1);
  assert.match(mail.text, /Hi Sara,/);
  assert.match(mail.text, /Milkshake Banana × 2/);
  assert.doesNotMatch(mail.text, /Delivery ×/);
  assert.match(mail.html, /\/ae\/quick-order\?order=/);
  assert.match(mail.html, /Do not send me these emails/);
});

test("a stop link works only for its own email", async () => {
  const secret = "k".repeat(40);
  const link = new URL(await stopLink(secret, "cafe@example.com"));
  const signature = link.searchParams.get("s")!;
  assert.equal(await validStop(secret, "cafe@example.com", signature), true);
  assert.equal(await validStop(secret, "other@example.com", signature), false);
});
