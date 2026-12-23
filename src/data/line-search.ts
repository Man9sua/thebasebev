// Words people in the UAE type into Google (Ubersuggest, December 2026). English pages only.
// Facts come from the lab specifications, the product files and the barista standard.
type Link = readonly [href: string, label: string];
type Cells = readonly [label: string, ...cells: string[]];
export type LineSearch = {
  intro: { title: string; text: string };
  flavours: string;
  prepare: string;
  recipes?: string;
  // Columns may point at a product; the header then links to it.
  guide?: { title: string; text: string; columns: readonly { name: string; flavour?: string }[]; rows: readonly Cells[] };
  blocks: readonly { title: string; text: string; links: readonly Link[] }[];
  questions: readonly { q: string; a: string }[];
};

export const LINE_SEARCH: Readonly<Record<string, LineSearch>> = {
  chocolate: {
    intro: { title: "Hot chocolate powder for cafés and hotels", text: "Our chocolate powder is made for drinks, in our own factory in the UAE. Weigh one dose, steam it with milk and the cup is ready in 40 seconds. The same pack makes hot chocolate, iced chocolate and a mocha." },
    flavours: "Choose your chocolate powder",
    prepare: "How to make hot chocolate with our powder",
    guide: {
      title: "Chocolate Classic or No Added Sugar",
      text: "Both are chocolate powders for drinks. They are not made for baking.",
      columns: [{ flavour: "Hot Chocolate", name: "Hot Chocolate Classic" }, { flavour: "Hot Chocolate No Sugar", name: "No Added Sugar" }],
      rows: [
        ["Inside", "Cocoa powder, sugar, maltodextrin, flavourings, stabiliser", "Cocoa powder and maltodextrin"],
        ["Taste", "Medium sweet. Add only milk", "Cocoa without sweetness. Add any syrup or serve as it is"],
        ["Dose", "35 g and 200 ml of milk", "35 g and 200 ml of milk"],
        ["Cups from 500 g", "14", "14"],
      ],
    },
    blocks: [
      { title: "Hot, iced and with plant milk", text: "For a hot cup steam 35 g of powder with 200 ml of milk to 65 °C. For an iced chocolate shake 45 g with 200 ml of cold milk and pour it over 100 g of ice: ice makes the drink weaker, so the dose is bigger. Oat and almond milk steam well with the same dose as dairy milk. For a mocha add an espresso.",
        links: [["/blog/iced-chocolate-shaken-builds-for-cafes", "Iced chocolate recipes"], ["/blog/strawberry-hot-chocolate-recipe", "Strawberry hot chocolate recipe"], ["/blog/orange-hot-chocolate-recipe", "Orange hot chocolate recipe"]] },
      { title: "Hot chocolate powder for vending machines", text: "We make two chocolate powders for machines. Vending Chocolate already has milk powder and sugar inside. Vending Chocolate No Added Sugar is cocoa powder and maltodextrin. The machine adds only hot water: 20 g of powder and 200 ml of water make one 8 oz cup, so a 500 g pack gives 25 cups. The powder flows freely from the hopper and dissolves without stirring. Send us the model of your machine and we will help you set the dose.",
        links: [["/vending", "Powders for vending machines"]] },
    ],
    questions: [
      { q: "What is the difference between cocoa powder and hot chocolate powder?", a: "Cocoa powder is bitter and needs sugar. Hot chocolate powder, also called hot cocoa powder, is a ready mix. Our Classic has cocoa powder and sugar inside, so you add only milk." },
      { q: "Is there a sugar free hot chocolate powder?", a: "Take No Added Sugar. It is cocoa powder and maltodextrin, without sugar and without sweeteners. Milk has its own sugar, so a cup made with milk is not fully sugar free." },
      { q: "How much chocolate powder do I need for one cup?", a: "35 g for 200 ml of milk, one 8 oz cup. For an iced chocolate take 45 g. One 500 g pack makes 14 hot cups." },
      { q: "Is there milk in the chocolate powder?", a: "Classic and No Added Sugar have no milk in the recipe, but may contain traces of milk. You can mix them with dairy or plant milk. Check the specification of other flavours." },
    ],
  },

  matcha: {
    intro: { title: "Matcha powder for cafés in Dubai", text: "We supply matcha powder in Dubai and across the UAE in two forms. Pure matcha tea is for a barista who builds the drink. Matcha latte powder is for a fast bar: one dose, milk and the cup is ready in 30 seconds." },
    flavours: "Choose your matcha powder",
    prepare: "How to make a matcha latte",
    guide: {
      title: "Matcha dose per cup",
      text: "Pure matcha is only tea. The latte powder already has matcha, creamer and sugar.",
      columns: [{ flavour: "Pure", name: "Pure matcha powder" }, { flavour: "Classic", name: "Matcha latte powder" }],
      rows: [
        ["Hot, 8 oz", "3 g, 40 ml of water at 70 °C, 170 ml of milk", "20 g and 200 ml of milk"],
        ["Iced, 12 oz", "4 g, 40 ml of water at 70 °C, 210 ml of milk, 80 g of ice", "30 g, 230 ml of milk, 100 g of ice"],
        ["Hot cups from 500 g", "166", "25"],
        ["Taste", "Matcha without sugar. You choose the sweetness", "Ready sweet latte"],
        ["Milk", "No milk in the recipe, may contain traces", "Contains milk protein"],
      ],
    },
    blocks: [
      { title: "Pure powders in 100 g tins", text: "For a small bar or a retail shelf there are pure powders in 100 g tins: matcha, hojicha, ube, butterfly pea and dragon fruit. There is one ingredient in each tin and nothing is added. Take 2 g for a drink, so one tin makes 50. Whisk the powder with a little water first, then add milk, lemonade or ice.",
        links: [["/colour-collection", "Pure powders in tins"], ["/blog/pure-matcha-powder-vs-matcha-base-cafes", "Pure powder or matcha base"]] },
      { title: "Pink matcha and ube", text: "Pink and Purple Yum Ube are latte powders for guests who choose a drink by its colour. Pink takes its colour from dragon fruit extract and beetroot powder. Ube is made with purple yam. There is no green tea in these two. The dose is the same as for the Classic: 20 g and 200 ml of milk, hot or over ice. For a layered iced drink pour the milk first and the green matcha on top.",
        links: [["/blog/ube-latte-explained-for-cafe-owners", "Ube latte recipe"], ["/blog/flavoured-matcha-iced-drinks-for-cafes", "Flavoured iced matcha recipes"], ["/blog/layered-iced-matcha-latte-cafes", "Layered iced matcha latte"]] },
    ],
    questions: [
      { q: "What is the difference between matcha powder and matcha latte powder?", a: "Matcha powder is only ground green tea. Matcha latte powder has matcha together with creamer and sugar, so you add only milk." },
      { q: "Which matcha powder is best for a latte in a café?", a: "For speed and the same taste on every shift take the latte powder. If your guests know matcha and choose their own sweetness, take Matcha Pure. Many bars keep both. We send free samples of each." },
      { q: "Is your matcha powder halal?", a: "Yes. Our factory is Halal certified. We send a current copy of the certificate on request." },
    ],
  },

  "iced-tea": {
    intro: { title: "Iced tea powder for cafés and hotels", text: "Powder iced tea dissolves in cold water in 30 seconds. There is no brewing, no tea leaves to throw away and no jug that goes flat by the evening. Iced tea lemon and iced tea peach are the first two flavours to try." },
    flavours: "Choose your iced tea powder",
    prepare: "How to make iced tea from powder",
    guide: {
      title: "Tea powder for iced tea: dose for a cup and a jug",
      text: "The proportion is always the same, so you can count any volume.",
      columns: [{ name: "One 12 oz cup" }, { name: "Jug, 500 ml of water" }],
      rows: [["Iced tea powder", "20 g", "67 g"], ["Cold water", "150 ml", "500 ml"], ["Ice", "150 g", "500 g"]],
    },
    blocks: [
      { title: "Tea powder with sugar or without", text: "This iced tea powder already has black tea, sugar and flavour inside, so the drink is ready after water and ice. If you need tea powder without sugar, take our instant tea in 1 g sachets: black, green or jasmine. It dissolves in cold water too, and the guest adds sugar or honey.",
        links: [["/tea", "Instant tea powder in sachets"], ["/blog/cafe-mocktails-mojito-iced-tea-builds", "Iced tea and mojito recipes"]] },
    ],
    questions: [{ q: "How much iced tea powder do I need for one cup?", a: "20 g for 150 ml of cold water and 150 g of ice. One 500 g pack makes 25 cups." }],
  },

  milkshake: {
    intro: { title: "Milk shakes in 30 seconds", text: "Thick milk shakes without ice cream and without a freezer. Blend 30 g of powder with milk and ice for 30 seconds. Vanilla takes any purée or sauce, and fruit flavours need only milk and ice." },
    flavours: "Choose your milkshake powder",
    prepare: "How to make a milkshake from powder",
    recipes: "Three milkshake recipes",
    blocks: [
      { title: "Milk shakes with your own fruit", text: "One pack of Vanilla can hold a whole milkshake menu. Add 60 g of banana purée for a banana milkshake, or 20 g of pistachio sauce for a pistachio one. Milk, powder and ice stay the same: 200 ml, 30 g and 100 g. The barista remembers one dose, and the shelf stays short.",
        links: [["/blog/milkshake-recipes-for-cafes-2027-trends", "More milkshake recipes"], ["/puree", "Fruit purées"], ["/sauce", "Chocolate and caramel sauces"]] },
    ],
    questions: [{ q: "How much milkshake powder do I need for one cup?", a: "30 g for 200 ml of milk and 100 g of ice, one 12 oz cup. Blend for 30 seconds." }],
  },

  "chai-latte": {
    intro: { title: "Karak tea powder for cafés in the UAE", text: "Karak tea powder has black tea, cardamom and milk inside. Steam it with milk or stir it into hot water, and a cup is ready in 30 seconds without a pot on the stove. Masala chai is made in the same way." },
    flavours: "Choose karak or masala chai",
    prepare: "How to make karak tea from powder",
    guide: {
      title: "Karak tea or masala chai",
      text: "The base is the same black tea with milk. The spices are different.",
      columns: [{ flavour: "Karak", name: "Karak" }, { flavour: "Masala", name: "Masala chai" }],
      rows: [["Spices", "Cardamom", "Cardamom, ginger, cinnamon and cloves"], ["With milk", "25 g and 150 ml of milk", "25 g and 150 ml of milk"], ["With water", "25 g and 150 ml of hot water", "25 g and 150 ml of hot water"], ["Cups from 500 g", "20", "20"]],
    },
    blocks: [
      { title: "Iced karak, dirty chai and vending", text: "The same powder works over ice: shake 25 g with 150 ml of cold milk and pour it over 100 g of ice. Add 20 ml of espresso and it is a dirty chai. For machines there is a separate Vending Karak, which needs only hot water.",
        links: [["/blog/karak-vs-masala-chai-for-cafes", "Karak and masala chai recipes"], ["/blog/iced-karak-chai-signature-builds-cafes", "Iced karak chai recipes"], ["/blog/dirty-chai-dirty-matcha-cafe-builds", "Dirty chai recipe"], ["/vending", "Karak for vending machines"]] },
    ],
    questions: [{ q: "How much karak tea powder do I need for one cup?", a: "25 g for 150 ml of milk or hot water, one 8 oz cup. One 500 g pack makes 20 cups." }],
  },

  vending: {
    intro: { title: "Hot chocolate and tea for vending machines", text: "Drink powders for machines that dose from a hopper. The machine adds only hot water: 20 g of powder and 200 ml of water for one 8 oz cup. A 500 g pack makes 25 cups." },
    flavours: "Choose your vending powder",
    prepare: "One cup from the machine",
    guide: {
      title: "What is in each vending powder",
      text: "The dose is the same for all of them: 20 g and 200 ml of hot water.",
      columns: [{ name: "Inside" }, { name: "Milk" }],
      rows: [
        ["Chocolate", "Milk powder, sugar, creamer, cocoa powder", "Contains milk"],
        ["Chocolate No Added Sugar", "Cocoa powder and maltodextrin", "May contain traces"],
        ["Karak", "Milk powder, sugar, black tea, cardamom", "Contains milk"],
        ["Banana Ice Cream Salted Caramel", "Milk powder, sugar, creamer, coffee powder, salt", "Contains milk"],
      ],
    },
    blocks: [
      { title: "How many packs a machine needs", text: "Divide the cups by 25. A machine that sells 50 cups a day uses 2 packs a day, about 60 packs a month, or 3 cartons of 20. The closed pack keeps for 18 months below 25 °C, so you can store a month of powder without a fridge. Keep the hopper dry and close the pack after filling.",
        links: [["/blog/vending-drink-powder-what-to-check", "What to check before you buy vending powder"], ["/request-samples", "Get free samples for your machine"]] },
      { title: "Set the dose with us", text: "Machines are different: the size of the hopper, the speed of the auger and the temperature of the water change the cup. Tell us the model and the size of the cup. We send a free sample, you run ten cups, and we help you correct the grams. If a drink needs another taste or thickness, our lab in Dubai can change the recipe for you.",
        links: [["/rnd", "Drink development lab"], ["/chocolate", "Hot chocolate powder for baristas"], ["/chai-latte", "Karak tea powder for baristas"]] },
    ],
    questions: [{ q: "Do you have coffee for vending machines?", a: "We do not sell instant coffee for machines. We make hot chocolate, tea and milk drinks that stand next to coffee in the same machine. One flavour, Banana Ice Cream Salted Caramel, has coffee inside." }],
  },

  "sugar-syrup": {
    intro: { title: "Sugar syrup for cafés, in powder", text: "This is a flavoured sugar syrup in dry form for coffee, tea and cold drinks. Take 5 g for a drink instead of a pump from a bottle. A 500 g pack is enough for 100 drinks and does not leak or break." },
    flavours: "Choose your syrup flavour",
    prepare: "How to flavour one drink",
    guide: {
      title: "Syrup dose per drink",
      text: "For a 6 oz cup with 150 ml of milk.",
      columns: [{ name: "One drink" }, { name: "Ten drinks" }],
      rows: [["Syrup powder", "5 g", "50 g"], ["Sugar", "4 g", "40 g"], ["Energy", "17 kcal", "170 kcal"]],
    },
    blocks: [
      { title: "Powder or a bottle", text: "A bottle of syrup is mostly water and sugar, and you pay to ship it. Powder is lighter, needs no pump and leaves no sticky ring on the counter. A bottle is still easier for a guest who pours the syrup himself. For the bar, weigh or scoop 5 g into the pitcher before you steam the milk.",
        links: [["/blog/powder-premix-vs-syrup-for-cafes", "Powder or syrup for a café"], ["/sugar-free", "Flavour without sugar"], ["/sauce", "Chocolate and caramel sauces"]] },
    ],
    questions: [{ q: "How much syrup powder do I need for one coffee?", a: "5 g for a 6 oz cup with 150 ml of milk. Taste it with your espresso and correct the dose for a bigger cup." }],
  },

  tea: {
    intro: { title: "Instant tea powder for cafés and hotels", text: "Real tea in powder, one gram in each sachet. Pour water, stir and serve. There is no sugar inside, no tea bag to throw away and nothing to weigh." },
    flavours: "Black, green or jasmine",
    prepare: "How to make tea from powder",
    guide: {
      title: "How many sachets to take",
      text: "One sachet is for 250 to 300 ml of water.",
      columns: [{ name: "Water" }, { name: "Sachets" }],
      rows: [["Cup", "250 to 300 ml", "1"], ["Teapot", "500 to 600 ml", "2"], ["Jug", "1 litre", "4"]],
    },
    blocks: [
      { title: "Hot tea, iced tea and tea with milk", text: "The powder dissolves in hot and in cold water, so one box covers hot tea, iced tea and jugs for a breakfast buffet. For tea with milk dissolve the sachet in a little hot water and add steamed milk. If you want a sweet flavoured iced tea, take our iced tea powder with lemon or peach.",
        links: [["/iced-tea", "Iced tea powder"], ["/chai-latte", "Karak tea powder"]] },
    ],
    questions: [{ q: "Is tea powder the same as a tea bag?", a: "No. A tea bag has leaves and needs a few minutes. Tea powder is brewed tea that has been dried, so it dissolves in seconds and nothing is left in the cup." }],
  },
};
