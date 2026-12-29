import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { HELP_QUESTIONS, HELP_FAQ } from "../src/components/help/help-faq";
import { HOME_BUSINESS, HOME_FAQ, HOME_NUMBERS } from "../src/components/lang/home-text";
import { LINE_HERO } from "../src/data/line-hero";
import { LINE_NUTRITION } from "../src/data/line-nutrition";
import { LINE_PAGES } from "../src/data/line-pages";
import { PRODUCT_ABOUT } from "../src/data/product-about";
import { getProduct } from "../src/data/products";
import translatedPages from "../src/data/translated-pages.json";
import { CART_PANEL_TEXT, FIELD_ERROR_TEXT, PACK_AMOUNT_TEXT } from "../src/i18n/client-text";
import { LANGUAGES, languagePath, languagesIn, readLanguagePath, switchLanguage, switchMarket, missingPageHome } from "../src/i18n/languages";
import { preferredLanguage } from "../src/i18n/preference";
import { batchText, briefText } from "../src/components/private-label/client-text";
import { PRIVATE_LABEL_TEXT } from "../src/components/private-label/page-text";
import { missingTexts, translator } from "../src/i18n/translate";

const books = Object.fromEntries(LANGUAGES.map(({ code }) => [code, JSON.parse(fs.readFileSync(`src/i18n/${code}.json`, "utf8"))]));
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(path.join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [path.join(dir, entry.name)] : []));

test("the language list and the page list agree", () => {
  assert.deepEqual(LANGUAGES.map(({ code }) => code), translatedPages.codes);
});

test("every language has the same texts, and keeps the same {slots}", () => {
  const slots = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();
  for (const { code } of LANGUAGES) {
    for (const part of ["text", "flavours", "units"]) assert.deepEqual(Object.keys(books[code][part]).sort(), Object.keys(books.ar[part]).sort(), `${code} ${part}`);
    for (const [english, translation] of Object.entries<string>(books[code].text)) {
      assert.ok(translation.trim(), `${code}: empty translation of "${english}"`);
      assert.equal(slots(translation), slots(english), `${code}: ${english}`);
    }
  }
});

test("every text a translated page shows has a translation", () => {
  const literal = /\bt\((?:"((?:[^"\\]|\\.)+)"|`([^`$]+)`)/g;
  const literals = [...files("src/components"), ...files("src/app")].filter((file) => fs.readFileSync(file, "utf8").includes("i18n/translate"))
    .flatMap((file) => [...fs.readFileSync(file, "utf8").matchAll(literal)].map((match) => JSON.parse(`"${match[1] ?? match[2]}"`) as string));
  assert.ok(literals.length > 100);
  for (const { code } of LANGUAGES) {
    const t = translator(code);
    literals.forEach((text) => t(text));
    [CART_PANEL_TEXT, FIELD_ERROR_TEXT, PACK_AMOUNT_TEXT].forEach((text) => Object.values(text).forEach((value) => t(value)));
    batchText(t); briefText(t); t.deep(PRIVATE_LABEL_TEXT);
    HOME_NUMBERS.forEach((item) => t(item.text));
    HOME_BUSINESS.forEach((item) => { t(item.title); t(item.text); t(item.link); });
    HOME_FAQ.forEach((item) => { t(item.q); t(item.a); });
    HELP_FAQ.forEach((group) => t(group.title));
    HELP_QUESTIONS.forEach((item) => { t(item.question); t(item.answer); if (item.link) t(item.link.label); });
    for (const line of translatedPages.lines) {
      t.deep(LINE_PAGES[line]);
      t(LINE_HERO[line].h1);
      t(getProduct(line)!.name);
      if (PRODUCT_ABOUT[line]) { t(PRODUCT_ABOUT[line].title); t(PRODUCT_ABOUT[line].text); }
      LINE_NUTRITION[line]?.[0]?.rows.forEach((row) => { t(row.label); t(String(row.value)); });
    }
    assert.deepEqual(missingTexts(code), [], code);
  }
});

test("a number and a unit are written the way each language writes them", () => {
  assert.equal(translator("ru")("30 sec"), "30 сек");
  assert.equal(translator("ko")("30 sec"), "30초");
  assert.equal(translator("ja")("18 months"), "18か月");
  assert.equal(translator("ja")("200 ml"), "200 ml");
  assert.equal(translator("ko")("<0.5 g"), "<0.5 g");
});

