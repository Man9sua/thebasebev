import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_PRODUCTS } from "../src/data/shop";
import { HIDDEN_LINES } from "../src/lib/line-order";
import { resultLabel, searchSite } from "../src/lib/site-search";

const listed = SHOP_PRODUCTS.filter((product) => !HIDDEN_LINES.has(product.slug));

test("every listed flavour is found by its name", () => {
  const flavours = new Set(listed.flatMap((product) => [...product.flavors]));
  const missed = [...flavours].filter((flavour) =>
    !searchSite(flavour).some((hit) => hit.name.toLowerCase().includes(flavour.toLowerCase())));
  assert.deepEqual(missed, []);
});

test("a line and a flavour can be typed in any order", () => {
  const product = listed.find((item) => item.slug === "iced-tea")!;
  const flavour = product.flavors[0]!;
  for (const query of [`${product.name} ${flavour}`, `${flavour} ${product.name}`]) {
    assert.equal(searchSite(query)[0]?.name, `${product.name} ${flavour}`);
  }
});

test("a line name still puts the line itself first", () => {
  assert.equal(searchSite("matcha")[0]?.href, "/matcha");
  assert.equal(searchSite("  MATCHA ")[0]?.href, "/matcha");
});

test("hidden lines stay out and nonsense finds nothing", () => {
  assert.ok(!searchSite("electrolyte").some((hit) => hit.kind !== "Page" && hit.href.includes("electrolyte")));
  assert.deepEqual(searchSite("zzzzqq"), []);
});

test("the result count reads correctly", () => {
  assert.equal(resultLabel(1), "1 result");
  assert.equal(resultLabel(2), "2 results");
});

test("a misspelt flavour still finds the product", () => {
  for (const typo of ["choclate", "chocolat", "mathca", "carmel", "pistachio"]) {
    assert.ok(searchSite(typo).length > 0, `${typo} found nothing`);
  }
  assert.equal(searchSite("choclate")[0]?.name.toLowerCase().includes("chocolate"), true);
  assert.equal(searchSite("mathca")[0]?.name.toLowerCase().includes("matcha"), true);
});

test("typo tolerance never outranks a real match, and never catches nonsense", () => {
  const exact = searchSite("chocolate");
  assert.equal(exact[0]?.name.toLowerCase().includes("chocolate"), true, "An exact query is answered exactly");
  assert.equal(searchSite("xqzyw").length, 0, "Nonsense still finds nothing");
  assert.equal(searchSite("abc").length, 0, "Three letters are too short to guess at");
});
