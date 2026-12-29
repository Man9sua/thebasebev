import assert from "node:assert/strict";
import test from "node:test";
import { cupMath } from "../src/lib/cup-calculator";

test("the cup calculator counts a month of base against the menu price without VAT", () => {
  // Matcha Classic: AED 44.45 ex VAT a pouch of 25 cups, AED 1.78 a cup.
  const result = cupMath({ label: "Classic", cups: 25, cupFils: 178 }, 40, 18);
  assert.equal(result.month, 178 * 1200);
  assert.equal(result.packs, 48);
  // AED 18 with VAT is AED 17.14 without; 1.78 of it is 10%.
  assert.equal(result.share, 10);
});

test("an empty menu price gives no share instead of dividing by zero", () => {
  assert.equal(cupMath({ label: "Classic", cups: 25, cupFils: 178 }, 10, 0).share, null);
});
