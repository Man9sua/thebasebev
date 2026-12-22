import assert from "node:assert/strict";
import test from "node:test";
import { asciiDigits, parseAmount } from "../src/lib/digits";
import { isAmount, num } from "../src/components/resources/calculator/calc-model";

test("a comma before three digits is a thousands separator, except after a bare zero", () => {
  assert.equal(parseAmount("1,200"), 1200, "A café writing 1,200 g means twelve hundred");
  assert.equal(parseAmount("1,200,000"), 1200000);
  assert.equal(parseAmount("1,200.50"), 1200.5);
  assert.equal(parseAmount("0,125"), 0.125, "Grouping a bare zero into thousands would mean nothing");
  assert.equal(parseAmount("0,5"), 0.5);
  assert.equal(parseAmount("12,50"), 12.5, "Two digits after the comma is money, not thousands");
});

test("spaces and Arabic digits are read, letters are not", () => {
  assert.equal(parseAmount("1 200"), 1200);
  assert.equal(parseAmount("1\u00a0200"), 1200, "A non-breaking space is what a paste from Excel carries");
  assert.equal(parseAmount("١٢٠٠"), 1200);
  assert.equal(asciiDigits("٠٫٥"), "0\u066b5");
  assert.equal(parseAmount("12abc"), null, "Half a number is not a number");
  assert.equal(parseAmount("-5"), null, "Nothing in the calculator can be negative");
  assert.equal(parseAmount(""), null);
});

test("the calculator falls back to zero but marks the field that made it", () => {
  assert.equal(num("1,200"), 1200);
  assert.equal(num("12abc"), 0);
  assert.equal(num(Number.NaN), 0);
  assert.equal(isAmount("1,200"), true);
  assert.equal(isAmount(""), true, "An empty field is not yet wrong");
  assert.equal(isAmount("12abc"), false);
});
