import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

const config = JSON.parse(await readFile(new URL("../wrangler.production-leads.jsonc", import.meta.url)));
const key = randomBytes(32).toString("hex");
const hook = "https://odoo.example.test/web/hook/local";
const body = JSON.stringify({
  request_id: randomUUID(),
  formname: "Contact Us",
  utm_source: "chatgpt.com",
  current_page: "https://example.test/ae/contacts",
});
let outcome = "ok";
const deliveries = [];
const worker = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: await readFile(new URL("../" + config.main, import.meta.url), "utf8"),
  compatibilityDate: config.compatibility_date,
  bindings: { LEAD_API_KEY: key, ODOO_WEBHOOK: hook },
  outboundService: async request => {
    deliveries.push({ url: request.url, auth: request.headers.has("Authorization"), body: await request.text() });
    if (outcome === "redirect") return Response.redirect("https://other.example.test/", 307);
    return Response.json({ status: outcome }, { status: outcome === "offline" ? 503 : 200 });
  },
}));

async function check(status, authorization, payload = body) {
  const headers = { "Content-Type": "application/json" };
  if (authorization) headers.Authorization = authorization;
  const response = await worker.dispatchFetch("https://relay.example.test/", {
    method: "POST", headers, body: payload,
  });
  assert.equal(response.status, status);
  assert.equal(response.headers.get("X-Robots-Tag"), "noindex, nofollow");
  const result = await response.json();
  assert.equal(result.ok, status === 200);
  assert(!JSON.stringify(result).includes(key));
}

try {
  const bearer = "Bearer " + key;
  await check(401);
  await check(401, "Bearer " + randomBytes(32).toString("hex"));
  await check(401, "Basic " + key);
  await check(401, undefined, "invalid");
  await check(400, bearer, "[]");
  await check(400, bearer, "{}");
  await check(413, bearer, "é".repeat(33000));
  assert.equal(deliveries.length, 0);
  await check(200, bearer);
  assert.deepEqual(deliveries, [{ url: hook, auth: false, body }]);
  outcome = "error";
  await check(502, bearer);
  outcome = "offline";
  await check(502, bearer);
  outcome = "redirect";
  await check(502, bearer);
  assert.equal(deliveries.length, 4);
  console.log("Production lead relay passed local authentication, forwarding and failure checks.");
} finally {
  await worker.dispose();
}
