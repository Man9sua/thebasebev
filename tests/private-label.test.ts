import assert from "node:assert/strict";
import test from "node:test";
import { batchFor, duration } from "../src/components/private-label/batch";

test("orders are counted from the dose and the sales", () => {
  const result = batchFor(5, 30, 20);
  assert.equal(result.perDay, 150);
  assert.deepEqual([result.pack.cups, result.pack.days], [7500, 50]);
  assert.deepEqual([result.flavour.cups, result.flavour.days], [25000, 167]);
  assert.equal(result.advice, "flavour");
});

test("nobody is sent to an order they sell slower than nine months", () => {
  assert.equal(batchFor(2, 30, 20).advice, "pack");
  assert.equal(batchFor(1, 20, 20).advice, "ready");
});

test("an empty field never divides by zero", () => {
  assert.ok(Number.isFinite(batchFor(0, 0, 20).flavour.days));
  assert.equal(duration({ days: 1, months: 0 }), "1 day");
  assert.equal(duration({ days: 167, months: 5.57 }), "6 months");
});