test("switching the language keeps the page and the country", () => {
  assert.equal(switchLanguage("/kz/matcha", "ru"), "/kz/ru/matcha");
  assert.equal(switchLanguage("/ae/ru/matcha", "ar"), "/ae/ar/matcha");
  assert.equal(switchLanguage("/ae/ar", "en"), "/ae");
  assert.equal(switchLanguage("/ae/resources/blog", "ms"), "/ae/ms");
  assert.equal(switchLanguage("/sa/shop", "ar"), "/sa/ar/products");
  assert.equal(switchLanguage("/sa/ar/products", "en"), "/sa/shop");
  assert.deepEqual(languagesIn("sa").map(({ code }) => code), ["ar"]);
  assert.equal(languagePath("/", "ms"), "/ae/ms");
  assert.deepEqual(readLanguagePath("/ae/matcha"), { country: "ae", language: "en", route: "/matcha" });
});

test("switching the country never leads to a page that does not exist", () => {
  assert.equal(switchMarket("/ae/ru/matcha?x=1#flavours", "KZ"), "/kz/ru/matcha?x=1#flavours");
  assert.equal(switchMarket("/ae/ar/shop", "SA"), "/sa/ar/products");
  assert.equal(switchMarket("/ae/ru/shop", "SA"), "/sa/shop");
  assert.equal(switchMarket("/sa/ar/products", "QA"), "/qa/ar/shop");
  assert.equal(switchMarket("/ae/shop?a=1", "QA"), "/qa/shop?a=1");
});

test("the browser language is offered only when English is not first", () => {
  assert.equal(preferredLanguage(["ar-AE", "en"]), "ar");
  assert.equal(preferredLanguage(["en-US", "ar"]), null);
  assert.equal(preferredLanguage(["kk-KZ", "en"]), "kk");
  assert.equal(preferredLanguage(["tk-TM", "en"]), "tk");
  assert.equal(preferredLanguage(["az-AZ", "en"]), "az");
  assert.equal(preferredLanguage(["es-ES", "en"]), "es");
  assert.equal(preferredLanguage(["pt-BR", "en"]), "pt");
  assert.equal(preferredLanguage(["de-DE", "en"]), "de");
  assert.equal(preferredLanguage(["it-IT", "ms-MY"]), "ms");
  assert.equal(preferredLanguage(["fr-FR", "en"]), "fr");
  assert.equal(preferredLanguage(["tr-TR", "en"]), "tr");
  assert.equal(preferredLanguage(["id-ID", "en"]), "id");
  assert.equal(preferredLanguage(["fil-PH", "en"]), "tl");
  assert.equal(preferredLanguage(["it-IT"]), null);
});

// Found by testing on 25 Dec 2026: on the 404 page every language link in the
// footer read /_not-found, /_not-found/ar and so on, and all of them were dead.
test("the language links of a missing page lead to a home page that exists", () => {
  assert.equal(missingPageHome("/_not-found"), "/ae");
  assert.equal(missingPageHome("/ae/this-page-does-not-exist"), "/ae");
  assert.equal(missingPageHome("/kz/nope/deeper"), "/kz");
  assert.equal(missingPageHome("/ae/ru/nope"), "/ae/ru");
  assert.equal(missingPageHome("/zz/ru/nope"), "/ae/ru");
  assert.equal(missingPageHome("/sa/nope"), "/sa");
  assert.equal(missingPageHome("/sa/ar/nope"), "/sa/ar");
  assert.equal(missingPageHome("/sa/ru/nope"), "/sa", "Saudi Arabia has no Russian pages");
  assert.equal(missingPageHome("/"), "/ae");

  for (const address of ["/_not-found", "/ae/nope", "/ae/ja/nope", "/kz/nope"]) {
    const home = missingPageHome(address);
    assert.equal(switchLanguage(home, "en"), home.replace(/\/(?:ar|ru|ms|fr|vi|th|ko|ja|kk|ky|uz|tg|mn|tk|az|es|pt|de|tr|id|tl)$/, ""));
    for (const { code } of LANGUAGES) assert.match(switchLanguage(home, code), new RegExp(`^/[a-z]{2}/${code}$`), `${address} in ${code}`);
  }
});
