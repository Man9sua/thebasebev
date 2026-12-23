// A reader who came for a definition gets one way to the product that makes the drink.
const LINES: readonly (readonly [RegExp, string, string])[] = [
  [/^(matcha|matcha-latte|ceremonial-vs-culinary-matcha|hojicha|ube-latte)$/, "/matcha", "Matcha powder and latte bases"],
  [/^(karak-chai|chai-latte|masala-chai|dirty-chai|ctc-tea)$/, "/chai-latte", "Karak tea and masala chai powder"],
  [/^raf-coffee$/, "/raf-coffee", "Raf coffee base"],
  [/^(spanish-latte|pistachio-latte)$/, "/cream-latte", "Cream latte bases"],
  [/^(frappe|karak-frappe)$/, "/frappe", "Frappe powder"],
  [/^cheese-foam$/, "/topping", "Cold Foam powder"],
  [/^(premix|cup-cost|beverage-cost|net-margin-per-cup|menu-engineering)$/, "/resources/tools", "Drink cost calculator"],
  [/^(private-label|white-label|oem|odm|contract-manufacturing)$/, "/private-labeling", "Private label in the UAE"],
];

/** Articles about a drink link to the powder that makes it. The first match wins. */
const TITLES: readonly (readonly [RegExp, string, string])[] = [
  [/chocolate|cocoa/i, "/chocolate", "Chocolate powder for drinks"],
  [/matcha|hojicha|ube/i, "/matcha", "Matcha powder and latte bases"],
  [/karak|chai/i, "/chai-latte", "Karak tea and masala chai powder"],
  [/raf coffee/i, "/raf-coffee", "Raf coffee base"],
  [/milkshake/i, "/milkshake", "Milkshake powder"],
  [/frappe/i, "/frappe", "Frappe powder"],
  [/iced tea/i, "/iced-tea", "Iced tea powder"],
  [/cold foam|cheese foam/i, "/topping", "Cold Foam powder"],
];

export function articleProduct(title: string) {
  const match = TITLES.find(([rule]) => rule.test(title));
  return match ? { href: match[1], label: match[2] } : null;
}

export function glossaryProduct(path: string) {
  const slug = path.split("/").filter(Boolean).at(-1) ?? "";
  const match = LINES.find(([rule]) => rule.test(slug));
  return match ? { href: match[1], label: match[2] } : null;
}
