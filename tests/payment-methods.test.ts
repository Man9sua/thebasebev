import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const source = fs.readFileSync("src/components/site/PaymentMethods.tsx", "utf8");

test("the footer names five payment methods in the agreed order, each with a local SVG", () => {
  const files = [...source.matchAll(/file: "([a-z-]+)"/g)].map((match) => match[1]);
  assert.deepEqual(files, ["visa", "mastercard", "american-express", "apple-pay", "google-pay"]);
  for (const file of files) assert.match(fs.readFileSync(`public/images/payments/${file}.svg`, "utf8"), /^<svg/);
});

test("both footers carry the payment row", () => {
  for (const file of ["src/components/site/SiteFooter.tsx", "src/components/lang/LanguageShell.tsx"]) assert.match(fs.readFileSync(file, "utf8"), /<PaymentMethods/);
});
