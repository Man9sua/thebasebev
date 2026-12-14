import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import type Stripe from "stripe";
import { prepareOrderSnapshot } from "../src/lib/shop-order";
import { processPaidSession, type PaidOrderDependencies } from "../src/lib/stripe-paid-order";
import { processExpiredSession } from "../src/lib/stripe-expired-session";
import { handleStripeCheckout } from "../src/lib/stripe-checkout";
import { handleSessionDetails } from "../src/lib/stripe-session-details";
import { orderBuyer, orderShipping } from "../src/lib/odoo-paid-order";
import { shippingVat, stripeLineName } from "../src/lib/checkout-stripe-shape";
import { stripeIntegration } from "../src/lib/stripe-mode";
import { getShopProduct } from "../src/data/shop";
import { testOrderStore } from "./helpers/order-store";

const ORIGIN = "https://the-base-staging.mansua.workers.dev";

async function fixture(options: { discount?: number; customer?: Record<string, string> } = {}) {
  const database = new DatabaseSync(":memory:");
  const orders = testOrderStore(database);
  const snapshot = prepareOrderSnapshot({ kind: "products", country: "AE", shippingMethod: "standard",
    customer: { name: "", email: "", phone: "", ...options.customer },
    items: [{ slug: "milkshake", flavor: "Vanilla", quantity: 2, kind: "products" }],
  }, "txr_fixture", undefined, "test");
  const order = await orders.reserve("protocol-3-key", snapshot);
  const discount = options.discount ?? 0;
  const deliveryVat = shippingVat(snapshot.amounts.shipping);
  const delivery = snapshot.amounts.shipping + deliveryVat;
  const goodsTax = snapshot.amounts.vat - deliveryVat - Math.round(discount * 0.05);
  const total = discount ? snapshot.amounts.subtotal - discount + goodsTax + delivery : snapshot.amounts.total;
  const metadata = { integration: stripeIntegration("test"), tb_protocol: "3", tb_order_id: order.id, tb_snapshot_hash: order.hash,
    business_type: "Café", trn: "100123456700003", notes: "Gate 2" };
  const session = { id: "cs_test_protocol3", object: "checkout.session", livemode: false, mode: "payment", status: "complete", payment_status: "paid",
    currency: "aed", amount_subtotal: snapshot.amounts.subtotal, amount_total: total,
    total_details: { amount_tax: goodsTax, amount_shipping: delivery, amount_discount: discount },
    shipping_cost: { amount_total: delivery }, metadata, payment_intent: "pi_protocol3",
    customer_details: { name: "Card Holder", email: "cafe@example.com", phone: "+971501234567", address: null, tax_ids: [] },
    collected_information: { shipping_details: { name: "Cafe Owner", address: { line1: "Warehouse 50", line2: null, city: "Al Quoz", state: "Dubai", postal_code: null, country: "AE" } } },
  } as unknown as Stripe.Checkout.Session;
  const payment = { id: "pi_protocol3", livemode: false, status: "succeeded", currency: "aed", amount: total, amount_received: total, metadata,
    latest_charge: { livemode: false, currency: "aed", amount: total, paid: true, refunded: false, amount_refunded: 0, disputed: false },
  } as unknown as Stripe.PaymentIntent;
  const goods = snapshot.lines.flatMap((row, index) => row.kind === "delivery" ? [] : [{ row, index }]);
  const lines = { has_more: false, data: goods.map(({ row, index }) => {
    const subtotal = row.quantity * row.unitAmount;
    const tax = Math.round((subtotal - discount) * .05);
    return { quantity: row.quantity, currency: "aed", amount_subtotal: subtotal, amount_tax: tax, amount_discount: discount, amount_total: subtotal - discount + tax,
      price: { unit_amount: row.unitAmount, product: { metadata: { tb_index: String(index), sku: row.sku, kind: row.kind } } },
      taxes: [{ rate: { id: "txr_fixture", percentage: 5, inclusive: false, livemode: false } }] };
  }) } as unknown as Stripe.ApiList<Stripe.LineItem>;
  let creates = 0; let manual = 0;
  const dependencies: PaidOrderDependencies = { mode: "test", orders, retrieveSession: async () => session, listLineItems: async () => lines,
    retrievePaymentIntent: async () => payment,
    createQuotation: async () => { creates++; return { id: 7, name: "S00007", state: "draft", total: snapshot.amounts.total, duplicate: false }; },
    deliverManualOrder: async () => { manual++; } };
  return { orders, order, snapshot, session, dependencies, creates: () => creates, manual: () => manual };
}

