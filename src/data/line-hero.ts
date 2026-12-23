// Line page hero (relaunch spec, point 5): keyword H1, three benefits taken from
// each line's own "Made for service" figures, and the drink photo for the 3:4 frame.
export type LineHero = { h1: string; benefits: readonly [string, string, string]; photo?: string };

const glass = (slug: string) => `/images/glass-${slug}.webp`;

export const LINE_HERO: Readonly<Record<string, LineHero>> = {
  matcha: { h1: "Matcha Powder for Cafés in the UAE", benefits: ["Ready in 30 seconds, no whisk", "25 cups from one 500 g pouch", "Hot or iced, 18 months shelf life"], photo: glass("matcha") },
  chocolate: { h1: "Chocolate Powder for Hot Chocolate, Made in the UAE", benefits: ["Ready in 40 seconds, hot or iced", "14 cups from one 500 g pouch", "No sweeteners, no artificial colours"], photo: glass("chocolate") },
  "chai-latte": { h1: "Karak Tea Powder and Chai Latte for Cafés", benefits: ["Ready in 30 seconds, no brewing", "20 cups from one 500 g pouch", "Black tea, milk and cardamom inside"], photo: glass("chai-latte") },
  "raf-coffee": { h1: "Raf Coffee Powder Base for Cafés", benefits: ["Replaces fresh cream", "25 cups from one 500 g pouch", "Works with dairy, plant or lactose-free milk"], photo: glass("raf-coffee") },
  "cream-latte": { h1: "Cream Latte Powder for Cafés, No Fresh Cream", benefits: ["No fresh cream needed", "25 cups from one 500 g pouch", "Works with dairy or plant milk"], photo: glass("cream-latte") },
  tea: { h1: "Instant Tea Sachets for Cafés and Hotels", benefits: ["One 1 g sachet, one cup", "Ready in 30 seconds", "3 kcal per cup, no sugar"] },
  frappe: { h1: "Frappe Powder for Blended Coffee Drinks", benefits: ["Ready in 30 seconds in any blender", "18 months shelf life", "Stored at room temperature"], photo: glass("frappe") },
  milkshake: { h1: "Milkshake Powder for Cafés in the UAE", benefits: ["Ready in 30 seconds in any blender", "18 months shelf life", "Stored at room temperature"], photo: glass("milkshake") },
  "iced-tea": { h1: "Iced Tea Powder for Cafés, No Brewing", benefits: ["Ready in 30 seconds", "25 cups from one 500 g pouch", "No tea leaves, no batch waste"], photo: glass("iced-tea") },
  cordial: { h1: "Cordial Powder for Lemonades and Mocktails", benefits: ["Ready in 30 seconds", "33 cups from one 500 g pouch", "No juicing, no syrup cooking"], photo: glass("cordial") },
  electrolyte: { h1: "Electrolyte Sticks for Drinks and Retail", benefits: ["1000 mg sodium per stick", "0 g added sugar", "Mixes into water, juice or iced coffee"] },
  "sugar-syrup": { h1: "Sugar Syrup Powder for Coffee and Drinks", benefits: ["5 g per drink", "100 drinks from one 500 g pouch", "No glass, no spills"], photo: glass("sugar-syrup") },
  sauce: { h1: "Chocolate and Caramel Sauces for Drinks and Desserts", benefits: ["1.89 L squeeze bottle", "Dissolves in hot and cold drinks", "Private label available"] },
  topping: { h1: "Cold Foam and Cheese Foam Powder for Drinks", benefits: ["No fresh cream, no chargers", "Holds its shape on hot and iced drinks", "18 months shelf life"], photo: glass("topping") },
  garnish: { h1: "Freeze Dried Fruit Cubes for Drink Garnish", benefits: ["1 to 2 g per drink", "50 to 100 drinks from a 100 g pouch", "Only fruit inside"] },
  puree: { h1: "Fruit Purées for Smoothies, Lemonades and Cocktails", benefits: ["950 ml bottle", "Real fruit pulp and natural colour", "Private label available"] },
  jam: { h1: "Fruit Jam Base for Fruit Teas and Desserts", benefits: ["15 g per 150 ml cup", "33 cups per 500 g pack", "Real fruit juice powder and tea"], photo: glass("jam") },
  "colour-collection": { h1: "100% Pure Matcha, Hojicha, Ube and Fruit Powders", benefits: ["100% natural, 0 g added sugar", "2 g per serving", "50 servings per 100 g tin"] },
  "sugar-free": { h1: "Sugar Free Flavour Sachets for Coffee and Tea", benefits: ["1 g sachet per drink", "1 kcal per serve, 0 g sugar", "100 sachets per pack"], photo: "/images/home-slider/sugar-free-cup.webp" },
  "add-ons": { h1: "Functional Add-ons for Coffee and Drinks", benefits: ["One pre-dosed stick per drink", "Goes into drinks you already serve", "Private label available"] },
  vending: { h1: "Powders for Vending Machines in the UAE", benefits: ["20 g per cup, 1:10 powder to water", "25 cups per 500 g", "18 months shelf life"], photo: glass("vending") },
  "at-home": { h1: "The Base Drinks for Home", benefits: ["Café drinks made at home", "Same bases our cafés use", "Made in our factory in the UAE"] },
};
