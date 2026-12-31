// One source for the barista guide: the /barista-guide page reads it, and the printed
// station sheets in Figma follow the same numbers. Doses confirmed by the owner, 31 Dec 2026.
export type GuideRow = { id: string; name: string; line?: string; dose: string; liquid: string; extra?: string; method?: string };
export type GuideGroup = { label?: string; rows: GuideRow[] };
export type GuideSection = { id: string; title: string; rule: string; extraHead?: string; liquidHead: string; doseHead: string; nameHead: string; groups: GuideGroup[]; notes: [string, string][] };

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "hot", title: "Hot drinks", rule: "Steam to 65 °C. 8 oz cup unless noted.",
    nameHead: "Drink", doseHead: "Base, g", liquidHead: "Liquid, ml", extraHead: "Cup",
    groups: [{ rows: [
      { id: "hot-raf", name: "RAF", line: "/raf-coffee", dose: "20", liquid: "Milk 200 + espresso 20", extra: "8 oz", method: "Steam" },
      { id: "hot-cream-latte", name: "Cream Latte", line: "/cream-latte", dose: "20", liquid: "Milk 200 + espresso 20", extra: "8 oz", method: "Steam" },
      { id: "hot-chocolate", name: "Chocolate", line: "/chocolate", dose: "35", liquid: "Milk 200", extra: "8 oz", method: "Steam" },
      { id: "hot-matcha-latte", name: "Matcha Latte", line: "/matcha", dose: "20", liquid: "Milk 200", extra: "8 oz", method: "Steam" },
      { id: "hot-chai-latte", name: "Chai Latte", line: "/chai-latte", dose: "25", liquid: "Milk or water 150", extra: "8 oz", method: "Steam" },
      { id: "hot-fruit-tea", name: "Jam / Fruit Tea", line: "/jam", dose: "15", liquid: "Hot water 150", extra: "8 oz", method: "Stir" },
      { id: "hot-tea", name: "Tea", line: "/tea", dose: "1 sachet", liquid: "Hot water 250–300", extra: "Teapot", method: "Stir" },
      { id: "hot-pure-powder", name: "Pure powder*", line: "/pure-powders", dose: "3", liquid: "Milk or water 210", extra: "8 oz", method: "Whisk" },
    ] }],
    notes: [["*Pure powders:", "Matcha, Ube, Butterfly Pea, Hojicha (not the Matcha Latte base). Whisk with a splash of warm water first, then steam or stir."]],
  },
  {
    id: "iced", title: "Iced and blended", rule: "Iced drinks go over ice in a 12 oz glass. Blended drinks blend for 30 seconds.",
    nameHead: "Drink", doseHead: "Base, g", liquidHead: "Liquid, ml", extraHead: "Ice, g",
    groups: [
      { label: "Iced: serve over ice in a 12 oz glass.", rows: [
        { id: "iced-raf", name: "RAF", line: "/raf-coffee", dose: "25", liquid: "Milk 200 + espresso 30", extra: "100", method: "Dry shake" },
        { id: "iced-cream-latte", name: "Cream Latte", line: "/cream-latte", dose: "25", liquid: "Milk 200 + espresso 30", extra: "100", method: "Dry shake" },
        { id: "iced-matcha-latte", name: "Matcha Latte", line: "/matcha", dose: "30", liquid: "Milk 230", extra: "100", method: "Dry shake" },
        { id: "iced-chai-latte", name: "Chai Latte", line: "/chai-latte", dose: "30", liquid: "Milk 250", extra: "150", method: "Dry shake" },
        { id: "iced-chocolate", name: "Chocolate", line: "/chocolate", dose: "45", liquid: "Milk 250", extra: "100", method: "Dry shake" },
        { id: "iced-tea", name: "Tea", line: "/iced-tea", dose: "20", liquid: "Still water 150", extra: "150", method: "Shake" },
        { id: "iced-cordial", name: "Cordial", line: "/cordial", dose: "15", liquid: "Sparkling water 150", extra: "150", method: "Build" },
        { id: "iced-tea-sachet", name: "Tea (sachet)", line: "/tea", dose: "1 sachet", liquid: "Warm water 150, dissolve first", extra: "150", method: "Stir" },
        { id: "iced-pure-powder", name: "Pure powder*", line: "/pure-powders", dose: "4", liquid: "Milk or water 300", extra: "On top", method: "Shake" },
      ] },
      { label: "Blended: blend for 30 seconds. 12 oz cup, Frappe 14 oz.", rows: [
        { id: "blended-milkshake", name: "Milkshake", line: "/milkshake", dose: "30", liquid: "Milk 200", extra: "100", method: "Blend" },
        { id: "blended-frappe", name: "Frappe", line: "/frappe", dose: "30", liquid: "Milk 200", extra: "150", method: "Blend" },
        { id: "blended-jam-slushy", name: "Jam Slushy", line: "/jam", dose: "20", liquid: "Hot water 70, dissolve first", extra: "200", method: "Blend" },
      ] },
    ],
    notes: [["Dry shake:", "shake the base and cold milk without ice for a few seconds, then pour over ice."], ["*Pure powders:", "Matcha, Ube, Butterfly Pea, Hojicha."]],
  },
  {
    id: "toppings", title: "Sweeteners, toppings and sauces", rule: "Measure, apply, finish. Stick to the dose and every drink tastes the same.",
    nameHead: "Product", doseHead: "Dose, g", liquidHead: "Where it goes",
    groups: [{ rows: [
      { id: "sugar-free-sweetener", name: "Sugar Free Sweetener", line: "/sugar-free", dose: "2", liquid: "Milk or water 150 ml", method: "Stir" },
      { id: "sugar-syrup", name: "Sugar Syrup", line: "/sugar-syrup", dose: "5", liquid: "As per recipe", method: "Stir" },
      { id: "tea-powder", name: "Tea Powder", line: "/tea", dose: "1 sachet", liquid: "Water 250–300 ml", method: "Stir" },
      { id: "topping", name: "Topping", line: "/cold-foam", dose: "50", liquid: "Milk 250 ml", method: "Whisk" },
      { id: "freeze-dried-garnish", name: "Freeze-Dried Garnish", line: "/garnish", dose: "1–2", liquid: "Over the foam", method: "Sprinkle" },
      { id: "fruit-puree", name: "Fruit Purée", line: "/puree", dose: "60–70", liquid: "In the blender or at the bottom of the glass" },
      { id: "chocolate-sauce", name: "Chocolate Sauce", line: "/sauce", dose: "15–20", liquid: "Around the glass or on top" },
      { id: "caramel-sauce", name: "Caramel Sauce", line: "/sauce", dose: "15–20", liquid: "Around the glass or on top" },
      { id: "white-chocolate-sauce", name: "White Chocolate Sauce", line: "/sauce", dose: "15–20", liquid: "Into the pitcher" },
    ] }],
    notes: [
      ["Sweetener:", "1 sachet = 1 g, so 2 g is 2 sachets."],
      ["Topping ratio:", "50 g Topping to 250 ml very cold milk (1 : 5). Whisk on high for 40–50 seconds with a frother blade, hand frother or electric mixer."],
      ["Chill milk fast:", "shake it with ice in a cocktail shaker for 5–10 seconds, until the shaker feels frosty."],
    ],
  },
];

