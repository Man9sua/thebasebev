import assert from "node:assert/strict";
import test from "node:test";
import { LINE_SEARCH } from "../src/data/line-search";
import { withVat } from "../src/lib/shop-payment";
import { skuPageFor } from "../src/lib/sku-pages";
import { getSitePage } from "../src/lib/site-pages";

test("every link in the search texts opens a page or a blog post", async () => {
  const blog = JSON.stringify((await import("../src/data/blog-content.json")).default);
  for (const [line, search] of Object.entries(LINE_SEARCH)) for (const block of search.blocks) for (const [href] of block.links) {
    if (href.startsWith("/blog/")) assert.ok(blog.includes(href.slice(6)), `${line} ${href}`);
    else assert.ok(getSitePage(href), `${line} ${href}`);
  }
});

test("a dose table has one cell for each column", () => {
  for (const search of Object.values(LINE_SEARCH)) for (const [label, ...cells] of search.guide?.rows ?? []) assert.equal(cells.length, search.guide?.columns.length, label);
});

test("the price in the chocolate description is the price on the page", () => {
  const cup = withVat(skuPageFor("chocolate", "Hot Chocolate")?.unitAmount ?? 0) / 100 / 14;
  assert.ok(getSitePage("/chocolate")?.description.includes(`from AED ${cup.toFixed(2)} a cup`), cup.toFixed(2));
});
