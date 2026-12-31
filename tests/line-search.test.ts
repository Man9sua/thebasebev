import assert from "node:assert/strict";
import test from "node:test";
import glossary from "../src/data/glossary-content.json";
import { SAUDI_LINES, SAUDI_PAGES } from "../src/data/saudi-search";
import { GLOSSARY_EXTRAS } from "../src/data/glossary-extras";
import { LINE_PAGES } from "../src/data/line-pages";
import { LINE_ARTICLES, LINE_SEARCH } from "../src/data/line-search";
import { LINE_SEARCH_AR } from "../src/data/line-search-ar";
import publicRoutes from "../src/data/public-route-paths.json";
import { articleTerm } from "../src/data/reading-links";
import { lineRoute } from "../src/lib/line-routes";
import { withVat } from "../src/lib/shop-payment";
import { findSkuPage, SKU_PAGES, skuPageFor, skuPagesForLine, skuSearchTitle } from "../src/lib/sku-pages";
import { getSitePage } from "../src/lib/site-pages";

test("every link in the search texts opens a page or a blog post", async () => {
  const blog = JSON.stringify((await import("../src/data/blog-content.json")).default);
  for (const [line, search] of Object.entries(LINE_SEARCH)) for (const block of search.blocks) for (const [href] of block.links) {
    if (href.startsWith("/blog/")) assert.ok(blog.includes(href.slice(6)), `${line} ${href}`);
    else if (href.startsWith("/glossary/")) assert.ok(JSON.stringify(glossary).includes(href.slice(10)), `${line} ${href}`);
    else assert.ok(getSitePage(href) ?? findSkuPage(href), `${line} ${href}`);
  }
});

test("a dose table has one cell for each column", () => {
  for (const search of Object.values(LINE_SEARCH)) for (const [label, ...cells] of search.guide?.rows ?? []) assert.equal(cells.length, search.guide?.columns.length, label);
});

test("Arabic search texts are Arabic, fit the search result, keep the English doses and link to pages that exist", async () => {
  const { languageAlternates } = await import("../src/i18n/languages");
  for (const [line, search] of Object.entries(LINE_SEARCH_AR)) {
    assert.ok(`${search.title} | The Base`.length <= 60 && search.description.length <= 155, line);
    const { blocks, ...words } = search;
    const text = JSON.stringify([words, blocks.map((block) => [block.title, block.text, block.links.map(([, label]) => label)])]).replace(/"[a-z]+":/g, "");
    assert.ok(!/[A-Za-z]{2,}/.test(text), `${line}: ${text.match(/[A-Za-z]{2,}/)}`);
    for (const [label, ...cells] of search.guide?.rows ?? []) assert.equal(cells.length, search.guide?.columns.length, label);
    for (const [href] of blocks.flatMap((block) => block.links)) {
      const route = href.replace(/^\/ae\/ar/, "");
      assert.ok(getSitePage(route) ?? findSkuPage(route), href);
      if (route !== href) assert.ok(languageAlternates(route, "").ar, `${href} has no Arabic page`);
    }
  }
});

test("recipes under a line lead to live articles the line does not link yet", () => {
  for (const [line, links] of Object.entries(LINE_ARTICLES)) {
    const linked = JSON.stringify(LINE_SEARCH[line].blocks);
    for (const [href] of links) {
      assert.ok(getSitePage(href) ?? (publicRoutes as string[]).includes(href), href);
      assert.ok(!linked.includes(`"${href}"`), `${line} links ${href} twice`);
    }
  }
});

test("an article about a drink with a main page leads to that page", () => {
  const terms = JSON.stringify(glossary);
  for (const title of ["Karak Tea Recipe", "Iced Matcha Latte Recipe", "What Is Raf Coffee: A Café Guide", "Pistachio Cream Latte Recipe"]) {
    const term = articleTerm(title);
    assert.ok(term && terms.includes(term.href.slice(10)), title);
  }
  assert.equal(articleTerm("Hot Chocolate Recipe"), null);
});

test("the price in the chocolate description is the price on the page", () => {
  const cup = withVat(skuPageFor("chocolate", "Hot Chocolate")?.unitAmount ?? 0) / 100 / 14;
  assert.ok(getSitePage("/chocolate")?.description.includes(`from AED ${cup.toFixed(2)} a cup`), cup.toFixed(2));
});