export const FLAVOUR_PAIRING: { base: string; line: string; pairs: string }[] = [
  { base: "Chai Latte", line: "/chai-latte", pairs: "Vanilla, Honey, Date, Saffron, Cardamom, White Chocolate" },
  { base: "Chocolate", line: "/chocolate", pairs: "Caramel, Salted Caramel, Orange, Mint, Nut, Cherry" },
  { base: "Cordial", line: "/cordial", pairs: "Mint, Lime, Rose, Cucumber, Berry, Tonic" },
  { base: "Frappe", line: "/frappe", pairs: "Caramel, Coffee, Chocolate, Hazelnut, Salted Caramel" },
  { base: "Iced Tea", line: "/iced-tea", pairs: "Peach, Lemon, Passion Fruit, Berry, Mint, Ginger" },
  { base: "Jam / Fruit Tea", line: "/jam", pairs: "Strawberry, Watermelon, Sea Buckthorn, Honey, Citrus, Ginger" },
  { base: "Matcha Latte", line: "/matcha", pairs: "White Chocolate, Vanilla, Coconut, Mango, Strawberry, Butterfly Pea" },
  { base: "Milkshake", line: "/milkshake", pairs: "Chocolate, Cookies, Strawberry, Banana, Pistachio, Lotus" },
  { base: "RAF", line: "/raf-coffee", pairs: "Caramel, Pistachio, Banana, Pomegranate, Peach, Cherry" },
];

/** The first guide row for a line page, so "/matcha" can link straight to its dose. */
export function guideAnchor(route: string) {
  for (const section of GUIDE_SECTIONS) for (const group of section.groups) for (const row of group.rows) if (row.line === route) return `/barista-guide#${row.id}`;
  return null;
}
