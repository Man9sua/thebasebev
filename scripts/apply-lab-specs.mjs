// Copies the lab data (content/lab-specs.json) into the product files.
// Run it after the lab changes a recipe, then rebuild the PDFs: npx tsx scripts/build-downloads.ts
import fs from "node:fs";
import path from "node:path";

const COLOUR_WARNING = "This product contains colours that may have an adverse effect on activity and attention in children.";
const STORAGE = "Cool, dry place below 25 °C, away from sunlight. Close the pack tightly after use.";
const { items } = JSON.parse(fs.readFileSync("content/lab-specs.json", "utf8"));
// 500 g pouches only: the same warehouse numbers as SITE_FACTS.pallet.
const CARTON = { unitsPerCarton: 20, cartonWeight: "10.85 kg", cartonSize: "357 × 257 × 275 mm", pallet: "54 cartons, 1,080 packs" };
const number = (value) => String(Math.round(value * 10) / 10);

for (const [id, lab] of Object.entries(items)) {
  const file = path.join("src/content/products", `${id}.json`);
  const sku = JSON.parse(fs.readFileSync(file, "utf8"));
  sku.ingredients = `${lab.ingredients}.${lab.colour_warning ? ` ${COLOUR_WARNING}` : ""}`;
  sku.allergens = lab.allergens;
  sku.storage = STORAGE;
  sku.nutrition = lab.nutrition && lab.nutrition.map(([label, value, unit]) => ({
    label,
    per100g: `${number(value)} ${unit}`,
    ...(lab.serving_g ? { perServing: `${number((value * lab.serving_g) / 100)} ${unit}` } : {}),
  }));
  // Dose and cups from the lab, only where the site had none or had them wrong.
  if (lab.numbers) sku.numbers = lab.numbers;
  if (sku.packGrams === 500) sku.packaging = CARTON;
  // A file keeps the name it was first published under: the address of a product can change, a link to its PDF must not.
  sku.specSheet ??= `/files/specs/${sku.slug}.pdf`;
  fs.writeFileSync(file, `${JSON.stringify(sku, null, 2)}\n`);
}
// What the shop can filter by. Milk is judged only by lab data; a product without it is not offered as milk-free.
const traits = {};
for (const file of fs.readdirSync("src/content/products").filter((name) => name.endsWith(".json"))) {
  const sku = JSON.parse(fs.readFileSync(path.join("src/content/products", file), "utf8"));
  const found = [];
  const sweet = sku.ingredients ? /\b(sugar|fructose|glucose|dextrose)\b/i.test(sku.ingredients) : !/no (added )?sugar/i.test(sku.flavour) && sku.line !== "sugar-free";
  if (!sweet) found.push("no-added-sugar");
  if (sku.ingredients && !/^Contains milk/.test(sku.allergens ?? "")) found.push("no-milk");
  if (found.length) traits[`${sku.line}|${sku.flavour}`] = found;
}
fs.writeFileSync("src/data/sku-traits.json", `${JSON.stringify(traits, null, 1)}\n`);
console.log(`${Object.keys(items).length} product files updated`);
