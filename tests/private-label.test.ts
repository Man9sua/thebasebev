import assert from "node:assert/strict";
import test from "node:test";
import { batchFor, duration, packLabel } from "../src/components/private-label/batch";

const days = (value: number) => value.toFixed(1);

test("orders are counted from the dose and the sales", () => {
  const result = batchFor(5, 30, 20);
  assert.equal(result.perDay, 150);
  assert.deepEqual([result.pack.cups, days(result.pack.days)], [7500, "50.0"]);
  assert.deepEqual([result.flavour.cups, days(result.flavour.days)], [25000, "166.7"]);
  assert.equal(result.advice, "flavour");
});

// The three checks from the brief of 24 Dec 2026: one outlet, 150 cups a day, a 20 g dose.
test("the pack size changes how long 300 pouches last", () => {
  assert.equal(days(batchFor(1, 150, 20, 500).pack.days), "50.0");
  assert.equal(days(batchFor(1, 150, 20, 50).pack.days), "5.0");
  const flavour = batchFor(1, 150, 20, 50).flavour;
  assert.equal(days(flavour.days), "166.7");
  assert.equal(flavour.months.toFixed(1), "5.5");
  assert.deepEqual([batchFor(1, 150, 20, 500).pack.kg, batchFor(1, 150, 20, 50).pack.kg, batchFor(1, 150, 20, 1000).pack.kg], [150, 15, 300]);
});

test("what the visitor reads is the same number the formula gives", () => {
  assert.equal(duration(batchFor(1, 150, 20, 500).pack), "50 days");
  assert.equal(duration(batchFor(1, 150, 20, 50).pack), "5 days");
  assert.equal(duration(batchFor(1, 150, 20).flavour), "5.5 months");
  assert.equal(duration(batchFor(1, 30, 20).flavour), "27 months");
  assert.deepEqual([50, 500, 1000].map(packLabel), ["50 g", "500 g", "1 kg"]);
});

test("nobody is sent to an order they sell slower than nine months", () => {
  assert.equal(batchFor(2, 30, 20).advice, "pack");
  assert.equal(batchFor(1, 20, 20).advice, "ready");
});

test("an empty field never divides by zero", () => {
  assert.ok(Number.isFinite(batchFor(0, 0, 20).flavour.days));
  assert.equal(duration({ days: 1, months: 0 }), "1 day");
  assert.equal(duration({ days: 0.2, months: 0 }), "1 day");
});
