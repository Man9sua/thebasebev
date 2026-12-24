// Line recipes copied from the "How to prepare" block of each line page
// (src/data/line-pages.ts and src/components/product-page/pages). A SKU page shows these until the SKU
// has its own recipe in src/content/products/<sku>.json. Only what the line
// page states is here; a missing slot stays "Coming soon".

export type LineRecipe = { steps: string[]; yield?: string };
export type LineRecipes = Partial<Record<"hot" | "iced" | "frappe", LineRecipe>>;

export const LINE_RECIPES: Readonly<Record<string, LineRecipes>> = {
  matcha: {
    hot: { steps: ["Steam 20 g base with 200 ml milk to 65 °C.", "Froth until creamy."], yield: "8 oz cup" },
    iced: { steps: ["Shake 20 g base with 150 ml cold milk.", "Pour over 100 g ice."] },
  },
  chocolate: {
    hot: { steps: ["Mix 35 g base with 200 ml milk.", "Steam to 65 °C and froth."], yield: "8 oz cup" },
  },
  "chai-latte": {
    hot: { steps: ["Steam 25 g base with 150 ml milk to 65 °C.", "Froth until creamy.", "Without a steam wand, mix with 150 ml of hot water and stir."], yield: "8 oz cup" },
  },
  "raf-coffee": {
    hot: { steps: ["Mix 20 g base with 200 ml milk and 20 ml espresso.", "Steam to 65 °C until creamy."], yield: "8 oz cup" },
  },
  "cream-latte": {
    hot: { steps: ["Mix the base with 200 ml of milk.", "Froth until creamy.", "Add an espresso from 20 g of coffee."], yield: "8 oz cup" },
  },
  "iced-tea": {
    iced: { steps: ["Dissolve 20 g base in 150 ml water.", "Stir for 10 seconds.", "Pour over 150 g ice."], yield: "12 oz cup" },
    hot: { steps: ["Dissolve 20 g base in 150 ml hot water.", "Stir for 10 seconds, no ice."] },
  },
  cordial: {
    iced: { steps: ["Mix 15 g base with 150 ml sparkling water.", "Stir for 10 seconds.", "Pour over 150 g ice."], yield: "12 oz cup" },
  },
  jam: {
    hot: { steps: ["Add 15 g jam base to 200 ml hot water.", "Stir for 15 seconds."], yield: "8 oz cup" },
  },
  "sugar-free": {
    hot: { steps: ["Add one 1 g sachet to 150 ml milk.", "Steam and froth until smooth."], yield: "6 oz cup" },
  },
  tea: {
    hot: { steps: ["Pour 200 ml of hot water over one sachet.", "Stir for 10 seconds."], yield: "8 oz cup" },
    iced: { steps: ["Dissolve one sachet in a little hot water.", "Pour over ice."] },
  },
  "colour-collection": {
    hot: { steps: ["Whisk 2 g powder with 30 ml hot water until smooth, no lumps.", "Top with 200 ml steamed milk."] },
    iced: { steps: ["Whisk 2 g powder with 30 ml water until smooth, no lumps.", "Pour over ice and 200 ml milk or lemonade."] },
  },
  milkshake: {
    iced: { steps: ["Add 30 g base, 200 ml milk and 100 ml ice cubes to the blender jug.", "Blend for 30 seconds until thick and smooth.", "Top with syrup, cream or a topping."], yield: "12 oz cup" },
  },
  frappe: {
    frappe: { steps: ["Add 35 g base, 200 ml milk, 30 ml espresso and 150 g ice to the blender.", "Blend for 30 seconds until smooth."], yield: "16 oz cup" },
  },
};