test("Stripe line names read like the shelf: product, flavour, pack, no dashes or dots", () => {
  assert.equal(stripeLineName("Matcha", "Classic", "500 g pouch"), "Matcha Classic, 500 g");
  assert.equal(stripeLineName("Tea", "Black", "100 × 1 g sachets"), "Tea Black, 100 × 1 g sachets");
  assert.equal(stripeLineName("Chocolate", "Hot Chocolate No Sugar", "500 g pouch"), "Hot Chocolate No Sugar, 500 g");
  assert.doesNotMatch(stripeLineName("Matcha", "Mango — Coconut", null), /[—–·]/);
});

test("delivery VAT is 5% of the delivery fee, rounded half up", () => {
  assert.equal(shippingVat(3000), 150);
  assert.equal(shippingVat(0), 0);
});

test("a full-price protocol 3 payment reaches Odoo once with the Stripe contact and our order details", async () => {
  const f = await fixture();
  assert.deepEqual(await processPaidSession(f.session.id, f.dependencies), { processed: true, duplicate: false });
  assert.equal(f.creates(), 1);
  const buyer = orderBuyer(f.order, f.session);
  assert.equal(buyer.name, "Cafe Owner");
  assert.equal(buyer.email, "cafe@example.com");
  assert.equal(buyer.phone, "+971501234567");
  assert.equal(buyer.trn, "100123456700003");
  assert.equal(buyer.businessType, "Café");
  assert.equal(buyer.notes, "Gate 2");
  assert.equal(orderShipping(f.order, f.session, buyer.name)?.line1, "Warehouse 50");
});

test("protocol 3 totals that do not match the server quote never reach Odoo", async () => {
  for (const change of [
    { amount_total: 1 }, { amount_subtotal: 1 }, { total_details: { amount_tax: 0, amount_shipping: 3150, amount_discount: 0 } },
    { total_details: { amount_tax: 280, amount_shipping: 3000, amount_discount: 0 } }, { shipping_cost: { amount_total: 0 } },
  ]) {
    const f = await fixture();
    const session = { ...f.session, ...change } as Stripe.Checkout.Session;
    await assert.rejects(processPaidSession(session.id, { ...f.dependencies, retrieveSession: async () => session }), /MISMATCH/);
    assert.equal(f.creates(), 0);
  }
});

test("a promotion code payment goes to the team once instead of an Odoo quotation", async () => {
  const f = await fixture({ discount: 1000 });
  assert.deepEqual(await processPaidSession(f.session.id, f.dependencies), { processed: true, manual: true });
  assert.deepEqual(await processPaidSession(f.session.id, f.dependencies), { processed: true, duplicate: true, manual: true });
  assert.equal(f.manual(), 1);
  assert.equal(f.creates(), 0);
});

test("the hosted fallback delivers to the address typed in our form", async () => {
  const f = await fixture({ customer: { name: "Form Name", email: "form@example.com", phone: "+971501112233", street: "Street 26", unit: "Shop 4", city: "Al Quoz", emirate: "Dubai" } });
  const session = { ...f.session, collected_information: null, customer_details: { ...f.session.customer_details, email: "other@example.com" } } as unknown as Stripe.Checkout.Session;
  const buyer = orderBuyer(f.order, session);
  assert.equal(buyer.email, "form@example.com", "The email from our form wins over anything prefilled in Stripe");
  assert.deepEqual(orderShipping(f.order, session, buyer.name), { name: "Form Name", line1: "Street 26", line2: "Shop 4", city: "Al Quoz", state: "Dubai", postal_code: null, country: "AE" });
});

