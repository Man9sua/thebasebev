import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_PRODUCTS } from "../src/data/shop";
import { orderQuery, readOrderLink } from "../src/lib/order-link";
import { getShopUnitAmount } from "../src/lib/shop-payment";

const read = (value: string) => readOrderLink(`?order=${value}`);

test("every product with a price survives the trip through a link", () => {
  const items = SHOP_PRODUCTS.flatMap((product) => product.flavors.filter((flavor) => getShopUnitAmount(product.slug, undefined, flavor) !== null)
    .map((flavor, index) => ({ slug: product.slug, flavor, quantity: index + 1 })));
  assert.ok(items.length > 50);
  assert.deepEqual(readOrderLink(`?${orderQuery(items)}`), { items, skipped: 0 });
});

test("a link carries no price", () => {
  assert.equal(orderQuery([{ slug: "matcha", flavor: "Classic", quantity: 3 }]), "order=MT-002-f500x3");
});

test("unknown codes, zero and oversized quantities are counted and left out", () => {
  assert.deepEqual(read("MT-002-f500x2.NOPEx1.MT-002-f500x0.MT-002-f500x5000.<script>"), {
    items: [{ slug: "matcha", flavor: "Classic", quantity: 2 }], skipped: 4 });
});

test("a repeated code is one line, and case does not matter", () => {
  assert.deepEqual(read("mt-002-F500x2.MT-002-f500x1")?.items, [{ slug: "matcha", flavor: "Classic", quantity: 3 }]);
});

test("no order in the address means no prepared order", () => {
  assert.equal(readOrderLink("?utm_source=x"), null);
  assert.equal(readOrderLink("?order="), null);
});

// The point of Share: what the other person opens is the same basket for the
// same money. The link carries no prices, so this is the check that the codes
// in it resolve back to the same lines and the same total against the price
// list, not merely to something parseable.
test("a shared basket comes back with the same lines and the same total", () => {
  const items = [
    { slug: "matcha", flavor: "Classic", quantity: 3 },
    { slug: "chocolate", flavor: "Hot Chocolate", quantity: 2 },
    { slug: "matcha", flavor: "Pure", quantity: 1 },
  ].filter((item) => getShopUnitAmount(item.slug, undefined, item.flavor) !== null);
  assert.ok(items.length >= 2, "fixture needs priced flavours");

  const query = orderQuery(items);
  assert.ok(query, "a priced basket must produce a link");
  const read = readOrderLink(`?${query}`);
  assert.ok(read);
  assert.equal(read.skipped, 0);

  const total = (lines: readonly { slug: string; flavor: string; quantity: number }[]) =>
    lines.reduce((sum, line) => sum + getShopUnitAmount(line.slug, undefined, line.flavor)! * line.quantity, 0);

  assert.deepEqual(
    [...read.items].sort((a, b) => `${a.slug}${a.flavor}`.localeCompare(`${b.slug}${b.flavor}`)),
    [...items].sort((a, b) => `${a.slug}${a.flavor}`.localeCompare(`${b.slug}${b.flavor}`)),
  );
  assert.equal(total(read.items), total(items));
});

test("a link longer than the cart allows is cut rather than trusted", () => {
  const priced = SHOP_PRODUCTS.flatMap((product) =>
    product.flavors
      .filter((flavor) => getShopUnitAmount(product.slug, undefined, flavor) !== null)
      .map((flavor) => ({ slug: product.slug, flavor, quantity: 1 })),
  );
  const read = readOrderLink(`?${orderQuery(priced)}`);
  assert.ok(read);
  assert.ok(read.items.length <= 100, `${read.items.length} lines came back`);
});
