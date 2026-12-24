import assert from "node:assert/strict";
import test from "node:test";
import { dropUaePrices, withoutUaePrices } from "../src/lib/uae-prices";
import { SEGMENTS } from "../src/components/business/segments";

test("a market with its own distributor reads no UAE price and no UAE delivery fee", () => {
  assert.equal(dropUaePrices("From one pack. Delivery in the UAE is AED 30, free from AED 500."), "From one pack.");
  assert.equal(dropUaePrices("Matcha base for one cup: AED 1.78 ex VAT (AED 1.87 incl. VAT)"), "");
  assert.equal(dropUaePrices("From 500 kg per new product. Production from 15 days."), "From 500 kg per new product. Production from 15 days.");
  assert.deepEqual(withoutUaePrices({ title: "Cost", proof: "AED 2.14 a cup", list: ["AED 1", "One dose"] }), { title: "Cost", proof: undefined, list: ["One dose"] });
  for (const segment of SEGMENTS) assert.doesNotMatch(JSON.stringify(withoutUaePrices(segment)), /AED\s?\d/, segment.route);
});
