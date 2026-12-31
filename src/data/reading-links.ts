import { LINE_KEYWORDS } from "./line-keywords";
import { PRODUCTS } from "./products";
// A reader who came for a definition gets one way to the product that makes the drink.
const LINES: readonly (readonly [RegExp, string, string])[] = [
  [/^(matcha|matcha-latte|ceremonial-vs-culinary-matcha|hojicha|ube-latte)$/, "/matcha", "Matcha powder"],
  [/^(karak-chai|chai-latte|masala-chai|dirty-chai|ctc-tea)$/, "/chai-latte", "Karak tea powder"],
  [/^raf-coffee$/, "/raf-coffee", "Raf coffee base"],
  [/^(spanish-latte|pistachio-latte)$/, "/cream-latte", "Cream latte bases"],
  [/^(frappe|karak-frappe)$/, "/frappe", "Frappe powder"],
  [/^(lead-time|ambient-storage|ambient-shelf-life|cold-chain|moq|landed-cost|exw|fob|cif|incoterms|hs-code)$/, "/distributors", "Drink ingredients for distributors"],
  [/^(water-activity|hygroscopicity|solubility|dispersibility|instantization|agglomeration|anti-caking-agent|mouthfeel|sensory-panel)$/, "/request-samples", "Free samples of drink powders"],
  [/^cheese-foam$/, "/cold-foam", "Cold Foam powder"],
  [/^(premix|cup-cost|beverage-cost|net-margin-per-cup|menu-engineering)$/, "/resources/tools", "Drink cost calculator"],
  [/^(private-label|white-label|oem|odm|contract-manufacturing)$/, "/private-labeling", "Private label in the UAE"],
];

/** Articles about a drink link to the powder that makes it. The first match wins. */
const TITLES: readonly (readonly [RegExp, string, string])[] = [
  [/private label/i, "/private-labeling", "Private label beverage manufacturer"],
  [/chocolate|cocoa/i, "/chocolate", "Hot chocolate powder"],
  [/matcha|hojicha|ube/i, "/matcha", "Matcha powder"],
  [/karak|chai/i, "/chai-latte", "Karak tea powder"],
  [/raf coffee/i, "/raf-coffee", "Raf coffee base"],
  [/milkshake/i, "/milkshake", "Milkshake powder"],
  [/frappe/i, "/frappe", "Frappe powder"],
  [/iced tea/i, "/iced-tea", "Iced tea powder"],
  [/vending|unmanned/i, "/vending", "Vending machine powders"],
  [/fruit tea/i, "/jam", "Fruit tea base"],
  [/mocktail|mojito|lemonade/i, "/cordial", "Lemonade and mocktail powder"],
  [/sugar.free/i, "/sugar-free", "Sugar free flavour sachets"],
  [/syrup/i, "/sugar-syrup", "Sugar syrup powder"],
  [/cream latte|spanish latte|pistachio latte/i, "/cream-latte", "Cream latte powder"],
  [/cold foam|cheese foam/i, "/cold-foam", "Cold Foam powder"],
];

export function articleProduct(title: string) {
  const match = TITLES.find(([rule]) => rule.test(title));
  return match ? { href: match[1], label: match[2] } : null;
}

/**
 * One main page per topic (Search Console, December 2026). "raf coffee", "karak chai", "matcha latte" and
 * "pistachio latte" showed two or three of our pages at once, and none of the articles named the main one.
 * The term answers what the drink is, an article answers its own question and links to the term.
 */
const TERMS: readonly (readonly [RegExp, string, string])[] = [
  [/raf coffee/i, "/glossary/raf-coffee", "What raf coffee is"],
  [/karak/i, "/glossary/karak-chai", "What karak chai is"],
  [/pistachio/i, "/glossary/pistachio-latte", "What a pistachio latte is"],
  [/matcha latte/i, "/glossary/matcha-latte", "What a matcha latte is"],
];

export function articleTerm(title: string) {
  const match = TERMS.find(([rule]) => rule.test(title));
  return match ? { href: match[1], label: match[2] } : null;
}

export function glossaryProduct(path: string) {
  const slug = path.split("/").filter(Boolean).at(-1) ?? "";
  const match = LINES.find(([rule]) => rule.test(slug));
  return match ? { href: match[1], label: match[2] } : null;
}

/**
 * Three product lines for an article that names no product of ours (supply, rules, costs).
 * Every article leads to the catalogue, and the choice follows the address of the article,
 * so the links spread over all lines instead of landing on the same three.
 */
export function catalogueLinks(path: string, count = 3) {
  const lines = PRODUCTS.filter((product) => LINE_KEYWORDS[product.slug]);
  let seed = 0;
  for (const letter of path) seed = (seed * 31 + letter.charCodeAt(0)) % 9973;
  return Array.from({ length: count }, (_, index) => lines[(seed + index * 7) % lines.length])
    .filter((line, index, all) => all.indexOf(line) === index)
    .map((line) => ({ href: line.route, label: `${LINE_KEYWORDS[line.slug][0].toUpperCase()}${LINE_KEYWORDS[line.slug].slice(1)}` }));
}
