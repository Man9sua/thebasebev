// Characterization tests for validateLeadPayload and parseFirstTouchAttribution.
//
// Every public form goes through these two functions before a lead reaches
// Odoo, so their behaviour is pinned as it is today: the exact issues, the
// exact normalised payload. A refactor must leave every case unchanged; a
// deliberate change to validation updates the golden file in the same commit.
//
// Regenerate after a deliberate change: UPDATE_GOLDEN=1 npm run test:leads
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

import { LEAD_HONEYPOT_FIELD, parseFirstTouchAttribution, validateLeadPayload } from "../src/lib/leads";

const GOLDEN = path.join(import.meta.dirname, "fixtures", "lead-validation.golden.json");

const valid = {
  name: "  QA Cafe Owner ",
  email: "QA@Example.COM",
  formType: "contact",
  landingPage: "https://thebasebev.com/ae?utm_source=chatgpt.com",
  submissionPage: "https://thebasebev.com/ae/contacts",
  clientTimestamp: "2026-12-23T10:00:00.000Z",
  phone: "+971500000000",
  country: "United Arab Emirates",
  company: "QA Cafe",
  product: "Chocolate",
  message: "Samples please",
  consent: true,
  referrer: "https://chatgpt.com/",
  utm_source: "chatgpt.com",
  utm_medium: "referral",
};

const LEAD_CASES: Record<string, unknown> = {
  "full valid lead": valid,
  "not an object": "hello",
  "array payload": [valid],
  "empty object": {},
  "missing name and email": { ...valid, name: " ", email: undefined },
  "invalid email": { ...valid, email: "not-an-email" },
  "relative landing page": { ...valid, landingPage: "/ae" },
  "ftp submission page": { ...valid, submissionPage: "ftp://thebasebev.com/x" },
  "unparsable timestamp": { ...valid, clientTimestamp: "yesterday" },
  "consent as string": { ...valid, consent: "yes" },
  "consent null": { ...valid, consent: null },
  "consent missing": { ...valid, consent: undefined },
  "unknown formType": { ...valid, formType: "newsletter" },
  "formType from legacy form id": { ...valid, formType: undefined, formId: "form861442702" },
  "formType from form name": { ...valid, formType: "", formName: "Free Sample" },
  "formType unresolvable": { ...valid, formType: null, formId: "form0", formName: "Something" },
  "honeypot filled": { ...valid, [LEAD_HONEYPOT_FIELD]: "http://spam.example" },
  "honeypot blank": { ...valid, [LEAD_HONEYPOT_FIELD]: "   " },
  "phone not a string": { ...valid, phone: 971500000000 },
  "message too long": { ...valid, message: "x".repeat(4_001) },
  "name too long": { ...valid, name: "n".repeat(300) },
  "utm not a string": { ...valid, utm_campaign: 5 },
  "utm too long": { ...valid, utm_term: "u".repeat(600) },
  "order with items": {
    ...valid,
    formType: "order",
    order: { cartId: "c1", currency: "AED", total: 120.5, items: [{ name: "Chocolate 500 g", sku: "CH-1", quantity: 2, unitPrice: 60.25 }] },
  },
  "order not an object": { ...valid, formType: "order", order: "lots" },
  "order item without name": { ...valid, formType: "order", order: { items: [{ quantity: 1 }] } },
};

const ATTRIBUTION_CASES: Record<string, unknown> = {
  "full attribution": { landingPage: "https://thebasebev.com/ae", referrer: "https://chatgpt.com/", utm_source: "chatgpt.com" },
  "relative landing page": { landingPage: "/ae" },
  "missing landing page": { referrer: "https://google.com/" },
  "utm not a string": { landingPage: "https://thebasebev.com/ae", utm_source: 1 },
  "not an object": null,
};

function results() {
  return {
    validateLeadPayload: Object.fromEntries(Object.entries(LEAD_CASES).map(([name, input]) => [name, validateLeadPayload(input)])),
    parseFirstTouchAttribution: Object.fromEntries(Object.entries(ATTRIBUTION_CASES).map(([name, input]) => [name, parseFirstTouchAttribution(input) ?? null])),
  };
}

test("lead validation behaves exactly as recorded", () => {
  const actual = JSON.parse(JSON.stringify(results()));
  if (process.env.UPDATE_GOLDEN === "1") {
    fs.mkdirSync(path.dirname(GOLDEN), { recursive: true });
    fs.writeFileSync(GOLDEN, `${JSON.stringify(actual, null, 2)}\n`);
  }
  assert.deepEqual(actual, JSON.parse(fs.readFileSync(GOLDEN, "utf8")));
});

test("a valid lead is accepted with first-touch attribution intact", () => {
  const result = validateLeadPayload(valid);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.data.email, "qa@example.com");
  assert.equal(result.data.utm_source, "chatgpt.com");
  assert.equal(result.data.landingPage, valid.landingPage);
  assert.equal(result.data.referrer, valid.referrer);
});
