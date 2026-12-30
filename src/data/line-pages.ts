// One page design, one entry per drink line. The layout lives in
// src/components/product-page/pages/LinePage.tsx, so an entry holds only what
// differs: colours, wording, flavours, doses and recipes.
// Doses come from the line's "How to prepare" and the recipes in our blog.
// Everything optional stays hidden on the page until it is filled in.

type ClientLogo = { name: string; src: string; width: number; height: number };
type ClientReview = { quote: string; person: string; place: string; photo?: string };
type LabFacts = { ingredients: string; contains: string; traces?: string };
export type StepPicture = "milk" | "base" | "steam" | "espresso" | "ice" | "water" | "sparkling" | "blend" | "stir";
type LineStep = { picture: StepPicture; value: string; text: string };
type LineRecipeCard = {
  name: string;
  serve: string;
  rows: readonly (readonly [string, string])[];
  method: string;
};
type LinePageData = {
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
  // What the line is sold in and what one portion is called. A 500 g pouch and a cup unless set.
  pack?: { size: string; noun: string };
  portion?: string;
  // "How to make one cup" unless the line is not a cup of something.
  howTo?: string;
  // Shown for every flavour instead of the counted cups, when the dose is a range.
  numbers?: readonly (readonly [value: string, label: string])[];
  // The printed flavour field of the pouch; sachets and cubes have none.
  plainPack?: true;
  steps: readonly LineStep[];
  recipes: readonly LineRecipeCard[];
  // Every recipe here uses the same flavour, so the heading may say "one pouch".
  onePouch?: true;
  serving?: string;
  questions: readonly { q: string; a: string }[];
  lab?: LabFacts;
  // No price in the shop yet: every flavour is shown in the picker with "Get price" instead of the cart.
  onRequest?: true;
  // How to keep it, when the answer is not "dry, below 25 °C, 18 months" as for the powder bases.
  storage?: string;
  // Not confirmed as made in our UAE factory: the page leaves out the factory line and its certificates.
  outside?: true;
  // Bigger pouches sold by WhatsApp order until they have their own product in Odoo.
  // Price in fils ex VAT, the same for every flavour of the line.
  bulk?: readonly { size: string; portions: number; unitAmount: number }[];
};
type LineFact = readonly [title: string, text: string];

// Clients who agreed to be shown. Transparent background, six at most.
export const CLIENT_LOGOS: readonly ClientLogo[] = [];

// A real client, in their own words, with a number in the quote.
export const CLIENT_REVIEW: ClientReview | null = null;

