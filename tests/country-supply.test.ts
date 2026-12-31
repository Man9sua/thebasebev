import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { COUNTRY_SUPPLY, supplyRoute } from "../src/data/country-supply";

test("every country supply page is a native route and in the route manifest", () => {
  const native = new Set([...fs.readFileSync("src/lib/site-pages.ts", "utf8").matchAll(/\broute:\s*"([^"]+)"/g)].map((match) => match[1]!));
  const manifest = new Set(JSON.parse(fs.readFileSync("src/data/public-route-paths.json", "utf8")) as string[]);
  for (const country of COUNTRY_SUPPLY) {
    const route = supplyRoute(country.slug);
    assert.ok(native.has(route), `${route} missing from NATIVE_ROUTES`);
    assert.ok(manifest.has(route), `${route} missing from public-route-paths.json`);
  }
  const listed = [...native].filter((route) => route.startsWith("/supply/"));
  assert.equal(listed.length, COUNTRY_SUPPLY.length);
});