test("Saudi titles fit the search result and never name UAE prices", () => {
  for (const [line, saudi] of Object.entries({ ...SAUDI_LINES, ...SAUDI_PAGES })) {
    assert.ok(saudi.title.length <= 60 && saudi.description.length <= 155, line);
    assert.ok(!/AED|UAE/.test(Object.values(saudi).join(" ")), line);
  }
});

test("every price in a search description matches the price list", () => {
  const cups: Record<string, number> = { chocolate: 14, "raf-coffee": 25, "cream-latte": 25, frappe: 14, cordial: 33, jam: 33, "iced-tea": 25, "chai-latte": 20, vending: 25, "sugar-syrup": 100, topping: 60, milkshake: 1, tea: 1, "sugar-free": 1 };
  for (const [line, count] of Object.entries(cups)) {
    const cheapest = Math.min(...skuPagesForLine(line).filter((page) => page.sellable && page.unitAmount).map((page) => withVat(page.unitAmount!)));
    const text = getSitePage(lineRoute(line))!.description;
    assert.ok(text.includes(`AED ${(cheapest / count / 100).toFixed(2)}`), `${line}: ${(cheapest / count / 100).toFixed(2)} is not in "${text}"`);
  }
});

test("the raf recipe under the glossary term is the recipe of the product page", () => {
  const steps = LINE_PAGES["raf-coffee"].steps.map((step) => step.value);
  const hot = (GLOSSARY_EXTRAS["raf-coffee"].recipe?.rows ?? []).map((row) => row[1]);
  for (const value of ["20 g base", "200 ml milk", "20 ml espresso"]) {
    assert.ok(steps.includes(value), value);
    assert.ok(hot.some((cell) => value.startsWith(cell)), value);
  }
  for (const extra of Object.values(GLOSSARY_EXTRAS)) assert.ok(extra.title.length <= 60 && extra.description.length <= 155, extra.title);
});

test("a product has another search title in Saudi Arabia than in the UAE, and Google shows it whole", () => {
  for (const page of SKU_PAGES) {
    const saudi = skuSearchTitle(page.content, "KSA");
    assert.ok(saudi.length <= 60, `${saudi} is ${saudi.length} characters`);
    assert.ok(!saudi.includes("UAE"), saudi);
    assert.ok(saudi.includes("KSA") && saudi !== page.title, saudi);
  }
});

test("a page for one kind of buyer shows lines that exist, with numbers from the products, and links that open", async () => {
  const { SEGMENTS } = await import("../src/components/business/segments");
  const { getSitePage } = await import("../src/lib/site-pages");
  const { getProduct } = await import("../src/data/products");
  for (const segment of SEGMENTS) {
    const page = getSitePage(segment.route);
    assert.ok(page, segment.route);
    assert.ok(page.title.length <= 60, `${page.title} is ${page.title.length} characters`);
    assert.ok(page.description.length <= 155, `${segment.route} description is ${page.description.length} characters`);
    for (const { line, sku } of segment.lines) {
      assert.ok(getProduct(line), `${segment.route}: no line ${line}`);
      const example = skuPagesForLine(line).find((item) => item.sellable && item.unitAmount !== null && (!sku || item.path.endsWith(`/${sku}`)));
      assert.ok(example?.content.numbers.dose, `${segment.route}: ${line} has no product with a dose and a price`);
    }
    const routes = new Set<string>((await import("../src/data/public-route-paths.json")).default);
    for (const card of segment.cards) assert.ok(getSitePage(card.link.href) || routes.has(card.link.href), `${segment.route}: ${card.link.href} does not open`);
  }
});

test("every line page has its pictures: the hero in two sizes and the blank pack", async () => {
  const fs = await import("node:fs");
  const { LINE_PAGES } = await import("../src/data/line-pages");
  for (const line of Object.keys(LINE_PAGES)) {
    for (const file of ["hero-1280.webp", "hero-720.webp", "pouch-blank.webp"]) assert.ok(fs.existsSync(`public/images/line-pages/${line}/${file}`), `${line}/${file}`);
  }
});

