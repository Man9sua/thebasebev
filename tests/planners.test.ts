import assert from "node:assert/strict";
import test from "node:test";
import { EXAMPLE, checkMenu, oneDirhamMore } from "../src/components/business/menu-check";
import { LAUNCH_STEPS, planChain, stepDate, testPacks } from "../src/components/business/chain-plan";
import { PRESETS, PRESET_NAMES, basePackPrice, baseRowId, calculate, packsPerMonth, presetRows } from "../src/components/resources/calculator/calc-model";

const logistics = { packsInCarton: 20, cartonsOnPallet: 54 };

test("the menu check puts each example drink in its own group", () => {
  const { checked, ready } = checkMenu(EXAMPLE);
  const group = Object.fromEntries(checked.map((drink) => [drink.name, drink.group]));
  assert.equal(ready, true);
  assert.deepEqual(group, { "Spanish latte": "keep", Cappuccino: "price", Lemonade: "keep", "Iced matcha latte": "show", "Hot chocolate": "replace" });
});

test("empty rows and unsold menus do not break the menu check", () => {
  assert.equal(checkMenu([]).ready, false);
  assert.equal(checkMenu([{ id: "1", name: "", price: "", cost: "", sold: "" }]).checked.length, 0);
  assert.equal(checkMenu(EXAMPLE.map((row) => ({ ...row, sold: "0" }))).ready, false);
  assert.equal(oneDirhamMore(105), 100);
});

test("a chain of 50 outlets with 40 cups a day needs 2,400 packs", () => {
  const plan = planChain({ packPrice: 44.45 }, { outlets: 50, cups: 40, grams: 20, extraGrams: 2, currentCost: 2.5 }, logistics);
  assert.equal(plan.cupsMonth, 60000);
  assert.equal(plan.packs, 2400);
  assert.equal(plan.cartons, 120);
  assert.equal(Math.round(plan.budget), 106680);
  assert.equal(Math.round(plan.wrongDose), 10668);
  assert.equal(Math.round(plan.saving!), 43320);
  assert.equal(planChain({ packPrice: 44.45 }, { outlets: 1, cups: 1, grams: 20, extraGrams: 0, currentCost: 0 }, logistics).saving, null);
});

test("the test amount and the launch dates count back correctly", () => {
  assert.equal(testPacks(2, 40, 20), 90);
  assert.equal(stepDate("2027-03-01", 14)?.toISOString().slice(0, 10), "2027-02-15");
  assert.equal(stepDate("", 14), null);
  assert.ok(LAUNCH_STEPS.every((step, index) => index === 0 || step.days < LAUNCH_STEPS[index - 1]!.days));
});

test("every calculator drink takes its base price from the price list", () => {
  for (const name of PRESET_NAMES) {
    const [first] = presetRows(name);
    assert.ok(basePackPrice(PRESETS[name].base) > 0, name);
    assert.equal(first!.id, baseRowId(name));
    assert.equal(first!.price, String(basePackPrice(PRESETS[name].base)));
  }
  assert.equal(packsPerMonth(presetRows("Raf coffee")[0], "40"), 48);
});

test("the price for a wanted profit really leaves this profit", () => {
  const input = { rows: presetRows("Matcha latte"), waste: "5", price: "22", target: 25, perDay: "40", delivery: false, commission: "30", ourSec: "0", altCost: "", altSec: "", want: "15" };
  const { forProfit } = calculate(input);
  const { profit } = calculate({ ...input, price: String(forProfit) });
  assert.ok(profit >= 15 && profit < 15.5);
});
