// The words of the four slides on the home page. Each slide shows one way to use the range and one figure,
// so no two slides say the same thing. The figures repeat the product data: tests/home-hero.test.ts fails
// when a dose in the catalogue changes, and then the slide is corrected, not the product.
export const HERO_COPY = {
  hot: {
    // The first slide carries the company H1, so its label names the company, not a category.
    eyebrow: "Made in the UAE",
    heading: "Beverage ingredients manufacturer in the UAE",
    strong: ["manufacturer in the UAE"],
    text: "We make drink bases, purées, sauces and Cold Foam in our own UAE factory and ship them worldwide, to cafés, chains and distributors.",
    fact: "A matcha latte in 30 seconds: 20 g of base and 200 ml of milk.",
  },
  cold: {
    eyebrow: "Cold drinks",
    heading: "Frappe, iced tea and milkshakes",
    strong: ["Frappe", "iced tea", "milkshakes"],
    text: "Iced tea without brewing: 20 g of base and 100 g of ice.",
  },
  syrups: {
    eyebrow: "Toppings and flavour",
    heading: "Syrups, sauces and Cold Foam",
    strong: ["Syrups", "sauces", "Cold Foam"],
    text: "Cold Foam: 50 g of base and 250 ml of milk make 6 servings.",
  },
  own: {
    eyebrow: "Your own drink",
    heading: "Your own drink, R&D and private label",
    strong: ["Your own drink"],
    text: "Production from 15 days after you approve the sample. The formula is yours after approval.",
  },
} as const;
