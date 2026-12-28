import test from "node:test";
import assert from "node:assert/strict";
import { buildTrackedOrder, handleOrderLookup, handleOrderTrack, type TrackDependencies } from "../src/lib/order-tracking";
import type { OrderStore, StoredOrder } from "../src/lib/shop-order";

const ORIGIN = "http://localhost:4600";
const SESSION = "cs_test_a1B2c3D4e5F6g7H8i9J0";
const order = (over: Partial<StoredOrder> = {}): StoredOrder => ({
  id: "o1", checkoutKey: "k", hash: "h", sessionId: SESSION, state: "fulfilled", paymentIntent: "pi_1", odooOrderId: 42, odooOrderName: "S00123",
  createdAt: Date.UTC(2026, 11, 20), lastError: null,
  snapshot: { version: 2, mode: "test", kind: "products", country: "AE", shippingMethod: "standard", taxRateId: "txr_1", consent: true,
    customer: { name: "Cafe", email: "Owner@Cafe.ae", phone: "", city: "Dubai" } as StoredOrder["snapshot"]["customer"],
    amounts: { subtotal: 20000, shipping: 0, vat: 1000, total: 21000 },
    lines: [{ slug: "raf", flavor: "Vanilla", name: "Raf — Vanilla", kind: "products", sku: "R1", productId: 1, quantity: 2, unitAmount: 10000 },
      { slug: "delivery", flavor: "x", name: "UAE delivery", kind: "delivery", sku: "D", productId: 2, quantity: 1, unitAmount: 0 }] },
  ...over,
});
const store = (row: StoredOrder | null): OrderStore => ({
  reserve: async () => { throw new Error("no"); }, get: async () => row, bySession: async id => row?.sessionId === id ? row : null,
  byOrderName: async name => row?.odooOrderName === name ? row : null,
  attachSession: async () => {}, paid: async () => {}, fulfilled: async () => {}, failed: async () => {},
});
const deps = (row: StoredOrder | null, extra: Partial<TrackDependencies> = {}): TrackDependencies => ({
  mode: "test", orders: store(row), odoo: { url: "https://odoo.thebasebev.com", apiKey: "k" },
  readOdooStatus: async () => ({ state: "sale", confirmedAt: "2026-12-20T10:00:00.000Z", picking: { state: "assigned", scheduled: "2026-12-21T08:00:00.000Z", done: null } }),
  ...extra,
});

test("timeline follows Odoo: confirmed and packed, not yet delivered", () => {
  const tracked = buildTrackedOrder(order(), { state: "sale", confirmedAt: null, picking: { state: "assigned", scheduled: null, done: null } });
  assert.deepEqual(tracked.steps.map(step => step.done), [true, true, true, false]);
  assert.equal(tracked.items.length, 1, "delivery line is not shown as a product");
  assert.equal(tracked.city, "Dubai");
});

test("without Odoo the page shows what the site knows", () => {
  const tracked = buildTrackedOrder(order(), null);
  assert.equal(tracked.source, "site");
  assert.deepEqual(tracked.steps.map(step => step.done), [true, true, false, false]);
});

test("tracking link opens a paid order and never a pending one", async () => {
  const ok = await handleOrderTrack(new Request(`${ORIGIN}/api/orders/track?session_id=${SESSION}`), deps(order()));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).order.name, "S00123");
  const pending = await handleOrderTrack(new Request(`${ORIGIN}/api/orders/track?session_id=${SESSION}`), deps(order({ state: "pending" })));
  assert.equal(pending.status, 404);
  const bad = await handleOrderTrack(new Request(`${ORIGIN}/api/orders/track?session_id=nope`), deps(order()));
  assert.equal(bad.status, 400);
});

test("lookup needs the order number and the same email", async () => {
  const post = (body: unknown) => new Request(`${ORIGIN}/api/orders/track`, { method: "POST", headers: { origin: ORIGIN }, body: JSON.stringify(body) });
  assert.equal((await handleOrderLookup(post({ order: "s00123", email: " owner@cafe.ae " }), deps(order()))).status, 200);
  assert.equal((await handleOrderLookup(post({ order: "S00123", email: "other@cafe.ae" }), deps(order()))).status, 404);
  assert.equal((await handleOrderLookup(post({ order: "S99999", email: "owner@cafe.ae" }), deps(order()))).status, 404);
  assert.equal((await handleOrderLookup(post({ order: "x", email: "owner@cafe.ae" }), deps(order()))).status, 400);
});

test("lookup from another site is refused", async () => {
  const request = new Request(`${ORIGIN}/api/orders/track`, { method: "POST", headers: { origin: "https://evil.example" }, body: "{}" });
  assert.equal((await handleOrderLookup(request, deps(order()))).status, 403);
});
