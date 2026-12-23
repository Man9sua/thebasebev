import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_PRODUCTS } from "../src/data/shop";
import { amountsFor, cartonFor, isPallet, wholeBoxes } from "../src/lib/carton";

test("every 500 g pouch line ships 20 in a box and 1,080 on a pallet", () => {
  for (const product of SHOP_PRODUCTS.filter((item) => item.format === "500 g pouch")) {
    assert.deepEqual(cartonFor(product.slug), { unit: "pouch", box: 20, half: 10, pallet: 1080 }, product.slug);
  }
  assert.deepEqual(amountsFor("iced-tea").map((item) => item.value), [1, 10, 20, 1080]);
});

test("small packs have their own box and no pallet until the number is known", () => {
  assert.equal(cartonFor("tea")?.box, 10);
  assert.equal(cartonFor("sugar-free")?.box, 10);
  assert.equal(cartonFor("garnish")?.box, 10);
  assert.equal(cartonFor("at-home")?.box, 50);
  assert.equal(isPallet("tea", 5000), false);
  assert.equal(cartonFor("puree"), null);
});

test("a pallet is asked for, a box is bought", () => {
  assert.equal(isPallet("matcha", 1080), true);
  assert.equal(isPallet("matcha", 1079), false);
  assert.equal(wholeBoxes("matcha", 20), "1 box");
  assert.equal(wholeBoxes("matcha", 40), "2 boxes");
  assert.equal(wholeBoxes("matcha", 30), null);
});
