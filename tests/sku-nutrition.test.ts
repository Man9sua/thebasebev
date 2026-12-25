import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import lineNutrition from "../content/line-nutrition.json";
import { lineNutritionFits } from "../src/lib/sku-nutrition";

// Found by testing on 25 Dec 2026: the Matcha Hojicha page (5 g of tea in a cup,
// no sugar among the ingredients) showed the Matcha line's table for 20 g of
// latte base, with 7.2 g of added sugar.
test("a flavour borrows its line's nutrition table only when it is dosed like the line", () => {
  assert.equal(lineNutritionFits("20 g base + 200 ml milk", "Per serving 20 g, 25 servings per pack"), true);
  assert.equal(lineNutritionFits("5 g hojicha base + 20 ml hot water + 180 ml milk", "Per serving 20 g"), false);
  assert.equal(lineNutritionFits("30 ml syrup", "Per serving 30 g"), false, "grams are not millilitres");
  assert.equal(lineNutritionFits("35 g", "Salted Caramel, per 35 g, 14 per pack"), true);
  assert.equal(lineNutritionFits("2 g", "Per 100 g of dry base"), true, "a table per 100 g describes any dose");
  assert.equal(lineNutritionFits(undefined, "Per serving 20 g"), true, "no dose on file: nothing to contradict");
  assert.equal(lineNutritionFits("one sachet", "Per 1 g sachet, 20 sachets per pack"), true);
});

test("only products that really differ lose the borrowed table", () => {
  const tables = lineNutrition as Record<string, { caption: string }[]>;
  const dropped: string[] = [];
  for (const file of fs.readdirSync("src/content/products").filter((name) => name.endsWith(".json"))) {
    const product = JSON.parse(fs.readFileSync(`src/content/products/${file}`, "utf8"));
    const table = tables[product.line]?.[0];
    if (product.nutrition || !table) continue;
    if (!lineNutritionFits(product.numbers?.dose, table.caption)) dropped.push(product.sku);
  }
  assert.deepEqual(dropped, ["MT-028-f500"], "a new name here is a product whose dose and line table disagree: check it with the lab before it ships");
});
