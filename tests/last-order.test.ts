import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { lastRepeatableOrder, readOrdersRaw, rememberOrder, repeatQuantities } from "../src/lib/last-order";

const store = new Map<string, string>();
Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: {
  getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => { store.set(key, value); } } } });
beforeEach(() => store.clear());

const matcha = { slug: "matcha", flavor: "Classic", quantity: 2 };
const chocolate = { slug: "chocolate", flavor: "Hot Chocolate", quantity: 1 };
const last = () => lastRepeatableOrder(readOrdersRaw());

test("the newest order is the one offered, and an old receipt cannot replace it", () => {
  rememberOrder("a", [matcha], new Date("2026-12-01"));
  rememberOrder("b", [chocolate], new Date("2026-12-20"));
  rememberOrder("a", [matcha], new Date("2026-12-23"));
  assert.equal(last()?.order.id, "b");
  assert.deepEqual(last()?.items, [chocolate]);
});

test("a flavour that left the price list is named instead of being ordered", () => {
  rememberOrder("a", [matcha, { slug: "matcha", flavor: "Gone", quantity: 3 }]);
  assert.deepEqual(last()?.items, [matcha]);
  assert.equal(last()?.missing[0].flavor, "Gone");
});

test("only products and quantities are stored", () => {
  rememberOrder("a", [{ ...matcha, name: "Private", unitAmount: 1 } as typeof matcha]);
  assert.deepEqual(Object.keys(JSON.parse(readOrdersRaw()!)[0].items[0]), ["slug", "flavor", "quantity"]);
});

test("damaged storage and empty orders offer nothing", () => {
  rememberOrder("a", []);
  assert.equal(last(), null);
  store.set("thebase:orders:v1", "{broken");
  assert.equal(last(), null);
});

test("a repeat tops the cart up and never doubles it", () => {
  assert.deepEqual(repeatQuantities([matcha, chocolate], [{ ...matcha, quantity: 1 }]), [
    { slug: "matcha", flavor: "Classic", before: 1, after: 2 }, { slug: "chocolate", flavor: "Hot Chocolate", before: 0, after: 1 }]);
  assert.deepEqual(repeatQuantities([matcha], [{ ...matcha, quantity: 5 }]), []);
});