test("an expired session with an email becomes one abandoned-cart lead", async () => {
  const f = await fixture();
  const expired = { ...f.session, status: "expired", payment_status: "unpaid" } as unknown as Stripe.Checkout.Session;
  let leads = 0;
  const dependencies = { mode: "test" as const, orders: f.orders, retrieveSession: async () => expired, deliverLead: async () => { leads++; return true; } };
  assert.deepEqual(await processExpiredSession(expired.id, dependencies), { processed: true, lead: true });
  assert.deepEqual(await processExpiredSession(expired.id, dependencies), { processed: false, ignored: true });
  assert.equal(leads, 1);
  assert.equal((await f.orders.get(f.order.id))?.state, "expired");
});

test("a failed abandoned-cart delivery leaves the order pending so Stripe retries it", async () => {
  const f = await fixture();
  const expired = { ...f.session, status: "expired", payment_status: "unpaid" } as unknown as Stripe.Checkout.Session;
  await assert.rejects(processExpiredSession(expired.id, { mode: "test", orders: f.orders, retrieveSession: async () => expired,
    deliverLead: async () => { throw new Error("SERVER_LEAD_HTTP_502"); } }));
  assert.equal((await f.orders.get(f.order.id))?.state, "pending");
});

test("embedded checkout lets Stripe collect contact and address and returns a client secret", async () => {
  let params: Stripe.Checkout.SessionCreateParams | undefined;
  const orders = testOrderStore(new DatabaseSync(":memory:"));
  const response = await handleStripeCheckout(new Request(`${ORIGIN}/api/checkout/stripe`, {
    method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": "embedded-unit-key", Origin: ORIGIN },
    body: JSON.stringify({ kind: "products", country: "AE", currency: "aed", shippingMethod: "standard", consent: true, uiMode: "embedded",
      items: [{ productId: "milkshake", flavor: "Vanilla", quantity: 2 }] }),
  }), { secretKey: "sk_test_unit", orders, orderReceiverReady: true, taxRateId: "txr_fixture",
    createClient: () => ({
      retrieveTaxRate: async () => ({ id: "txr_fixture", active: true, livemode: false, percentage: 5, inclusive: false, country: "AE" }) as Stripe.TaxRate,
      createSession: async captured => { params = captured; return { id: "cs_test_embedded", url: null, livemode: false, client_secret: "cs_test_embedded_secret_x", ui_mode: "embedded_page" }; },
    }) });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.checkout.clientSecret, "cs_test_embedded_secret_x");
  assert.equal(body.checkout.url, undefined);
  assert.equal(params?.ui_mode, "embedded_page");
  assert.equal(params?.return_url, `${ORIGIN}/ae/order/thanks?session_id={CHECKOUT_SESSION_ID}`);
  assert.equal(params?.customer_email, undefined, "Stripe collects the email; nothing is prefilled");
  assert.deepEqual(params?.shipping_address_collection?.allowed_countries, ["AE"]);
  assert.equal(params?.success_url, undefined);
  assert.equal(params?.expires_at !== undefined && params.expires_at - Math.floor(Date.now() / 1000) <= 3600, true);
  assert.equal(params?.line_items?.[0]?.price_data?.product_data?.images?.[0], new URL(getShopProduct("milkshake")!.image!, ORIGIN).href);
});

test("embedded checkout rejects contact details from our form", async () => {
  const response = await handleStripeCheckout(new Request(`${ORIGIN}/api/checkout/stripe`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ kind: "products", country: "AE", currency: "aed", shippingMethod: "standard", consent: true, uiMode: "embedded",
      customer: { name: "A", email: "a@example.com", phone: "+971501234567" }, items: [{ productId: "milkshake", flavor: "Vanilla", quantity: 1 }] }),
  }), { secretKey: "sk_test_unit", orders: testOrderStore(new DatabaseSync(":memory:")), orderReceiverReady: true, taxRateId: "txr_fixture",
    createClient: () => { throw new Error("must not reach Stripe"); } });
  assert.equal(response.status, 422);
});

