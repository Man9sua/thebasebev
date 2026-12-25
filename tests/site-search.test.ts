import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_PRODUCTS } from "../src/data/shop";
import { HIDDEN_LINES } from "../src/lib/line-order";
import { matchByWords, searchWords } from "../src/lib/search-text";
import { MAX_RESULTS, resultLabel, searchAll, searchSite } from "../src/lib/site-search";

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

test("a one-letter typo in any catalogue word still finds that word", () => {
  const names = listed.flatMap((product) => product.flavors.map((flavour) => `${product.name} ${flavour}`));
  const vocabulary = [...new Set(names.flatMap(searchWords))].filter((word) => word.length >= 5 && !/\d/.test(word));
  const missed: string[] = [];
  for (const word of vocabulary) {
    for (let index = 0; index < word.length; index += 1) {
      const typos = [word.slice(0, index) + word.slice(index + 1), word.slice(0, index) + word[index] + word.slice(index)];
      if (index) typos.push(word.slice(0, index - 1) + word[index] + word[index - 1] + word.slice(index + 1));
      for (const typo of typos) if (!searchAll(typo).length) missed.push(`${word}: ${typo}`);
    }
  }
  assert.deepEqual(missed, []);
});

test("typos lead to the right product", () => {
  for (const [query, expected] of [["choclate", "Chocolate"], ["safron", "Saffron"], ["matca", "Matcha"], ["hazlenut", "Hazelnut"], ["milkshake safron", "Milkshake Saffron"]]) {
    assert.ok(searchSite(query)[0]?.name.includes(expected), `${query}: ${searchSite(query)[0]?.name}`);
  }
});

test("accents are optional", () => {
  const plainHits = searchSite("creme brulee").map((hit) => hit.name);
  assert.ok(plainHits.length > 0);
  assert.deepEqual(plainHits, searchSite("Crème Brûlée").map((hit) => hit.name));
});

test("unrelated words do not turn into products", () => {
  for (const query of ["pizza", "zzzzqq", "halal"]) assert.deepEqual(searchAll(query), [], query);
});

test("nothing is cut off silently", () => {
  assert.equal(searchSite("chocolate").length, MAX_RESULTS);
  assert.ok(searchAll("chocolate").length > MAX_RESULTS);
});

test("the shop finds words in any order and keeps exact matches free of guesses", () => {
  const skus = listed.flatMap((product) => product.flavors.map((flavour) => `${product.name} ${flavour}`));
  assert.deepEqual(matchByWords(skus, "mango iced tea", searchWords), ["Iced Tea Mango"]);
  assert.ok(matchByWords(skus, "saffron", searchWords).every((name) => name.includes("Saffron")));
  assert.equal(matchByWords(skus, " ", searchWords).length, skus.length);
});

// Found by testing on 25 Dec 2026: the search and the shop grid called the best
// seller "Chocolate Hot Chocolate" while the checkout called it "Hot Chocolate".
test("a flavour that already names its line is not named twice", () => {
  const hits = searchAll("hot chocolate");
  assert.ok(hits.some((hit) => hit.name === "Hot Chocolate"));
  assert.deepEqual(hits.filter((hit) => /^Chocolate (Hot|White|Ruby) Chocolate/.test(hit.name)), []);
  assert.equal(searchSite("matcha classic").find((hit) => hit.kind === "Flavour")?.name, "Matcha Classic");
});
