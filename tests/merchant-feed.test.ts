import assert from "node:assert/strict";
import test from "node:test";
import { buildGoogleFeed, priceInclVat } from "../src/lib/merchant-feed";
import { SKU_PAGES, type SkuPage } from "../src/lib/sku-pages";
import { getShopPackLabel } from "../src/lib/shop-payment";

const base = SKU_PAGES.find((page) => page.content.id === "MT-002-f500") as SkuPage;

function complete(overrides: Partial<SkuPage> = {}): SkuPage {
  return {
    ...base,
    unitAmount: 4445,
    sellable: true,
    feedReady: true,
    missing: [],
    gallery: base.gallery.map((frame, index) => ({ ...frame, src: `/images/products/${base.content.id}/0${index + 1}.webp` })),
    ...overrides,
  };
}

test("VAT is added with half-up rounding, same as checkout", () => {
  assert.equal(priceInclVat(4445), 4667);
  assert.equal(priceInclVat(3081), 3235);
});

test("only feed-ready, priced SKUs go into the feed", () => {
  const feed = buildGoogleFeed([complete(), complete({ feedReady: false }), complete({ unitAmount: null })]);
  assert.equal((feed.match(/<item>/g) ?? []).length, 1);
  assert.match(feed, /<g:price>46\.67 AED<\/g:price>/);
  assert.match(feed, /<g:brand>The Base<\/g:brand>/);
  assert.match(feed, /<g:link>https:\/\/thebasebev\.com\/ae\/matcha\/matcha-classic-500g<\/g:link>/);
  assert.match(feed, /<g:identifier_exists>no<\/g:identifier_exists>/);
  assert.equal((feed.match(/<g:additional_image_link>/g) ?? []).length, base.gallery.length - 1);
});

test("every buyable SKU with a front pack shot is in the feed", () => {
  const feed = buildGoogleFeed(SKU_PAGES);
  const expected = SKU_PAGES.filter((page) => page.sellable && page.gallery[0].src).length;
  assert.equal((feed.match(/<item>/g) ?? []).length, expected);
  assert.ok(expected >= 60, `only ${expected} products would reach Google Shopping`);
  for (const id of ["MT-011-f500", "MT-002-f500"]) assert.match(feed, new RegExp(`<g:id>${id}</g:id>`));
  assert.match(feed, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
});

test("pure matcha 100 g tin is sold with its Odoo code and reaches the feed", () => {
  const tin = SKU_PAGES.find((page) => page.path.endsWith("/matcha-powder-100g")) as SkuPage;
  assert.equal(tin.unitAmount, 3990);
  assert.equal(priceInclVat(3990), 4190);
  assert.ok(tin.feedReady);
  assert.equal(getShopPackLabel("colour-collection", "Matcha"), "100 g tin");
});
