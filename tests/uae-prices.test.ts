import assert from "node:assert/strict";
import test from "node:test";
import { dropUaePrices, withoutUaePrices } from "../src/lib/uae-prices";
import { SEGMENTS } from "../src/components/business/segments";
import { HELP_FAQ, helpFaq } from "../src/components/help/help-faq";

test("a market with its own distributor reads no UAE price and no UAE delivery fee", () => {
  assert.equal(dropUaePrices("From one pack. Delivery in the UAE is AED 30, free from AED 200."), "From one pack.");
  assert.equal(dropUaePrices("Matcha base for one cup: AED 1.78 ex VAT (AED 1.87 incl. VAT)"), "");
  assert.equal(dropUaePrices("From 500 kg per new product. Production from 15 days."), "From 500 kg per new product. Production from 15 days.");
  assert.deepEqual(withoutUaePrices({ title: "Cost", proof: "AED 2.14 a cup", list: ["AED 1", "One dose"] }), { title: "Cost", proof: undefined, list: ["One dose"] });
  for (const segment of SEGMENTS) assert.doesNotMatch(JSON.stringify(withoutUaePrices(segment)), /AED\s?\d/, segment.route);
});

// Found on the live Saudi site on 25 Dec 2026: "I cannot buy a pallet" still promised next-day UAE
// delivery, and the FAQ answered "How much is delivery?" with the UAE fee.
test("a market with its own distributor reads no UAE delivery promise", () => {
  assert.equal(dropUaePrices("Next-day UAE delivery, Monday to Saturday"), "");
  assert.equal(dropUaePrices("From one pack. Next-day UAE delivery, Monday to Saturday."), "From one pack.");
  for (const segment of SEGMENTS) assert.doesNotMatch(JSON.stringify(withoutUaePrices(segment)), /UAE delivery|delivery in the UAE/i, segment.route);
});

test("the FAQ of a distributor market keeps no UAE shop terms", () => {
  const questions = helpFaq("sa").flatMap((group) => group.items);
  const text = JSON.stringify(questions);
  assert.doesNotMatch(text, /AED\s?\d|next day for orders|Checkout shows/i);
  assert.ok(questions.some((item) => item.question === "Do you deliver outside the UAE?"));
  assert.ok(questions.some((item) => item.question === "Can I return a product?") === false);
  assert.equal(helpFaq(null), HELP_FAQ, "the UAE keeps every answer");
});
