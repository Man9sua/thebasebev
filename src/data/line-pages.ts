// One page design, one entry per drink line. The layout lives in
// src/components/product-page/pages/LinePage.tsx, so an entry holds only what
// differs: colours, wording, flavours, doses and recipes.
// Doses come from the line's "How to prepare" and the recipes in our blog.
// Everything optional stays hidden on the page until it is filled in.

export type ClientLogo = { name: string; src: string; width: number; height: number };
export type ClientReview = { quote: string; person: string; place: string; photo?: string };
export type LabFacts = { ingredients: string; contains: string; traces?: string };
export type StepPicture = "milk" | "base" | "steam" | "espresso" | "ice" | "water" | "sparkling" | "blend" | "stir";
export type LineStep = { picture: StepPicture; value: string; text: string };
export type LineRecipeCard = {
  name: string;
  serve: string;
  rows: readonly (readonly [string, string])[];
  method: string;
};
export type LinePageData = {
  // The ground of the line's Product_Card in Figma and the light behind the pack.
  deep: string;
  glow: string;
  // White text for a dark ground. Every other line takes black, which stays above 4.5:1.
  dark?: true;
  heroAlt: string;
  lead: string;
  // As in the first fact, short enough to stand as a number.
  time: string;
  // Clock, cup, leaf and calendar, in this order.
  facts: readonly [LineFact, LineFact, LineFact, LineFact];
  // Two flavours lead the grid. `label` is the name printed on the pack when it differs.
  featured: readonly { flavour: string; label?: string; note: string }[];
  groups?: readonly { title: string; flavours: readonly string[] }[];
  // Off while the cup count and the dose of a line do not agree.
  cupPrice?: false;
  // Flavours with their own dose, so the line's cup count does not apply.
  ownDose?: readonly string[];
  steps: readonly LineStep[];
  recipes: readonly LineRecipeCard[];
  // Every recipe here uses the same flavour, so the heading may say "one pouch".
  onePouch?: true;
  serving?: string;
  questions: readonly { q: string; a: string }[];
  lab?: LabFacts;
};
export type LineFact = readonly [title: string, text: string];

// Clients who agreed to be shown. Transparent background, six at most.
export const CLIENT_LOGOS: readonly ClientLogo[] = [];

// A real client, in their own words, with a number in the quote.
export const CLIENT_REVIEW: ClientReview | null = null;

const SHELF: LineFact = ["18 months shelf life", "Store below 25 °C"];
const VENDING = { q: "Can I use it in vending machines?", a: "Yes. The powder flows freely and does not clump in hoppers. Ask your distributor for the vending dosage." };
const MILK: LineStep = { picture: "milk", value: "200 ml milk", text: "Any fat content, or plant milk" };