const SHELF: LineFact = ["18 months shelf life", "Store below 25 °C"];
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
    steps: [MILK, { picture: "base", value: "35 g base", text: "Straight into the pitcher" }, { picture: "steam", value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Hot Chocolate", serve: "Hot, 8 oz", rows: [["Classic base", "35 g"], ["Milk", "200 ml"], ["Marshmallows", "to finish"]], method: "Steam to 65 °C and froth." },
      { name: "Strawberry Choco Melt", serve: "Hot, 8 oz", rows: [["Classic base", "35 g"], ["Milk", "200 ml"], ["Strawberry purée", "20 g"], ["Vanilla syrup", "5 ml"]], method: "Purée and syrup go in the cup, steamed chocolate on top." },
      { name: "Crème de Choco", serve: "Iced, 12 oz", rows: [["Classic base", "45 g"], ["Milk", "200 ml"], ["Coconut cream", "50 ml"], ["Ice", "100 g"], ["Sea salt", "a pinch"]], method: "Shake without ice, then pour over ice." },
    ],
    onePouch: true,
    serving: "Classic, 35 g of base, without milk",
    questions: [
      { q: "Where can I buy hot chocolate powder wholesale in Dubai?", a: "From us directly. It is made in our factory in the UAE and the stock is in Dubai. Order 500 g pouches online, ask for a wholesale price for larger volumes, or taste it at our Al Quoz showroom first." },
      { q: "Is there a hot chocolate with less sugar?", a: "Yes. Hot Chocolate No Sugar takes the same 35 g and 200 ml milk, and you add sweetness only if the guest asks." },
      { q: "Do you sell plain cocoa powder?", a: "Yes, raw cocoa powder in bags, on request. For drinks most cafés use the hot chocolate powder, which already has cocoa and sugar, so the cup is the same every time." },
      VENDING,
    ],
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
    steps: [MILK, { picture: "base", value: "20 g base", text: "Straight into the pitcher" }, { picture: "steam", value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Hot Matcha Latte", serve: "Hot, 8 oz", rows: [["Classic base", "20 g"], ["Milk", "200 ml"]], method: "Steam together to 65 °C and froth." },
      { name: "Iced Matcha Latte", serve: "Iced, 12 oz", rows: [["Classic base", "30 g"], ["Milk", "230 ml"], ["Ice", "100 g"]], method: "Shake without ice, then pour over ice." },
      { name: "Pistachio Berry Matcha", serve: "Iced, 12 oz", rows: [["Strawberry base", "25 g"], ["Milk", "230 ml"], ["Pistachio syrup", "15 ml"], ["Ice", "100 g"], ["Crushed pistachios", "5 g"]], method: "Shake without ice, pour over ice, nuts on top." },
    ],
    serving: "20 g of base, without milk",
    questions: [
      { q: "Does it clump?", a: "No. It dissolves straight in milk, no sifting." },
      { q: "Will the colour and taste be the same in every outlet?", a: "Yes. Each cup gets the same 20 g, so the drink looks and tastes the same across a franchise." },
      { q: "Which matcha powder is best for a latte?", a: "For a latte on a busy bar, the matcha latte base: 20 g and 200 ml milk, sweetened and dissolved without a whisk. For an unsweetened cup, pure matcha: 3 g whisked in 40 ml water, then 170 ml milk." },
      { q: "Does it dissolve in cold milk?", a: "Yes. Shake 30 g with 230 ml cold milk, then pour over ice." },
      { q: "Is your matcha Halal?", a: "Yes. It is made in our own factory in the UAE, which is Halal, HACCP, ISO 22000 and BRCGS certified." },
      { q: "Where can I buy matcha in bulk in Dubai?", a: "From us directly. The stock is in Dubai, so there is no import wait. Order 500 g pouches online, ask for a wholesale price for larger volumes, or taste every flavour at our Al Quoz showroom first." },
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
    steps: [{ ...MILK, value: "150 ml milk", text: "Or hot water for a lighter tea" }, { picture: "base", value: "25 g base", text: "Tea, spice and milk in one powder" }, { picture: "steam", value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Hot Chai Latte", serve: "Hot, 8 oz", rows: [["Karak or Masala base", "25 g"], ["Milk", "150 ml"]], method: "Steam together to 65 °C and froth." },
      { name: "Iced Dirty Chai", serve: "Iced, 12 oz", rows: [["Karak or Masala base", "25 g"], ["Cold milk", "150 ml"], ["Ice", "100 g"], ["Espresso", "20 ml"]], method: "Shake base and milk, pour over ice, espresso on top." },
      { name: "Vanilla Dream Karak", serve: "Hot, 8 oz", rows: [["Karak base", "25 g"], ["Hot water", "150 ml"], ["Pear juice", "20 ml"], ["Vanilla syrup", "10 ml"], ["Star anise", "1 small"]], method: "Infuse the base with star anise, take it out, stir in the rest." },
    ],
    serving: "25 g of base",
    questions: [
      { q: "How is it different from a liquid chai concentrate?", a: "It needs no fridge, keeps 18 months and you dose it by the gram, so every cup tastes the same." },
      { q: "Can I make it with water only?", a: "Yes. Mix 25 g with 150 ml of hot water and stir. Milk is already in the base." },
      { q: "How is karak different from masala chai?", a: "Karak is cardamom forward, sometimes with saffron, thick and sweet. Masala chai adds cinnamon, clove, ginger and pepper and is lighter. We make both, at the same 25 g a cup." },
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
    steps: [MILK, { picture: "base", value: "20 g base", text: "Straight into the pitcher" }, { picture: "espresso", value: "20 ml espresso", text: "Fresh or capsule. The base has no coffee" }, { picture: "steam", value: "65 °C", text: "Steam all together. Makes one 8\u00a0oz cup" }],
    recipes: [
      { name: "Classic Raf", serve: "Hot, 8 oz", rows: [["Vanilla base", "20 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"]], method: "Steam all together to 65 °C until silky." },
      { name: "Cherry Raf", serve: "Hot, 8 oz", rows: [["Raf base", "20 g"], ["Milk", "200 ml"], ["Espresso", "20 ml"], ["Cherry compote", "20 g"]], method: "Steam all together to 65 °C until silky." },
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
    steps: [MILK, { picture: "base", value: "20 g base", text: "Mix it into the milk" }, { picture: "steam", value: "Froth", text: "Until creamy" }, { picture: "espresso", value: "Espresso", text: "20 ml. Makes one 8\u00a0oz cup" }],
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
      { name: "Classic Frappe", serve: "Blended, 14 oz", rows: [["Frappe base", "35 g"], ["Milk", "200 ml"], ["Espresso", "30 ml"], ["Ice", "150 g"]], method: "Blend for 30 seconds until smooth." },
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
      { q: "How many milkshakes does one pack make?", a: "16 from a 500 g pouch, at 30 g of milkshake powder a cup." },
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
      { q: "Does it need a fridge after opening?", a: "No. Close the pouch and keep it in a dry place below 25 °C." },
    ],
  },

  // Doses of the lines below: "Barista Standard" in the recipe sheet.
  topping: {
    deep: "#8e3b2e", glow: "#c98a78", dark: true,
    heroAlt: "The Base Cold Foam, 500 g pouch, and an iced latte with caramel and a tall foam crown",
    lead: "Foam for hot and iced drinks. Blend with cold milk, no fresh cream.",
    time: "1 min",
    facts: [["Ready in 1 minute", "Hand mixer, frother or blender"], ["No fresh cream", "No cream chargers either"], ["Hot and iced drinks", "Holds its shape on both"], SHELF],
    featured: [
      { flavour: "Classic Cheese Cream", label: "Classic", note: "Cheese cream taste, for tea, matcha and coffee" },
      { flavour: "Coffee Crème", note: "Coffee taste, for lattes and chocolate" },
    ],
    groups: [
      { title: "Creamy", flavours: ["Vanilla", "Sea Salt Cream", "Yogurt", "Crème Brûlée", "Salted Caramel", "Cookies & Cream", "Chocolate", "Coconut"] },
      { title: "Fruit", flavours: ["Strawberry", "Cherry", "Blueberry", "Mango"] },
      { title: "Floral and tea", flavours: ["Rose", "Hibiscus", "Saffron", "Matcha Bliss"] },
    ],
    portion: "serving",
    howTo: "How to make Cold Foam",
    steps: [{ picture: "milk", value: "250 ml milk", text: "Very cold. Oat and almond milk work too" }, { picture: "base", value: "50 g base", text: "One part base, five parts milk" }, { picture: "blend", value: "Up to 1 minute", text: "Blend until smooth. Makes 6 servings of 50 g" }],
    recipes: [
      { name: "Pink Dragon Cloud", serve: "Iced, 12 oz", rows: [["Dragon fruit powder", "4 g"], ["Water", "170 ml"], ["Ice", "80 g"], ["Classic Cold Foam", "50 g"]], method: "Dissolve the powder in water, pour over ice, add the foam." },
      { name: "Persian Blue", serve: "Iced, 12 oz", rows: [["Butterfly pea powder", "4 g"], ["Water", "170 ml"], ["Ice", "80 g"], ["Saffron Cold Foam", "50 g"]], method: "Dissolve the powder in water, pour over ice, add the foam." },
      { name: "Spiced Saffron Hot Choco", serve: "Hot, 8 oz", rows: [["Classic chocolate base", "20 g"], ["Karak Saffron base", "20 g"], ["Milk", "180 ml"], ["Saffron Cold Foam", "20 g"]], method: "Steam to 65 °C, pour, add the foam and a dusting of cinnamon." },
    ],
    questions: [
      { q: "Does it contain milk?", a: "Yes, it contains milk protein." },
      { q: "Does it hold on hot drinks?", a: "Yes. It stays on top of a hot latte or chocolate instead of melting straight in." },
      { q: "How long does ready foam keep?", a: "Keep it covered in the fridge and use it within the shift." },
      { q: "Can I use a whipped cream dispenser?", a: "Yes. Once whipped, it holds its shape and comes out cleanly from a dispenser or a piping bag." },
    ],
  },

  jam: {
    deep: "#8c2f45", glow: "#cf8d9b", dark: true,
    heroAlt: "The Base Jam, 500 g pouch, and a glass of dark fruit tea with star anise",
    lead: "Fruit tea from a dry base. Add hot water and stir.",
    time: "15 sec",
    facts: [["Ready in 15 seconds", "Dissolves in hot water"], ["Hot or iced", "One pouch for both menus"], ["Real fruit and tea", "Fruit juice powder and black tea"], ["18 months shelf life", "No open jars, no fridge"]],
    featured: [{ flavour: "Strawberry Watermelon", note: "Sweet summer fruit, hot or over ice" }],
    howTo: "How to make one fruit tea",
    steps: [{ picture: "water", value: "150 ml water", text: "Hot" }, { picture: "base", value: "15 g base", text: "Straight into the glass or teapot" }, { picture: "stir", value: "15 seconds", text: "Stir and serve. Add fresh fruit or herbs" }],
    recipes: [],
    questions: [
      { q: "Does it work iced?", a: "Yes. Use 20 g of base for 150 ml of water, then add ice." },
      { q: "How is it different from a liquid concentrate?", a: "It is dry. The pouch stays on the shelf, so there are no open bottles and nothing to keep cold." },
      { q: "How many calories are in one cup?", a: "About 50 kcal and 12.7 g of sugar in 15 g of base." },
      { q: "Can we add our own fruit and herbs?", a: "Yes. Fresh fruit, purée, mint, rosemary or thyme make the tea your own." },
    ],
  },

  "sugar-syrup": {
    deep: "#e58fa0", glow: "#f7d3da",
    heroAlt: "The Base Sugar Syrup, 500 g pouch, and a pink iced drink with dried apple",
    lead: "Flavoured syrup in powder. No bottles, no pumps, no sticky counter.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "Stir it in or steam it with milk"], ["Hot or iced", "Dissolves in both"], ["No glass", "Nothing breaks or leaks"], SHELF],
    featured: [
      { flavour: "Vanilla", note: "For lattes and iced coffee" },
      { flavour: "Salted Caramel", note: "For coffee and chocolate" },
    ],
    portion: "drink",
    howTo: "How to flavour one drink",
    steps: [{ picture: "milk", value: "150 ml milk", text: "Any fat content, or plant milk" }, { picture: "base", value: "5 g base", text: "Straight into the pitcher" }, { picture: "steam", value: "Steam", text: "Add to coffee or tea. For one 6\u00a0oz cup" }],
    recipes: [],
    questions: [
      { q: "Does it contain milk?", a: "It may contain traces of milk." },
      { q: "Does it dissolve in cold drinks?", a: "Yes. Stir or shake it into cold milk, iced coffee or lemonade." },
      { q: "How much sugar is in one drink?", a: "4 g of sugar and 17 kcal in 5 g of powder." },
      { q: "Does it replace a bottled syrup?", a: "It does the same job: 5 g of powder flavours and sweetens one drink, like a pump of syrup, with no bottle to open, pump or keep clean." },
    ],
  },

  "sugar-free": {
    deep: "#9bb7a0", glow: "#dfeae1",
    heroAlt: "The Base Sugar Free sachets and a layered latte with a pistachio rim",
    lead: "Flavour without sugar. One sachet, one drink.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "One sachet, nothing to measure"], ["Coffee, tea, milk", "Hot or cold"], ["0 g sugar", "1 kcal, no sweeteners"], ["18 months shelf life", "Every sachet is sealed"]],
    featured: [
      { flavour: "Hazelnut", note: "For lattes and cappuccino" },
      { flavour: "Coconut", note: "For iced coffee and matcha" },
    ],
    pack: { size: "100 sachets of 1 g", noun: "pack" },
    portion: "drink",
    plainPack: true,
    // Owner's call, 28 Dec 2026: every flavour also in 500 g and 1 kg pouches.
    bulk: [{ size: "500 g pouch", portions: 500, unitAmount: 12000 }, { size: "1 kg pouch", portions: 1000, unitAmount: 21000 }],
    howTo: "How to flavour one drink",
    steps: [{ picture: "milk", value: "150 ml milk", text: "Or water. Coffee and tea work too" }, { picture: "base", value: "1 sachet", text: "1 g, already measured" }, { picture: "stir", value: "Stir or steam", text: "For one 6\u00a0oz cup" }],
    recipes: [],
    questions: [
      { q: "Does it contain milk?", a: "It may contain traces of milk." },
      { q: "Is there a sweetener aftertaste?", a: "No. There are no sweeteners inside. The sachet adds flavour only, so guests sweeten the drink to taste." },
      { q: "Does it change our recipes?", a: "No. Add one 1 g sachet to a 150 ml drink. The rest of the recipe stays the same." },
    ],
  },

  tea: {
    deep: "#4e6b47", glow: "#94ab8d", dark: true,
    heroAlt: "The Base Tea sachets: green, black and jasmine, and a glass of iced tea with orange",
    lead: "Instant tea in sachets. Pour water and stir, no brewing.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "No brewing, no tea bags"], ["Hot or iced", "Dissolves in both"], ["Only tea inside", "No sugar, 3 kcal in a cup"], ["18 months shelf life", "Every sachet is sealed"]],
    featured: [
      { flavour: "Black", note: "For classic tea and tea with milk" },
      { flavour: "Green", note: "For hot tea and iced tea" },
    ],
    pack: { size: "100 sachets of 1 g", noun: "pack" },
    plainPack: true,
    steps: [{ picture: "water", value: "250 to 300 ml", text: "Hot water" }, { picture: "base", value: "1 sachet", text: "1 g, already measured" }, { picture: "stir", value: "Stir", text: "Until it dissolves. Serve hot or pour over ice" }],
    recipes: [],
    questions: [
      { q: "Are these tea bags?", a: "No. It is instant tea powder in 1 g sachets: pour water and stir, with nothing to steep or throw away. One sachet does the job of one tea bag." },
      { q: "Can I use it for iced tea?", a: "Yes. It also dissolves in cold water, so it works for iced tea and jugs." },
      { q: "Can I make tea with milk?", a: "Yes. Dissolve the sachet in a little hot water, then add steamed milk." },
      { q: "Is there sugar inside?", a: "No. Add sugar, honey or syrup to taste." },
    ],
  },

  garnish: {
    deep: "#c7a77a", glow: "#ecdcc4",
    heroAlt: "The Base freeze-dried strawberry cubes and a layered drink with whipped cream",
    lead: "Freeze-dried fruit cubes. Sprinkle on top and serve.",
    time: "10 sec",
    facts: [["Ready in 10 seconds", "No washing, no slicing"], ["Any drink", "Shakes, frappes, matcha, iced tea"], ["Real fruit", "Colour and taste from the fruit"], ["18 months shelf life", "No preservatives"]],
    featured: [
      { flavour: "Strawberry Cubes", label: "Strawberry", note: "For shakes, matcha and chocolate" },
      { flavour: "Mango Cubes", label: "Mango", note: "For iced tea and coconut drinks" },
    ],
    pack: { size: "100 g pouch", noun: "pouch" },
    portion: "drink",
    // One or two grams, so there is no single price for a drink.
    cupPrice: false,
    numbers: [["50 to 100", "drinks from a pouch"], ["1 to 2 g", "on one drink"], ["18 months", "shelf life"]],
    plainPack: true,
    howTo: "How to finish one drink",
    steps: [{ picture: "blend", value: "Your drink", text: "Make it as usual" }, { picture: "base", value: "1 to 2 g cubes", text: "On foam, cream or ice" }],
    recipes: [],
    questions: [
      { q: "Will the cubes sink or dissolve?", a: "They sit on foam, cream and ice long enough to serve. In hot liquid they soften and release flavour." },
      { q: "How do I store an open pouch?", a: "Close it tightly right after use and keep it dry. Moisture softens the cubes." },
      { q: "What are the cubes made of?", a: "Real fruit, freeze-dried and cut into small cubes." },
    ],
  },

  vending: {
    deep: "#7b6a5a", glow: "#b8a897", dark: true,
    heroAlt: "The Base Vending, 500 g pouch, and a glass of milky coffee drink with mint",
    lead: "Drink bases for vending machines. The same cup from every machine.",
    time: "30 sec",
    facts: [["Ready in 30 seconds", "Hot water is all it needs"], ["Flows freely", "Does not clump in the hopper"], ["No stirring", "Dissolves at 1 to 10 with water"], SHELF],
    featured: [
      { flavour: "Chocolate", note: "The classic for any location" },
      { flavour: "Chocolate No Added Sugar", label: "No Added Sugar", note: "Chocolate without added sugar" },
    ],
    howTo: "One cup from the machine",
    steps: [{ picture: "base", value: "20 g base", text: "The machine doses it from the hopper" }, { picture: "water", value: "200 ml water", text: "Hot. Makes one 8\u00a0oz cup" }],
    recipes: [],
    questions: [
      { q: "Will it work in our machine?", a: "The powder flows freely through hoppers and dosing augers. Tell us the model and we will help you set the dose." },
      { q: "Does it dissolve without lumps?", a: "Yes, in hot water straight from the machine, without stirring." },
      { q: "Can you make a flavour for our machines?", a: "Yes. Our lab in Dubai develops flavours and adapts the dose to your machine." },
    ],
  },
  // Bottles and tins without a Figma frame of their own: the same page design, colours taken from the packs.
  puree: {
    deep: "#d9788a",
    glow: "#f1b6c0",
    heroAlt: "Three bottles of The Base fruit purée: raspberry, mango and blueberry",
    lead: "Seven fruit purées for smoothies, lemonades, iced teas, cocktails and desserts.",
    time: "10 sec",
    facts: [
      ["Pour and serve", "No fruit to wash, peel or blend"],
      ["Cold drinks and desserts", "Smoothies, lemonades, cocktails"],
      ["Real fruit", "Fruit pulp and natural colour"],
      ["950 ml bottle", "31 to 47 drinks"],
    ],
    featured: [
      { flavour: "Mango", note: "For smoothies and shakes" },
      { flavour: "Passion fruit", note: "For lemonades and iced tea" },
    ],
    pack: { size: "950 ml bottle", noun: "bottle" },
    portion: "drink",
    cupPrice: false,
    numbers: [["31 to 47", "drinks from a bottle"], ["20 to 30 ml", "for one drink"], ["7", "flavours"]],
    plainPack: true,
    howTo: "How to use the purée",
    steps: [
      { picture: "stir", value: "Shake the bottle", text: "Shake well before use" },
      { picture: "blend", value: "30 ml for a smoothie", text: "Blend with ice and milk or yogurt" },
      { picture: "sparkling", value: "20 to 30 ml for a lemonade", text: "Pour into the glass, add ice and top up" },
    ],
    recipes: [],
    questions: [
      { q: "Where can I find the ingredients?", a: "Ask us for the specification of your flavour. It lists the ingredients and the allergens." },
      { q: "Can you make a purée under our brand?", a: "Yes. Private label and custom flavours are available through our R&D team." },
    ],
    onRequest: true,
    storage: "Follow the storage instructions on the bottle. The specification of your flavour says how to keep it before and after opening.",
    outside: true,
  },
  sauce: {
    deep: "#c98a4b",
    glow: "#ecc594",
    heroAlt: "Three bottles of The Base sauce: salted caramel, chocolate and white chocolate",
    lead: "Salted caramel, chocolate and white chocolate sauces for coffee, cold drinks and desserts.",
    time: "10 sec",
    facts: [
      ["1.89 L squeeze bottle", "Three flavours"],
      ["Hot and cold", "Dissolves in both"],
      ["Flavour and garnish", "In the cup and on the glass"],
      ["Coffee and desserts", "Frappes, milkshakes, ice cream"],
    ],
    featured: [
      { flavour: "Salted Caramel", note: "For coffee, frappes and desserts" },
      { flavour: "Chocolate", note: "The sauce in our Bonbon Frappe" },
    ],
    pack: { size: "1.89 L bottle", noun: "bottle" },
    portion: "drink",
    cupPrice: false,
    numbers: [["1.89 L", "squeeze bottle"], ["From 10 g", "in a 12 oz coffee drink"], ["3", "flavours"]],
    plainPack: true,
    howTo: "How to use the sauce",
    steps: [
      { picture: "espresso", value: "Hot: 10 g in the cup", text: "Pour the espresso on the sauce and stir, then add the milk" },
      { picture: "ice", value: "Cold: lines on the glass", text: "Draw inside the glass, then add ice and the drink" },
      { picture: "blend", value: "Frappe or milkshake", text: "Put the sauce into the blender with the milk" },
    ],
    recipes: [],
    questions: [
      { q: "Can I use it in cold drinks?", a: "Yes. The sauce mixes into cold milk and blends evenly in frappes and milkshakes." },
      { q: "Can you make a sauce under our brand?", a: "Yes. Private label and custom flavours are available through our R&D team." },
    ],
    onRequest: true,
    storage: "Follow the storage instructions on the bottle. The specification of your flavour says how to keep it before and after opening.",
    outside: true,
  },
  "colour-collection": {
    deep: "#3f55c4",
    glow: "#8ea0f0",
    dark: true,
    heroAlt: "Three tins of The Base pure powder: matcha, ube and dragon fruit",
    lead: "Five natural powders in 100 g tins. One ingredient in every tin, nothing added.",
    time: "30 sec",
    facts: [
      ["Whisk and pour", "Powder, a little water, then milk"],
      ["Hot or iced", "Milk, water or lemonade"],
      ["One ingredient", "No sugar, colours or flavourings"],
      ["100 g tin", "Keep dry, below 25 °C"],
    ],
    featured: [
      { flavour: "Matcha", note: "Pure matcha tea, without sugar" },
      { flavour: "Ube", note: "Violet colour, sweet and earthy taste" },
    ],
    pack: { size: "100 g tin", noun: "tin" },
    portion: "drink",
    cupPrice: false,
    numbers: [["100 g", "in a tin"], ["2 to 5 g", "for one drink"], ["0 g", "added sugar"]],
    plainPack: true,
    howTo: "How to prepare a pure powder",
    steps: [
      { picture: "base", value: "2 to 5 g of powder", text: "The dose of each powder is on its page" },
      { picture: "water", value: "30 ml of water", text: "Hot or cold" },
      { picture: "stir", value: "Whisk", text: "Until smooth, no lumps" },
      { picture: "milk", value: "200 ml", text: "Milk or lemonade, over ice or hot" },
    ],
    recipes: [
      { name: "Iced Matcha Latte", serve: "Iced", rows: [["Pure matcha", "2 g"], ["Water at 80 °C", "30 ml"], ["Milk", "200 ml"]], method: "Whisk the powder in the water, pour over ice and milk." },
      { name: "Hojicha Latte", serve: "Hot", rows: [["Pure hojicha", "2 g"], ["Hot water", "30 ml"], ["Steamed milk", "200 ml"]], method: "Whisk the powder in the water, top with the milk." },
      { name: "Blue Hour Lemonade", serve: "Iced", rows: [["Butterfly pea", "2 g"], ["Cold water", "60 ml"], ["Lemonade", "To the top"]], method: "Mix the powder with the water, pour over ice and lemonade." },
    ],
    questions: [
      { q: "What is in the tin?", a: "One ingredient: the plant or fruit powder itself. No sugar, colours or flavourings added." },
      { q: "Does the colour hold in milk and over ice?", a: "Yes. The colour holds in milk, water and over ice. Butterfly Pea turns violet when citrus is added." },
      { q: "Can you build a colour menu with us?", a: "Yes. Our lab in Dubai develops signature drinks with these powders for your menu and trains your baristas." },
    ],
    onRequest: true,
    storage: "Close the lid tightly and keep the tin dry, away from light, below 25 °C.",
  },
};
