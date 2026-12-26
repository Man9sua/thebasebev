import assert from "node:assert/strict";
import test from "node:test";
import type Stripe from "stripe";

import { handleMenuKitCheckout, handleMenuKitDownload, type MenuKitDependencies } from "../src/lib/menu-kit-checkout";
import { MENU_KITS, menuKitIntegration } from "../src/data/menu-kits";

const PDF = btoa("%PDF-1.4 kit");

function deps(session: Partial<Stripe.Checkout.Session> = {}, created: Stripe.Checkout.SessionCreateParams[] = []): MenuKitDependencies {
  return {
    mode: "test", secretKey: "sk_test_x",
    files: { "summer-2027": async () => PDF },
    createClient: () => ({
      createSession: async (params) => { created.push(params); return { id: "cs_test_1", url: "https://checkout.stripe.com/c/pay/cs_test_1" }; },
      retrieveSession: async (id) => ({ id, livemode: false, status: "complete", payment_status: "paid",
        metadata: { integration: menuKitIntegration("test"), kit: "summer-2027" }, ...session } as Stripe.Checkout.Session),
    }),
  };
}

const post = (body: unknown) => new Request("http://localhost/api/menu-kits/checkout", { method: "POST", body: JSON.stringify(body) });

test("checkout uses the server price, not the client", async () => {
  const created: Stripe.Checkout.SessionCreateParams[] = [];
  const response = await handleMenuKitCheckout(post({ kit: "summer-2027", price: 1 }), deps({}, created));
  assert.equal(response.status, 200);
  assert.equal(created[0].line_items?.[0].price_data?.unit_amount, MENU_KITS[0].price);
  assert.equal(created[0].metadata?.integration, "the_base_menu_kits_test");
});

test("a kit that is not on sale cannot be bought", async () => {
  assert.equal((await handleMenuKitCheckout(post({ kit: "bubble-tea" }), deps())).status, 400);
  assert.equal((await handleMenuKitCheckout(post({ kit: "nope" }), deps())).status, 400);
});

test("checkout is closed without a Stripe key", async () => {
  assert.equal((await handleMenuKitCheckout(post({ kit: "summer-2027" }), { ...deps(), secretKey: undefined })).status, 503);
});

test("a paid session downloads the PDF", async () => {
  const response = await handleMenuKitDownload(new Request("http://localhost/api/menu-kits/download?session_id=cs_test_1"), deps());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/pdf");
  assert.equal(await response.text(), "%PDF-1.4 kit");
});

test("unpaid, foreign or shop sessions do not download", async () => {
  const url = "http://localhost/api/menu-kits/download?session_id=cs_test_1";
  assert.equal((await handleMenuKitDownload(new Request(url), deps({ payment_status: "unpaid", status: "open" }))).status, 402);
  assert.equal((await handleMenuKitDownload(new Request(url), deps({ metadata: { integration: "the_base_shop_test", kit: "summer-2027" } }))).status, 404);
  assert.equal((await handleMenuKitDownload(new Request(url), deps({ livemode: true }))).status, 404);
  assert.equal((await handleMenuKitDownload(new Request("http://localhost/api/menu-kits/download?session_id=bad"), deps())).status, 400);
});