export const LINE_PAGES: Readonly<Record<string, LinePageData>> = {
  chocolate: {
    deep: "#4a322d", glow: "#9f786c", dark: true,
    heroAlt: "The Base Chocolate, 500 g pouch, and a glass of hot chocolate with marshmallows",
    lead: "Add milk, steam and serve. Hot or iced.",
    time: "40 sec",
    facts: [["Ready in 40 seconds", "Two ingredients: base and milk"], ["Hot or iced", "One pouch for both menus"], ["Works with plant milk", "Oat and almond steam well"], SHELF],
    featured: [
      { flavour: "Hot Chocolate", label: "Classic", note: "Medium sweet. Needs only milk" },
      { flavour: "Hot Chocolate No Sugar", label: "No Added Sugar", note: "Our most loved base. Takes any syrup" },
    ],
    groups: [
      { title: "Chocolate", flavours: ["White Chocolate", "Ruby Chocolate", "Hot Chocolate Italian Thick", "Hot Chocolate Pudding"] },
      { title: "Sweet and nutty", flavours: ["Hot Chocolate Pistachio", "Hot Chocolate Peanut Butter", "Hot Chocolate Coconut", "Hot Chocolate Salted Caramel", "Hot Chocolate Toasted Marshmallow", "Hot Chocolate Red Velvet"] },
      { title: "Fruit and spice", flavours: ["Hot Chocolate Orange", "Hot Chocolate Raspberry", "Hot Chocolate Mint", "Hot Chocolate Gingerbread", "Hot Chocolate Masala Chai", "Hot Chocolate Spiced"] },
    ],
    steps: [MILK, { picture: "base", value: "35 g base", text: "Straight into the pitcher" }, { picture: "steam", value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Hot Chocolate", serve: "Hot, 8 oz", rows: [["Classic base", "35 g"], ["Milk", "200 ml"], ["Marshmallows", "to finish"]], method: "Steam to 65 °C and froth." },
      { name: "Strawberry Choco Melt", serve: "Hot, 8 oz", rows: [["Classic base", "35 g"], ["Milk", "200 ml"], ["Strawberry purée", "20 g"], ["Vanilla syrup", "5 ml"]], method: "Purée and syrup go in the cup, steamed chocolate on top." },
      { name: "Crème de Choco", serve: "Iced, 12 oz", rows: [["Classic base", "45 g"], ["Milk", "200 ml"], ["Coconut cream", "50 ml"], ["Ice", "100 g"], ["Sea salt", "a pinch"]], method: "Shake without ice, then pour over ice." },
    ],
    onePouch: true,
    serving: "Classic, 35 g of base, without milk",
    questions: [VENDING],
  },

  matcha: {
    deep: "#57a966", glow: "#90c89f",
    heroAlt: "The Base Matcha, 500 g pouch, and a glass of matcha latte with milk foam",
    lead: "Add milk, steam and serve. No whisk needed.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "No bowl, no sifter, no whisk"], ["Hot or iced", "Steam wand or shaker"], ["Works with plant milk", "Same dose as with dairy"], SHELF],
    featured: [
      { flavour: "Classic", note: "The green matcha latte. Needs only milk" },
      { flavour: "Strawberry", note: "Fruit and matcha in one base" },
    ],
    ownDose: ["Pure"],
    steps: [MILK, { picture: "base", value: "20 g base", text: "Straight into the pitcher" }, { picture: "steam", value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Hot Matcha Latte", serve: "Hot, 8 oz", rows: [["Classic base", "20 g"], ["Milk", "200 ml"]], method: "Steam together to 65 °C and froth." },
      { name: "Iced Matcha Latte", serve: "Iced, 12 oz", rows: [["Classic base", "30 g"], ["Milk", "230 ml"], ["Ice", "100 g"]], method: "Shake without ice, then pour over ice." },
      { name: "Pistachio Berry Matcha", serve: "Iced, 12 oz", rows: [["Strawberry base", "25 g"], ["Milk", "230 ml"], ["Pistachio syrup", "15 ml"], ["Ice", "100 g"], ["Crushed pistachios", "5 g"]], method: "Shake without ice, pour over ice, nuts on top." },
    ],
    serving: "20 g of base, without milk",
    questions: [
      { q: "Will it clump in the steam wand at peak hours?", a: "No. The powder dissolves straight into milk, with no sifting and no lumps." },
      { q: "Will the colour and taste be the same in every outlet?", a: "Yes. Each cup gets the same 20 g, so the drink looks and tastes the same across a franchise." },
      { q: "Does it contain milk?", a: "Yes, it contains milk protein. Plant milk works for the drink, but the base itself is not dairy-free." },
    ],
  },

  "chai-latte": {
    deep: "#d3b19f", glow: "#e9e7e4",
    heroAlt: "The Base Chai Latte, 500 g pouch, and a glass of chai latte with cream and star anise",
    lead: "Add milk, steam and serve. No brewing.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "No pot of tea on the stove"], ["Milk or water", "Milk is already in the base"], ["Tea and spice inside", "Black tea and cardamom"], SHELF],
    featured: [
      { flavour: "Karak", note: "Built on black tea and cardamom" },
      { flavour: "Masala", note: "Black tea with masala spice" },
    ],
    steps: [{ ...MILK, value: "150 ml milk", text: "Or hot water for a lighter tea" }, { picture: "base", value: "25 g base", text: "Tea, spice and milk in one powder" }, { picture: "steam", value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Hot Chai Latte", serve: "Hot, 8 oz", rows: [["Karak or Masala base", "25 g"], ["Milk", "150 ml"]], method: "Steam together to 65 °C and froth." },
      { name: "Iced Dirty Chai", serve: "Iced, 12 oz", rows: [["Karak or Masala base", "25 g"], ["Cold milk", "150 ml"], ["Ice", "100 g"], ["Espresso", "20 ml"]], method: "Shake base and milk, pour over ice, espresso on top." },
      { name: "Vanilla Dream Karak", serve: "Hot, 8 oz", rows: [["Karak base", "25 g"], ["Hot water", "150 ml"], ["Pear juice", "20 ml"], ["Vanilla syrup", "10 ml"], ["Star anise", "1 small"]], method: "Infuse the base with star anise, take it out, stir in the rest." },
    ],
    serving: "25 g of base",
    questions: [
      { q: "How is it different from a liquid chai concentrate?", a: "It needs no fridge, keeps 18 months and you dose it by the gram, so every cup tastes the same." },
      { q: "Can I make it with water only?", a: "Yes. Mix 25 g with 150 ml of hot water and stir. Milk is already in the base." },
      { q: "Does it contain milk?", a: "Yes, it contains whole milk powder. It is not suitable for guests with a milk allergy." },
    ],
  },

  "raf-coffee": {
    deep: "#e8d1a4", glow: "#e9ece8",
    heroAlt: "The Base Raf, 500 g pouch, and a glass of raf coffee with almond flakes",
    lead: "Steam with milk and espresso. No fresh cream.",
    time: "1 min",
    facts: [["Ready in 1 minute", "The same time as a latte"], ["No fresh cream", "The base replaces it"], ["Any milk", "Dairy, plant or lactose-free"], SHELF],
    featured: [
      { flavour: "Vanilla", note: "The classic raf. Medium sweet" },
      { flavour: "Pineapple Caramel", note: "Fruit and caramel in one base" },
    ],
    steps: [MILK, { picture: "base", value: "20 g base", text: "Straight into the pitcher" }, { picture: "espresso", value: "20 ml espresso", text: "Fresh or capsule. The base has no coffee" }, { picture: "steam", value: "65 °C", text: "Steam all together. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Classic Raf", serve: "Hot, 8 oz", rows: [["Vanilla base", "20 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"]], method: "Steam all together to 65 °C until silky." },
      { name: "Cherry Raf", serve: "Hot, 8 oz", rows: [["Raf base", "20 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"], ["Cherry compote", "20 g"]], method: "Steam all together to 65 °C until silky." },
      { name: "Iced Biscuit Raf", serve: "Iced, 12 oz", rows: [["Vanilla base", "30 g"], ["Cold milk", "250 ml"], ["Espresso", "20 ml"], ["Caramelised biscuit", "30 g"], ["Ice", "150 g"]], method: "Blend everything except the ice, then pour over ice." },
    ],
    serving: "20 g of base, without milk and coffee",
    questions: [
      { q: "Do I need fresh cream?", a: "No. The base replaces cream. Add milk, steam it and you get the thick, velvety raf texture without perishable cream in stock." },
      { q: "Does the foam hold for delivery?", a: "Yes, the foam stays stable on the way to the guest. Use a lid with a small vent." },
      { q: "Does it contain milk?", a: "Yes, it contains milk protein." },
    ],
  },

  "cream-latte": {
    deep: "#daa9a5", glow: "#f2e7e8",
    heroAlt: "The Base Cream Latte, 500 g pouch, and a tall glass of layered iced latte with cream",
    lead: "Froth with milk, add espresso. No fresh cream.",
    time: "1 min",
    facts: [["Ready in 1 minute", "Mix, froth, add espresso"], ["No fresh cream", "No spoilage, no cold chain"], ["Any milk", "Dairy or plant-based"], SHELF],
    featured: [
      { flavour: "Vanilla Sky", note: "Vanilla for a classic latte" },
      { flavour: "Salty Caramel Sunset", note: "Salted caramel for coffee" },
    ],
    // The site says 25 cups per pouch, the flavour pages say 15 g per cup.
    cupPrice: false,
    steps: [MILK, { picture: "base", value: "15 g base", text: "Mix it into the milk" }, { picture: "steam", value: "Froth", text: "Until creamy" }, { picture: "espresso", value: "Espresso", text: "From 20 g of coffee. Makes one 8\u00a0oz cup" }],
    recipes: [],
    questions: [
      { q: "Can it replace fresh cream?", a: "Yes. It gives a creamy, velvety body without fresh cream, so there is no spoilage or cold chain to manage." },
      { q: "Does it mask the coffee?", a: "No. It adds a rich, creamy base and lets the espresso come through." },
      { q: "Is it fast enough for drive-thru?", a: "Yes. It dissolves under the steam wand, so the drink takes fewer steps at the bar." },
    ],
  },

  frappe: {
    deep: "#9b6a3d", glow: "#e6c0a0",
    heroAlt: "The Base Frappe, 500 g pouch, and a glass of caramel frappe with whipped cream",
    lead: "Add milk, espresso and ice. Blend and serve.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "In any standard blender"], ["Holds in the cup", "Does not separate in the heat"], ["Works with plant milk", "Same dose as with dairy"], SHELF],
    featured: [
      { flavour: "Coffee", note: "Carries a coffee taste of its own" },
      { flavour: "Vanilla", note: "Takes any syrup, purée or topping" },
    ],
    steps: [MILK, { picture: "base", value: "35 g base", text: "Into the blender jug" }, { picture: "ice", value: "150 g ice", text: "And 30 ml of espresso" }, { picture: "blend", value: "30 seconds", text: "Blend until smooth and pour" }],
    recipes: [
      { name: "Classic Frappe", serve: "Blended, 16 oz", rows: [["Frappe base", "35 g"], ["Milk", "200 ml"], ["Espresso", "30 ml"], ["Ice", "150 g"]], method: "Blend for 30 seconds until smooth." },
      { name: "Tiramisu Frappe", serve: "Blended, 12 oz", rows: [["Vanilla base", "25 g"], ["Milk", "150 ml"], ["Espresso", "30 ml"], ["Mascarpone", "30 g"], ["Cocoa powder", "4 g"], ["Ice", "120 g"]], method: "Blend until creamy. Crushed ladyfinger on top." },
      { name: "Bonbon Frappe", serve: "Blended, 12 oz", rows: [["Vanilla base", "25 g"], ["Milk", "100 ml"], ["Espresso", "30 ml"], ["Condensed milk", "40 g"], ["Chocolate sauce", "10 g"], ["Ice", "130 g"]], method: "Blend until creamy. Finish with 30 g of cream cheese topping." },
    ],
    serving: "Salted Caramel, 35 g of base, without milk",
    questions: [
      { q: "Will the frappe separate in the heat?", a: "No. Stabilisers in the base keep ice and liquid bound together, so the texture holds at outdoor events, on food trucks and in summer heat." },
      { q: "Can I make it without espresso?", a: "Yes. The Coffee flavour already carries a coffee taste. Add espresso for a stronger café frappe." },
      { q: "Is the base hard on blenders?", a: "No. It dissolves fully in 30 seconds and leaves no residue, so a standard commercial blender handles it every day." },
      { q: "Does it contain milk?", a: "Yes, it contains milk protein (sodium caseinate)." },
    ],
  },

  milkshake: {
    deep: "#da9fac", glow: "#ecdae1",
    heroAlt: "The Base Milkshake, 500 g pouch, and a glass of pink milkshake with cream and raspberry",
    lead: "Add milk and ice. Blend and serve. No ice cream.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "In any standard blender"], ["No ice cream", "Base, milk and ice"], ["Works with plant milk", "Oat, almond or coconut"], SHELF],
    featured: [
      { flavour: "Vanilla", note: "Takes any syrup, purée or topping" },
      { flavour: "Strawberry", note: "Needs only milk and ice" },
    ],
    steps: [MILK, { picture: "base", value: "30 g base", text: "Into the blender jug" }, { picture: "ice", value: "100 g ice", text: "For the classic thick texture" }, { picture: "blend", value: "30 seconds", text: "Blend and pour. Makes one 12\u00a0oz cup" }],
    recipes: [
      { name: "Cookies and Cream", serve: "Blended, 12 oz", rows: [["Yogurt base", "30 g"], ["Milk", "200 ml"], ["Chocolate sandwich cookies", "25 g"], ["Ice", "100 g"]], method: "Blend for 30 seconds. Crushed cookie on top." },
      { name: "Banana Milkshake", serve: "Blended, 12 oz", rows: [["Vanilla base", "30 g"], ["Milk", "200 ml"], ["Banana purée", "60 g"], ["Ice", "100 g"]], method: "Blend for 30 seconds and pour." },
      { name: "Pistachio Milkshake", serve: "Blended, 12 oz", rows: [["Vanilla base", "30 g"], ["Milk", "200 ml"], ["Pistachio sauce", "20 g"], ["Ice", "100 g"]], method: "Blend for 30 seconds. Crushed pistachio on top." },
    ],
    serving: "30 g of base, without milk",
    questions: [
      { q: "Can it replace a soft serve machine?", a: "For milkshakes, yes. A standard commercial blender and ice give a thick, creamy shake, without the cleaning cycles and maintenance contracts of a soft serve machine." },
      { q: "Can I make it without ice?", a: "Yes. Blend with cold milk for a lighter shake. Ice gives the classic thick texture." },
      { q: "Will it hold up for delivery?", a: "The foam holds and does not separate, so the shake arrives looking the way it left the bar." },
    ],
  },

  "iced-tea": {
    deep: "#d7ba61", glow: "#eddfad",
    heroAlt: "The Base Iced Tea, 500 g pouch, and a glass of iced tea with orange and mint",
    lead: "Add water and ice. No brewing.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "Dissolves in cold water"], ["Hot or iced", "One pouch for both menus"], ["No batch waste", "Every cup is made to order"], SHELF],
    featured: [
      { flavour: "Lemon", note: "With natural lemon extract" },
      { flavour: "Peach", note: "Peach and tea in one base" },
    ],
    steps: [{ picture: "water", value: "150 ml water", text: "Cold, straight from the filter" }, { picture: "stir", value: "20 g base", text: "Stir for 10 seconds" }, { picture: "ice", value: "150 g ice", text: "Pour over. Makes one 12\u00a0oz cup" }],
    recipes: [
      { name: "Iced Tea", serve: "Iced, 12 oz", rows: [["Iced tea base", "20 g"], ["Water", "150 ml"], ["Ice", "150 g"], ["Mint leaves", "to finish"]], method: "Shake base and water, then pour over ice." },
      { name: "Hot Tea", serve: "Hot", rows: [["Iced tea base", "20 g"], ["Hot water", "150 ml"]], method: "Stir for 10 seconds and serve without ice." },
    ],
    onePouch: true,
    serving: "20 g of base",
    questions: [
      { q: "Will it replace batch brewing?", a: "Yes. You make each cup to order, so there is no brewed tea left at the end of the day." },
      { q: "Does it go cloudy over ice?", a: "No. It dissolves fully in cold water and stays clear in the cup." },
      { q: "Are the flavours natural?", a: "Peach uses nature-identical flavour, lemon comes from natural lemon extract. Full list in the specification." },
      { q: "Can I use sparkling water?", a: "Yes. Dissolve the base in a little still water first, then top with soda." },
    ],
  },

  cordial: {
    deep: "#5d82b1", glow: "#95a3b2",
    heroAlt: "The Base Cordial, 500 g pouch, and a glass of cordial with ice, lime and thyme",
    lead: "Add sparkling water and ice. No syrup cooking.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "No juicing, no muddling"], ["Still or sparkling", "A lemonade or a soda"], ["For alcohol-free mocktails", "Mix with soda, tonic or iced tea"], SHELF],
    featured: [
      { flavour: "Red Rose Lemon", note: "Rose and lemon in one base" },
      { flavour: "Classic Mojito", note: "Mojito without fresh fruit" },
    ],
    steps: [{ picture: "sparkling", value: "150 ml sparkling water", text: "Or still, for a lemonade" }, { picture: "stir", value: "15 g base", text: "Stir for 10 seconds" }, { picture: "ice", value: "150 g ice", text: "Pour over. Makes one 12\u00a0oz cup" }],
    recipes: [
      { name: "Sparkling Cordial", serve: "Iced, 12 oz", rows: [["Cordial base", "15 g"], ["Sparkling water", "150 ml"], ["Ice", "150 g"]], method: "Dissolve the base, then pour over ice." },
      { name: "Your Own Lemonade", serve: "Iced, 12 oz", rows: [["Sweet and Sour Mix", "15 g"], ["Purée or syrup", "20–25 ml"], ["Sparkling water", "150 ml"], ["Ice", "150 g"]], method: "Any purée or syrup you already use makes a new drink." },
      { name: "Lychee Petal Mojito", serve: "Iced, 12 oz, no alcohol", rows: [["Red Rose Lemon base", "15 g"], ["Sparkling water", "150 ml"], ["Fresh lychee", "30 g"], ["Mint", "6 leaves"], ["Ice", "150 g"]], method: "Muddle lychee and mint, add ice, pour the drink over." },
    ],
    serving: "15 g of base",
    questions: [
      { q: "Why switch from house-made syrups?", a: "No prep hours and no stove. Every cup has the same sweetness, so the bar team only builds the drink." },
      { q: "Can I use it in a draft cocktail system?", a: "Yes. Dissolve it in water at the same ratio and fill the keg. Check the dilution with your equipment supplier." },
      { q: "Does it need a fridge after opening?", a: "No. Close the pouch and keep it in a dry place below 25 °C." },
    ],
  },
};