test("order details from our form update only allowed metadata on an open session of ours", async () => {
  const updates: Record<string, string>[] = [];
  const session = { id: "cs_test_details", status: "open", metadata: { integration: stripeIntegration("test"), tb_protocol: "3" } } as unknown as Stripe.Checkout.Session;
  const call = (body: unknown, current = session) => handleSessionDetails(new Request(`${ORIGIN}/api/checkout/stripe/details`, {
    method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN }, body: JSON.stringify(body),
  }), { secretKey: "sk_test_unit", retrieveSession: async () => current, updateSessionMetadata: async (_id, metadata) => { updates.push(metadata); } });
  assert.equal((await call({ sessionId: "cs_test_details", details: { business_type: "Hotel", trn: "100123456700003", notes: "Back door" } })).status, 200);
  assert.deepEqual(updates[0], { business_type: "Hotel", trn: "100123456700003", notes: "Back door" });
  assert.equal((await call({ sessionId: "cs_test_details", details: { tb_order_id: "forged" } })).status, 422);
  assert.equal((await call({ sessionId: "cs_test_details", details: { notes: "x" } }, { ...session, status: "complete" } as Stripe.Checkout.Session)).status, 409);
  assert.equal((await call({ sessionId: "cs_test_details", details: { notes: "x" } }, { ...session, metadata: {} } as unknown as Stripe.Checkout.Session)).status, 404);
  assert.equal(updates.length, 1);
});

test("unpriced basket lines ride on the session as price requests, priced lines are charged", async () => {
  const unpriced = (await import("../src/data/shop")).SHOP_PRODUCTS.flatMap(product => product.flavors.map(flavor => ({ slug: product.slug, flavor })))
    .find(item => getShopUnitAmountForTest(item.slug, item.flavor) === null)!;
  let params: Stripe.Checkout.SessionCreateParams | undefined;
  const body = (priceRequests: unknown) => JSON.stringify({ kind: "products", country: "AE", currency: "aed", shippingMethod: "standard", consent: true, uiMode: "embedded",
    items: [{ productId: "milkshake", flavor: "Vanilla", quantity: 1 }], priceRequests });
  const call = (priceRequests: unknown, key: string) => handleStripeCheckout(new Request(`${ORIGIN}/api/checkout/stripe`, {
    method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": key, Origin: ORIGIN }, body: body(priceRequests),
  }), { secretKey: "sk_test_unit", orders: testOrderStore(new DatabaseSync(":memory:")), orderReceiverReady: true, taxRateId: "txr_fixture",
    createClient: () => ({
      retrieveTaxRate: async () => ({ id: "txr_fixture", active: true, livemode: false, percentage: 5, inclusive: false, country: "AE" }) as Stripe.TaxRate,
      createSession: async captured => { params = captured; return { id: "cs_test_requests", url: null, livemode: false, client_secret: "cs_test_requests_secret", ui_mode: "embedded_page" }; },
    }) });
  assert.equal((await call([{ productId: unpriced.slug, flavor: unpriced.flavor, quantity: 2 }], "requests-unit-key-1")).status, 201);
  assert.match(String(params?.metadata?.price_requests), new RegExp(`${unpriced.flavor} x 2`));
  assert.equal(params?.line_items?.length, 1, "Only the priced line is charged");
  assert.equal((await call([{ productId: "milkshake", flavor: "Vanilla", quantity: 1 }], "requests-unit-key-2")).status, 422, "A priced product cannot pose as a price request");
});

import { getShopUnitAmount } from "../src/lib/shop-payment";
function getShopUnitAmountForTest(slug: string, flavor: string) { return getShopUnitAmount(slug, undefined, flavor); }