test("the menu builder: equipment from the recipe, a balanced shuffle, and a link that brings the menu back", async () => {
  const { MENU_DRINKS } = await import("../src/data/menu-drinks");
  const { buildMenu, canMake, readMenu, writeMenu, EMPTY_MENU, TOOLS } = await import("../src/lib/my-menu");
  const byName = (name: string) => MENU_DRINKS.find((drink) => drink.name === name)!;
  assert.deepEqual(byName("Hot Matcha Latte").tools, ["steam"]);
  assert.deepEqual(byName("Classic Frappe").tools, ["espresso", "blender"]);
  assert.deepEqual(byName("Banana Milkshake").tools, ["blender", "pantry"]);
  // A syrup, a purée or fruit is something the bar has to buy; milk, ice, a second base and a pinch of salt are not.
  const { extrasOf } = await import("../src/lib/my-menu");
  assert.deepEqual(extrasOf(byName("Banana Milkshake")), ["Banana purée"]);
  assert.deepEqual(extrasOf(byName("Iced Dirty Chai")), []);
  assert.deepEqual(extrasOf(byName("Spiced Saffron Hot Chocolate")), []);
  assert.deepEqual(extrasOf(byName("Gianduja Cocoa")), ["Hazelnut syrup", "Vanilla syrup"]);
  assert.deepEqual(extrasOf(byName("Blue Hour Lemonade")), ["Lemonade"]);
  // Signature drinks from the lab's recipe book are in the builder, each under a name of its own.
  assert.ok(MENU_DRINKS.length >= 56);
  assert.equal(new Set(MENU_DRINKS.map((drink) => drink.name + drink.line)).size, MENU_DRINKS.length);
  assert.deepEqual(byName("Pear Pistachio Milkshake").tools, ["blender", "pantry"]);
  assert.deepEqual(byName("Iced Dirty Chai").tools, ["espresso", "shaker"]);
  assert.deepEqual(byName("Hot Tea").tools, []);
  // A link cannot hold two drinks under one code.
  assert.equal(new Set(MENU_DRINKS.map((drink) => drink.code)).size, MENU_DRINKS.length);

  const all = TOOLS.map((tool) => tool.id);
  // A bar that lacks something is told what, in the recipe's own words.
  const { missingFor } = await import("../src/lib/my-menu");
  assert.deepEqual(missingFor(byName("Cookies and Cream"), ["blender"]), ["chocolate sandwich cookies"]);
  assert.deepEqual(missingFor(byName("Banana Milkshake"), []), ["blender", "banana purée"]);
  assert.deepEqual(missingFor(byName("Classic Frappe"), ["espresso"]), ["blender"]);
  assert.deepEqual(missingFor(byName("Hot Matcha Latte"), all), []);
  // A drink of two bases names the other lines, so samples of both are asked for, and one pack price does not give its cost.
  assert.deepEqual(byName("Orange Blossom Hot Chocolate").also, ["Raf Coffee"]);
  assert.deepEqual(byName("Banana Bread Hojicha").also, ["Raf Coffee", "Cold Foam"]);
  assert.deepEqual(byName("Spiced Saffron Hot Chocolate").also, ["Chai Latte"]);
  assert.equal(byName("Orange Blossom Hot Chocolate").gramPrice, null);
  assert.equal(byName("Gianduja Cocoa").also, undefined);
  assert.ok(byName("Gianduja Cocoa").gramPrice);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 50; round += 1) {
    const menu = buildMenu(MENU_DRINKS, all, "any", 6, random).map((id) => MENU_DRINKS.find((drink) => drink.id === id)!);
    assert.equal(menu.length, 6);
    assert.equal(new Set(menu.map((drink) => drink.line)).size, 6, "six drinks from six lines");
    const hot = menu.filter((drink) => drink.kind === "hot").length;
    assert.ok(hot >= 1 && hot <= 3, `hot and cold are mixed, got ${hot} hot`);
  }
  // With a spoon only, the shuffle offers nothing the bar cannot make.
  const spoon = buildMenu(MENU_DRINKS, [], "any", 6, random);
  assert.ok(spoon.length > 0 && spoon.every((id) => canMake(MENU_DRINKS.find((drink) => drink.id === id)!, [])));
  assert.ok(buildMenu(MENU_DRINKS, all, "hot", 6, random).every((id) => MENU_DRINKS.find((drink) => drink.id === id)!.kind === "hot"));

  // One drink at a time: every press gives another drink of the kind, and only what the bar can make.
  const { nextDrink } = await import("../src/lib/my-menu");
  const first = nextDrink(MENU_DRINKS, ["pantry"], "iced", null, random)!;
  const second = nextDrink(MENU_DRINKS, ["pantry"], "iced", first, random)!;
  assert.notEqual(first, second);
  assert.ok([first, second].every((id) => MENU_DRINKS.find((drink) => drink.id === id)!.kind === "iced" && canMake(MENU_DRINKS.find((drink) => drink.id === id)!, ["pantry"])));
  // A bar with a spoon and no syrups or fruit still has a cold drink to offer.
  assert.equal(MENU_DRINKS.find((drink) => drink.id === nextDrink(MENU_DRINKS, [], "iced", null, random))!.name, "Sparkling Cordial");
  assert.equal(nextDrink(MENU_DRINKS, [], "blended", null, random), null);

  // A larger cup: the doses grow in proportion, words stay, and a recipe with no size is left as tested.
  const { baseCost, inCup, scaleDose } = await import("../src/lib/my-menu");
  assert.equal(scaleDose("200 ml", 1.5), "300 ml");
  assert.equal(scaleDose("20 g", 1.5), "30 g");
  assert.equal(scaleDose("20–25 ml", 2), "40–50 ml");
  assert.equal(scaleDose("6 leaves", 2), "6 leaves");
  const latte = byName("Hot Matcha Latte");
  assert.deepEqual(inCup(latte, 12), { serve: "Hot, 12 oz", rows: [["Classic base", "30 g"], ["Milk", "300 ml"]], scaled: true });
  assert.equal(inCup(latte, 8).scaled, false);
  assert.equal(inCup(byName("Hot Tea"), 16).scaled, false);
  // The base in a bigger cup costs more, by the same proportion.
  assert.ok(Math.abs((baseCost(latte, 12) ?? 0) - (baseCost(latte, 0) ?? 0) * 1.5) <= 1);
  assert.ok((baseCost(latte, 0) ?? 0) > 50);

  const state = { picked: [byName("Hot Chocolate").id, byName("Iced Tea").id], cafe: "Café Noor & Co", template: "colour" as const, colour: 3, have: ["steam", "shaker"] as const, size: 12 };
  assert.deepEqual(readMenu(`#${writeMenu(state, MENU_DRINKS)}`, MENU_DRINKS), state);
  assert.equal(writeMenu(EMPTY_MENU, MENU_DRINKS), "");
  // A link someone edited by hand cannot put anything on the page that the page does not know.
  assert.deepEqual(readMenu("#d=zzzz.<script>&t=neon&c=99&e=xyz", MENU_DRINKS), { ...EMPTY_MENU, have: [] });
});

