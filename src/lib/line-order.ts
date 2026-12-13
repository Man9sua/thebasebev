// Product lines in menu order, grouped by drink family. Used by the home
// "Shop by drink" row and the "Related lines" block on line pages.
export const LINE_GROUPS: readonly (readonly string[])[] = [
  ["matcha", "chocolate", "chai-latte", "raf-coffee", "cream-latte", "tea", "colour-collection"],
  ["frappe", "milkshake", "iced-tea", "cordial", "electrolyte"],
  ["sugar-syrup", "sauce", "topping", "garnish", "puree", "jam"],
  ["sugar-free", "add-ons", "vending", "at-home"],
];

export const LINE_ORDER: readonly string[] = LINE_GROUPS.flat();

// Lines without a drink photo yet: thumbnails show the first letter instead.
export const NO_PHOTO_LINES: ReadonlySet<string> = new Set(["sauce", "puree", "add-ons"]);
