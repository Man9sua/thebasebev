// Product lines in menu order, grouped by drink family. Used by the home
// "Shop by drink" row and the "Related lines" block on line pages.
export const LINE_GROUPS: readonly (readonly string[])[] = [
  ["matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "tea", "colour-collection"],
  ["frappe", "milkshake", "iced-tea", "cordial", "electrolyte"],
  ["sugar-syrup", "sauce", "topping", "garnish", "puree", "jam"],
  ["sugar-free", "add-ons", "vending", "at-home"],
];

// Closed for now: left out of menus, shop, search and home. Their pages still open by address.
export const HIDDEN_LINES: ReadonlySet<string> = new Set(["electrolyte", "add-ons"]);

export const LINE_ORDER: readonly string[] = LINE_GROUPS.flat().filter((slug) => !HIDDEN_LINES.has(slug));

// Lines without a pack picture for thumbnails yet (Pure Powders waits for powder photos).
export const NO_PHOTO_LINES: ReadonlySet<string> = new Set(["colour-collection", "add-ons"]);

// One-line labels for line thumbnails.
export const SHORT_LINE_NAMES: Readonly<Record<string, string>> = {
  "colour-collection": "Pure Powders", "add-ons": "Add-ons", jam: "Jam", "sugar-syrup": "Syrup", "sugar-free": "Sugar free",
  puree: "Purées", sauce: "Sauces", topping: "Cold Foam",
};
