import assert from "node:assert/strict";
import test from "node:test";
import { HERO_COPY } from "../src/content/home-hero";
import { SITE_FACTS } from "../src/content/site-facts";
import { LINE_PAGES } from "../src/data/line-pages";
import { skuPageFor } from "../src/lib/sku-pages";

const numbers = (text: string | null | undefined) => (text ?? "").match(/\d+/g) ?? [];

test("no two slides of the home page say the same thing", () => {
  const texts = Object.values(HERO_COPY).flatMap((slide) => [slide.heading, slide.text, "fact" in slide ? slide.fact : ""]).filter(Boolean);
  assert.equal(new Set(texts).size, texts.length);
});

test("the hot slide repeats the dose and the time of Matcha Classic", () => {
  const { dose, prepTime } = skuPageFor("matcha", "Classic")!.content.numbers;
  const [grams, milk] = numbers(dose);
  const [seconds] = numbers(prepTime);
  assert.equal(HERO_COPY.hot.fact, `A matcha latte in ${seconds} seconds: ${grams} g of base and ${milk} ml of milk.`);
});

test("the cold slide repeats the dose of Iced Tea Lemon", () => {
  const [grams, ice] = numbers(skuPageFor("iced-tea", "Lemon")!.content.numbers.dose);
  assert.equal(HERO_COPY.cold.text, `Iced tea without brewing: ${grams} g of base and ${ice} g of ice.`);
});

test("the Cold Foam slide repeats the batch of the line page", () => {
  const [milk, base, blend] = LINE_PAGES.topping.steps!;
  const [servings] = numbers(/Makes (\d+) servings/.exec(blend.text)?.[1]);
  assert.equal(HERO_COPY.syrups.text, `Cold Foam: ${numbers(base.value)[0]} g of base and ${numbers(milk.value)[0]} ml of milk make ${servings} servings.`);
});

test("the private label slide gives the same lead time as the rest of the site", () => {
  const [days] = numbers(SITE_FACTS.launchTime);
  assert.ok(HERO_COPY.own.text.startsWith(`Production from ${days} days after you approve the sample.`));
});
