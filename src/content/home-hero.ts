// The words of the four slides on the home page. Each slide shows one way to use the range and one figure,
// so no two slides say the same thing. The figures repeat the product data: tests/home-hero.test.ts fails
// when a dose in the catalogue changes, and then the slide is corrected, not the product.
export const HERO_COPY = {
  hot: {
    // The first slide carries the company H1, so its label names the company, not a category.
    eyebrow: "Made in the UAE",
    heading: "Beverage Ingredients Manufacturer in the UAE",
    text: "One dose per cup, so the drink tastes the same on every shift. Bases, purées, sauces and Cold Foam made in our UAE factory. Free samples and help with your menu.",
    fact: "20 g of matcha base, 200 ml of milk, 30 seconds.",
  },
  cold: {
    eyebrow: "Cold drinks",
    heading: "Frappe, iced tea and milkshakes",
    text: "Iced tea without brewing: 20 g of base and 100 g of ice.",
  },
  syrups: {
    eyebrow: "Syrups, sauces & Cold Foam",
    heading: "Syrups, sauces and Cold Foam",
    text: "Cold Foam: 50 g of base and 250 ml of milk make 6 servings.",
  },
  own: {
    eyebrow: "Your own drink",
    heading: "Your own drink, R&D and private label",
    text: "Production from 15 days after you approve the sample. The formula is yours after approval.",
  },
} as const;
