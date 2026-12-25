import assert from "node:assert/strict";
import test from "node:test";
import { hasShopFilters, NO_SHOP_FILTERS, readShopFilters, SHOP_SEARCH_MAX, shopFilterSearch } from "../src/lib/shop-filters";

const choices = { lines: ["matcha", "chocolate"], types: ["hot", "cold"], packs: ["500 g pouch", "100 g tin"], needs: ["no-added-sugar", "no-milk"] };

// Found by testing on 25 Dec 2026: filter to Matcha, search "classic", open the
// product, press Back, and the shop showed all 20 lines again.
test("filters make the trip through the address and back", () => {
  const filters = { search: "classic", line: "matcha", type: "hot", pack: "500 g pouch", need: "no-milk", allFlavours: false };
  const address = shopFilterSearch(filters);
  assert.equal(address, "?search=classic&line=matcha&type=hot&pack=500+g+pouch&need=no-milk");
  assert.deepEqual(readShopFilters(address, choices), filters);
  assert.deepEqual(readShopFilters(shopFilterSearch({ ...NO_SHOP_FILTERS, allFlavours: true }), choices), { ...NO_SHOP_FILTERS, allFlavours: true });
});

test("no filters means a clean address", () => {
  assert.equal(shopFilterSearch(NO_SHOP_FILTERS), "");
  assert.equal(hasShopFilters(NO_SHOP_FILTERS), false);
  assert.equal(hasShopFilters({ ...NO_SHOP_FILTERS, search: "  " }), false);
  assert.equal(hasShopFilters({ ...NO_SHOP_FILTERS, need: "no-milk" }), true);
});

test("a campaign tag and an open cart stay in the address", () => {
  assert.equal(shopFilterSearch({ ...NO_SHOP_FILTERS, line: "matcha" }, "?utm_source=whatsapp&cart=open&line=chocolate&search=old"), "?utm_source=whatsapp&cart=open&line=matcha");
  assert.equal(shopFilterSearch(NO_SHOP_FILTERS, "?utm_source=whatsapp&line=chocolate"), "?utm_source=whatsapp");
});

test("values the shop does not have are ignored, and a search is cut to a sane length", () => {
  const read = readShopFilters(`?line=nope&type=%3Cscript%3E&pack=1+tonne&need=gluten&view=other&search=${"x".repeat(300)}`, choices);
  assert.deepEqual({ ...read, search: "" }, NO_SHOP_FILTERS);
  assert.equal(read.search.length, SHOP_SEARCH_MAX);
  assert.deepEqual(readShopFilters("", choices), NO_SHOP_FILTERS);
});
