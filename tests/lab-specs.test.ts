import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { SKU_PAGES } from "../src/lib/sku-pages";
import { SPEC_COUNT } from "../src/lib/spec-sheets";
import traits from "../src/data/sku-traits.json";

const withLab = SKU_PAGES.filter((page) => page.content.ingredients);

test("a product with milk, wheat or soy in its ingredients declares it", () => {
  assert.ok(withLab.length >= 87);
  for (const { content } of withLab) {
    const text = content.ingredients!.toLowerCase();
    for (const [pattern, name] of [[/milk|casein|whey/, "milk"], [/wheat/, "wheat"], [/soy/, "soy"]] as const) {
      if (pattern.test(text)) assert.match(content.allergens ?? "", new RegExp(`^Contains.*${name}`), `${content.id}: ${name}`);
    }
    assert.ok(content.allergens, content.id);
  }
});

test("products with azo colours carry the warning for children", () => {
  for (const { content } of withLab) assert.equal(/E1(02|10|22|29)\b/.test(content.ingredients!), /activity and attention in children/.test(content.ingredients!), content.id);
});

test("every specification offered on the site is a real PDF", () => {
  assert.equal(SPEC_COUNT, withLab.length);
  for (const file of [...withLab.map((page) => page.content.specSheet!), "/files/the-base-catalogue.pdf"]) assert.equal(fs.readFileSync(`public${file}`).subarray(0, 5).toString(), "%PDF-", file);
  assert.match(fs.readFileSync("src/lib/site-pages.ts", "utf8"), new RegExp(`catalogue and ${SPEC_COUNT} product specifications`));
});

test("the shop never offers a milk product under the no milk filter", () => {
  for (const { content } of SKU_PAGES) {
    const found = (traits as Record<string, string[]>)[`${content.line}|${content.flavour}`] ?? [];
    if (found.includes("no-milk")) assert.match(content.allergens ?? "", /^May contain/, content.id);
    if (found.includes("no-added-sugar") && content.ingredients) assert.doesNotMatch(content.ingredients, /\b(sugar|fructose|glucose|dextrose)\b/i, content.id);
  }
});
