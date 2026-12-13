import assert from "node:assert/strict";
import { test } from "node:test";
import { productSchema } from "../src/lib/structured-data";
import { getLegacyStructuredData, rewriteLegacyStructuredData } from "../src/lib/legacy-structured-data";
import { ABOUT_FAQS } from "../src/components/about/about-faqs";

test("quotation products do not publish fabricated images or prices", () => {
  const schema = JSON.parse(productSchema({ name: "Electrolyte", description: "Drink mix", path: "/electrolyte", price: null }));
  assert.equal(schema.url, "https://thebasebev.com/ae/electrolyte");
  assert.equal(schema.manufacturer["@id"], "https://thebasebev.com/#organization");
  assert.equal(schema.offers, undefined);
  assert.equal(schema.image, undefined);
  const single = JSON.parse(productSchema({ name: "Milkshake", description: "Drink mix", path: "/milkshake", price: { min: 4538, max: 4538 } }));
  assert.equal(single.offers["@type"], "Offer");
  assert.equal(single.offers.price, "47.65");
  assert.equal(single.offers.priceSpecification.valueAddedTaxIncluded, true);
  const range = JSON.parse(productSchema({ name: "Matcha", description: "Drink mix", path: "/matcha", sku: "matcha", price: { min: 3081, max: 4538 } }));
  assert.equal(range.offers["@type"], "AggregateOffer");
  assert.equal(range.offers.lowPrice, "32.35");
  assert.equal(range.offers.highPrice, "47.65");
  assert.equal(range.offers.availability, "https://schema.org/InStock");
  assert.equal(range.sku, "matcha");
});

test("legacy schema resolves company identity and assets without retaining replaced FAQs", () => {
  const source = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@graph": [
      { "@type": "Organization", "@id": "https://thebasebev.com/#organization", logo: "images/logo.svg", url: "https://thebasebev.com/" },
      { "@type": "FAQPage", mainEntity: [] },
      { "@type": "OfferCatalog", numberOfItems: 16, itemListElement: [] },
    ],
  })}</script>`;
  const rewritten = rewriteLegacyStructuredData(source, true);
  const graph = JSON.parse(rewritten.match(/>([\s\S]*)<\/script>/)![1])["@graph"];
  assert.equal(graph[0]["@id"], "https://thebasebev.com/#organization");
  assert.equal(graph[0].logo, "https://thebasebev.com/images/logo.svg");
  assert.equal(graph[0].url, "https://thebasebev.com/ae");
  assert.equal(graph.some((item: Record<string, unknown>) => item["@type"] === "FAQPage"), false);
  assert.ok(graph[1].numberOfItems > 16);
  assert.equal(graph[1].itemListElement.length, graph[1].numberOfItems);
  assert.ok(graph[1].itemListElement.every((item: { url: string }) => item.url.startsWith("https://thebasebev.com/ae/")));
});

test("the company node publishes current figures and contacts, and About drops the Tilda FAQ", () => {
  const graph = getLegacyStructuredData("page62588185.html", { omitFaq: true })
    .map((block) => JSON.parse(block))
    .flatMap((block) => block["@graph"] ?? [block]);
  const organization = graph.find((item) => item["@id"] === "https://thebasebev.com/#organization");
  assert.match(organization.description, /600\+ flavours across 24 product lines/);
  assert.match(organization.description, /26 countries/);
  assert.match(organization.description, /20 years of experience/);
  assert.equal(organization.telephone, "+971529660133");
  assert.ok(!JSON.stringify(graph).includes("989-0429"));
  assert.ok(organization.sameAs.includes("https://www.pinterest.com/thebasebev/"));
  assert.equal(graph.some((item) => item["@type"] === "FAQPage"), false);
  assert.ok(ABOUT_FAQS.every(({ answer }) => !/790|24\+ markets/.test(answer)));
});
