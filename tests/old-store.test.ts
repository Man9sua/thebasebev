import { test } from "node:test";
import assert from "node:assert/strict";
import { oldStoreRedirect } from "../src/lib/old-store";

test("old Shopify store addresses land on the shop here", () => {
  assert.equal(oldStoreRedirect(new URL("https://thebasestore.online/")), "https://thebasebev.com/ae/shop");
  assert.equal(oldStoreRedirect(new URL("https://www.thebasestore.online/products/matcha-classic")), "https://thebasebev.com/ae/shop");
  assert.equal(oldStoreRedirect(new URL("https://thebasestore.online/policies/refund-policy")), "https://thebasebev.com/ae/delivery-returns");
  assert.equal(oldStoreRedirect(new URL("https://thebasestore.online/pages/contact")), "https://thebasebev.com/ae/contacts");
});

test("the site's own addresses are left alone", () => {
  assert.equal(oldStoreRedirect(new URL("https://thebasebev.com/ae/shop")), null);
});