test("a translated page is served with its own language on the document", async () => {
  // @ts-expect-error -- the build helper is native ESM JavaScript.
  const { documentLanguage, withDocumentLanguage } = await import("../scripts/document-language.mjs");
  for (const [file, language] of [["ae/ar.html", "ar"], ["ae/ar/matcha.html", "ar"], ["sa/ar/contacts.html", "ar"], ["ae/ru/chocolate.html", "ru"], ["ae/ms.html", "ms"], ["ae/fr/matcha.html", "fr"]] as const) {
    assert.equal(documentLanguage(file), language, file);
    assert.match(withDocumentLanguage(file, '<!DOCTYPE html><html lang="en" class="x">'), new RegExp(`<html lang="${language}" class="x">`));
  }
  // English pages, and addresses that only look like a language (/ae/tea, /ae/rnd), stay English.
  for (const file of ["ae.html", "ae/matcha.html", "sa/chocolate.html", "ae/tea.html", "ae/rnd.html", "ae/resources/blog.html"]) {
    assert.equal(documentLanguage(file), null, file);
    assert.equal(withDocumentLanguage(file, '<html lang="en">'), '<html lang="en">');
  }
});

test("an article that names no product still leads to three product lines", async () => {
  const { catalogueLinks } = await import("../src/data/reading-links");
  const links = catalogueLinks("/resources/blog/ship-it-dry-not-wet");
  assert.equal(links.length, 3);
  assert.equal(new Set(links.map((link) => link.href)).size, 3);
  assert.deepEqual(links, catalogueLinks("/resources/blog/ship-it-dry-not-wet"));
});
