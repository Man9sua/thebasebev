// Product lines in menu order, grouped by drink family. Used by the home
// "Shop by drink" row and the "Related lines" block on line pages.
export const LINE_GROUPS: readonly (readonly string[])[] = [
  ["matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "tea", "colour-collection"],
  ["frappe", "milkshake", "iced-tea", "cordial", "electrolyte"],
  ["sugar-syrup", "sauce", "topping", "garnish", "puree", "jam"],
  ["sugar-free", "add-ons", "vending", "at-home"],
];

export const LINE_ORDER: readonly string[] = LINE_GROUPS.flat();

// Lines without a drink photo yet (no photo, or only a pack shot): thumbnails show the first letter.
export const NO_PHOTO_LINES: ReadonlySet<string> = new Set(["sauce", "puree", "add-ons", "tea", "colour-collection", "electrolyte", "garnish", "at-home"]);

// One-line labels for line thumbnails.
export const SHORT_LINE_NAMES: Readonly<Record<string, string>> = {
  "colour-collection": "Colour", "add-ons": "Add-ons", jam: "Jam", "sugar-syrup": "Syrup", "sugar-free": "Sugar free",
  puree: "Purées", sauce: "Sauces", topping: "Toppings",
};
