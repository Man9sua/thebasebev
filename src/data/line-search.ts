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
    intro: { title: "A cup in 40 seconds, made for drinks", text: "Our chocolate powder is made for drinks, in our own factory in the UAE. Weigh one dose, steam it with milk and the cup is ready in 40 seconds. The same pack makes hot chocolate, iced chocolate and a mocha. For your own recipes we also supply raw cocoa powder in bags on request." },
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
      { title: "Hot, iced and with plant milk", text: "For a hot cup steam 35 g of powder with 200 ml of milk to 65 °C. For an iced chocolate shake 45 g with 200 ml of cold milk and pour it over 100 g of ice: ice makes the drink weaker, so the dose is bigger. Oat and almond milk steam well with the same dose as dairy milk. For a mocha add an espresso.",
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
    intro: { title: "Two kinds of matcha", text: "Pure matcha is tea only: the barista builds the drink and sets the sweetness. Matcha latte powder already has creamer and sugar: 20 g and milk, ready in 30 seconds." },
    flavours: "Choose your matcha powder",
    prepare: "How to make a matcha latte",
    guide: {
      title: "Matcha dose per cup",
      text: "Pure matcha is only tea. The latte powder already has matcha, creamer and sugar.",
      columns: [{ flavour: "Pure", name: "Pure matcha powder" }, { flavour: "Classic", name: "Matcha latte powder" }],
      rows: [
        ["Hot, 8 oz", "3 g, 40 ml of water at 70 °C, 170 ml of milk", "20 g and 200 ml of milk"],
        ["Iced, 12 oz", "4 g, 40 ml of water at 70 °C, 210 ml of milk, 80 g of ice", "30 g, 230 ml of milk, 100 g of ice"],
        ["Hot cups from 500 g", "166", "25"],
        ["Taste", "Matcha without sugar. You choose the sweetness", "Ready sweet latte"],
        ["Milk", "No milk in the recipe, may contain traces", "Contains milk protein"],
      ],
    },
    blocks: [
      { title: "Pure powders in 100 g tins", text: "For a small bar or a retail shelf there are pure powders in 100 g tins: matcha, hojicha, ube, butterfly pea and dragon fruit. There is one ingredient in each tin and nothing is added. Take 2 g for a drink, so one tin makes 50. Whisk the powder with a little water first, then add milk, lemonade or ice.",
        links: [["/pure-powders", "Pure powders in tins"], ["/blog/pure-matcha-powder-vs-matcha-base-cafes", "Pure powder or matcha base"]] },
      { title: "Pink matcha and ube", text: "Pink and Purple Yum Ube are for guests who pick a drink by its colour. Pink is coloured with dragon fruit and beetroot, Ube with purple yam. Neither has green tea. Dose as for Classic: 20 g and 200 ml of milk.",
        links: [["/blog/ube-latte-explained-for-cafe-owners", "Ube latte recipe"], ["/blog/flavoured-matcha-iced-drinks-for-cafes", "Flavoured iced matcha recipes"], ["/blog/layered-iced-matcha-latte-cafes", "Layered iced matcha latte"]] },
    ],
    questions: [
      { q: "What is the difference between matcha powder and matcha latte powder?", a: "Matcha powder is only ground green tea. Matcha latte powder has matcha together with creamer and sugar, so you add only milk." },
      { q: "Which matcha powder is best for a latte in a café?", a: "For speed and the same taste on every shift take the latte powder. If your guests know matcha and choose their own sweetness, take Matcha Pure. Many bars keep both. We send free samples of each." },
      { q: "Is your matcha powder halal?", a: "Yes. Our factory is Halal certified. We send a current copy of the certificate on request." },
      { q: "Do you sell matcha powder wholesale in the UAE?", a: "Yes. Matcha Pure is AED 187.86 for 500 g with VAT, about AED 376 a kg, and you can order from one pack. Distributors buy at their own price with a margin of up to 40%. Delivery in the UAE is next day, free from AED 200." },
      { q: "How much does one matcha latte cost to make?", a: "Matcha Pure takes 3 g a cup, so one 500 g pack makes 166 cups at about AED 1.13 of matcha each. Matcha latte powder takes 20 g, 25 cups a pack, about AED 1.87 a cup with creamer and sugar inside. Add the cost of your milk and cup." },
    ],
  },

  "iced-tea": {
    intro: { title: "Ice tea powder, no brewing", text: "Cold tea drinks for cafés in the UAE without brewing: powder iced tea dissolves in cold water in 30 seconds. There is no brewing, no tea leaves to throw away and no jug that goes flat by the evening. Iced tea lemon and iced tea peach are the first two flavours to try." },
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
    questions: [{ q: "How much iced tea powder do I need for one cup?", a: "20 g for 150 ml of cold water and 150 g of ice. One 500 g pack makes 25 cups." }, { q: "How much does one iced tea cost to make?", a: "AED 1.12 to 1.36 of powder a cup, ex VAT: a 500 g pack is AED 28 to 34 and makes 25 cups of 12 oz. Water and ice are the rest, so the cup is close to the powder cost." }],
  },

  milkshake: {
    intro: { title: "Milk shakes in 30 seconds", text: "Thick milk shakes without ice cream and without a freezer. Blend 30 g of powder with milk and ice for 30 seconds. Vanilla takes any purée or sauce, and fruit flavours need only milk and ice." },
    flavours: "Milkshake powder flavours",
    prepare: "How to make a milkshake from powder",
    recipes: "Milkshake recipes",
    blocks: [
      { title: "Milk shakes with your own fruit", text: "One pack of Vanilla can hold a whole milkshake menu. Add 60 g of banana purée for a banana milkshake, or 20 g of pistachio sauce for a pistachio one. Milk, powder and ice stay the same: 200 ml, 30 g and 100 g. The barista remembers one dose, and the shelf stays short.",
        links: [["/blog/milkshake-recipes-for-cafes-2027-trends", "More milkshake recipes"], ["/puree", "Fruit purées"], ["/sauce", "Chocolate and caramel sauces"]] },
    ],
    questions: [{ q: "What is a shake base?", a: "A powdered milkshake mix that makes a milkshake without ice cream: blend 30 g with 200 ml of cold milk and 100 g of ice for 30 seconds. The flavour, sweetness and thickness are already in the powder." }, { q: "How much milkshake powder do I need for one cup?", a: "30 g for 200 ml of milk and 100 g of ice, one 12 oz cup. Blend for 30 seconds." }, { q: "How much does one milkshake cost to make?", a: "From about AED 1.70 of powder a cup, ex VAT: most 500 g packs are AED 27 to 32 and make 16 cups at 30 g. Milk, ice and the cup come on top." }],
  },

  "chai-latte": {
    intro: { title: "Karak in 30 seconds", text: "Karak tea powder has black tea, cardamom and milk inside. Steam it with milk or stir it into hot water, and a cup is ready in 30 seconds without a pot on the stove. Masala chai is made in the same way." },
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
    questions: [{ q: "How much karak tea powder do I need for one cup?", a: "25 g for 150 ml of milk or hot water, one 8 oz cup. One 500 g pack makes 20 cups." }, { q: "How much does one karak cup cost to make?", a: "From AED 1.70 of powder a cup, ex VAT: a 500 g pack is AED 34 to 49 and makes 20 cups. Milk and the cup come on top; with hot water instead of milk you pay for the powder only." },
      { q: "Do you sell karak and chai powder wholesale?", a: "Yes. Cafés order from one 500 g pack, with no minimum on catalogue flavours. Distributors and chains get volume prices: send us the flavours and the monthly kilos." }],
  },

  vending: {
    intro: { title: "25 cups from a 500 g pack", text: "Drink powders for machines that dose from a hopper. The machine adds only hot water: 20 g of powder and 200 ml of water for one 8 oz cup. A 500 g pack makes 25 cups." },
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
      { title: "How many packs a machine needs", text: "Divide the cups by 25. A machine that sells 50 cups a day uses 2 packs a day, about 60 packs a month, or 3 cartons of 20. The closed pack keeps for 18 months below 25 °C, so you can store a month of powder without a fridge. Keep the hopper dry and close the pack after filling.",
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
    intro: { title: "Real tea in a 1 g sachet", text: "Tea drinks for cafés and hotels in the UAE from real tea in powder, one gram in each sachet. Pour water, stir and serve. There is no sugar inside, no tea bag to throw away and nothing to weigh." },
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

  "raf-coffee": {
    intro: { title: "Raf coffee without fresh cream", text: "Raf is an espresso steamed together with cream and vanilla sugar. Our raf powder replaces the cream and the sugar, so you need only milk and coffee. The base has no coffee inside: the barista adds a fresh espresso to every cup." },
    flavours: "Choose your raf coffee flavour",
    prepare: "How to make raf coffee with the base",
    recipes: "Three raf coffee recipes",
    guide: {
      title: "Raf coffee dose, hot and iced",
      text: "Ice makes the drink weaker, so the iced cup takes more powder.",
      columns: [{ name: "Hot, 8 oz" }, { name: "Iced, 12 oz" }],
      rows: [["Raf powder", "20 g", "30 g"], ["Milk", "200 ml", "250 ml"], ["Espresso", "20 ml", "20 ml"], ["Ice", "None", "150 g"], ["Cups from 500 g", "25", "16"]],
    },
    blocks: [
      { title: "Raf or cream latte", text: "Both take 20 g of powder, 200 ml of milk and an espresso. The order is different. For a raf you steam everything together, so the coffee becomes part of the foam and the drink is silky. For a cream latte you froth the milk with the base and pour the espresso in, so the layers stay. Take raf if guests ask for it by name, and cream latte if your bar already works with latte.",
        links: [["/blog/what-is-raf-coffee-cafe-guide", "What raf coffee is"], ["/cream-latte", "Cream latte powder"], ["/glossary/raf-coffee", "Raf coffee in the glossary"]] },
    ],
    questions: [{ q: "Is there coffee in the raf powder?", a: "No. Add 20 ml of your own espresso to each cup. Without espresso the same powder makes a sweet hot milk drink." }, { q: "How much does one raf cost to make?", a: "AED 1.16 to 1.36 of powder a cup, ex VAT: a 500 g pack is AED 29 to 34 and makes 25 cups at 20 g. Add your espresso, 200 ml of milk and the cup." }],
  },

  "cream-latte": {
    intro: { title: "The body of cream without fresh cream", text: "One powder gives a latte the body of cream and a dessert flavour. Mix 20 g into 200 ml of milk, froth it and add an espresso. There is no fresh cream to keep cold and no opened carton to throw away in the evening." },
    flavours: "Choose your cream latte flavour",
    prepare: "How to make a cream latte",
    guide: {
      title: "What the powder replaces at the bar",
      text: "For one 8 oz cup with 20 ml of espresso.",
      columns: [{ name: "With the powder" }, { name: "With cream and syrup" }],
      rows: [["You weigh or pour", "20 g of powder and milk", "Cream, syrup and milk"], ["Kept in the fridge", "Milk", "Milk and opened cream"], ["Shelf life", "18 months, closed pack", "As on the cream carton"], ["Flavours on the shelf", "One pack for each", "One bottle for each"]],
    },
    blocks: [
      { title: "When cream latte is not the best choice", text: "The powder already has sugar and flavour inside, so the drink is medium sweet from the start. For guests who drink a plain latte leave it out. If you need flavour without sugar, take a 1 g sachet instead. The base also contains milk protein, so it does not suit a guest with a milk allergy, even in a cup with oat milk.",
        links: [["/sugar-free", "Sugar free flavour sachets"], ["/raf-coffee", "Raf coffee base"], ["/blog/powder-premix-vs-syrup-for-cafes", "Powder or syrup for a café"]] },
    ],
    questions: [{ q: "How much cream latte powder do I need for one cup?", a: "20 g for 200 ml of milk and 20 ml of espresso, one 8 oz cup. One 500 g pack makes 25 cups." }],
  },

  frappe: {
    intro: { title: "A frappe that does not separate", text: "The powder holds milk, coffee and ice together, so a frappe does not separate in the heat. Blend 35 g with milk, espresso and ice for 30 seconds. Any standard blender is enough." },
    flavours: "Choose your frappe powder",
    prepare: "How to make a frappe",
    recipes: "Three frappe recipes",
    guide: {
      title: "Frappe or milkshake powder",
      text: "Both are blended with ice. Frappe is a coffee drink, milkshake is not.",
      columns: [{ name: "Frappe" }, { name: "Milkshake" }],
      rows: [["Powder", "35 g", "30 g"], ["Milk", "200 ml", "200 ml"], ["Ice", "150 g", "100 g"], ["Espresso", "30 ml", "None"], ["Cup", "14 oz", "12 oz"], ["Cups from 500 g", "14", "16"]],
    },
    blocks: [
      { title: "Cold coffee without a coffee machine", text: "The Coffee flavour has instant coffee inside, so a kiosk or a pool bar can sell a cold coffee frappe with a blender and a freezer for ice. With a machine at hand add 30 ml of espresso for a stronger cup. The other flavours have no coffee inside. Vanilla is the one to start with: it takes any syrup, sauce or purée you already have.",
        links: [["/blog/frappe-cost-per-cup-base-vs-scratch", "Frappe cost per cup"], ["/blog/tiramisu-frappe-dessert-builds-cafes", "Tiramisu frappe recipe"], ["/milkshake", "Milkshake powder"]] },
    ],
    questions: [{ q: "How much frappe powder do I need for one cup?", a: "35 g for 200 ml of milk, 30 ml of espresso and 150 g of ice. One 500 g pack makes 14 cups of 14 oz." }, { q: "How much does one frappe cost to make?", a: "From AED 2.39 of powder a cup, ex VAT: most 500 g packs are AED 33 to 38 and make 14 cups. Espresso, milk, ice and the cup come on top." },
      { q: "Which frappe mix should a café use?", a: "One that holds in the heat and needs only a blender. Our frappe base has the stabiliser inside, so ice and milk stay together in the heat. Order a free sample and blend it next to the mix you use now." }],
  },

  topping: {
    intro: { title: "Cold foam in a minute", text: "Cold foam is a coffee topping: a thick, cool layer on iced coffee, matcha or tea. Whip our powder with cold milk and the foam is ready in a minute, without fresh cream and gas chargers. Classic tastes of cheese cream, for a cheese foam tea." },
    flavours: "Choose your cold foam flavour",
    prepare: "How to make cold foam from powder",
    guide: {
      title: "Cold foam for one hour and for a shift",
      text: "One part of powder, five parts of cold milk. One serving is 50 g of foam.",
      columns: [{ name: "Powder" }, { name: "Cold milk" }],
      rows: [["6 drinks", "50 g", "250 ml"], ["12 drinks", "100 g", "500 ml"], ["24 drinks", "200 g", "1 litre"], ["60 drinks", "500 g, one pack", "2.5 litres"]],
    },
    blocks: [
      { title: "If the foam is too thin", text: "Check the milk first. It must come straight from the fridge: warm milk does not hold air. Then weigh the powder, because too little of it makes a sauce instead of a foam. Whip for up to a minute and stop when the whisk leaves a line. Keep ready foam covered in the fridge and use it within the shift. On hot drinks add it last, just before you serve.",
        links: [["/blog/cold-foam-went-viral-labor-didnt-keep-up", "Cold foam without extra work at the bar"], ["/glossary/cheese-foam", "What cheese foam is"], ["/iced-tea", "Iced tea powder for a cheese foam tea"]] },
    ],
    questions: [{ q: "Is cheese foam the same as cold foam?", a: "Cheese foam is a cold foam with a salty cream cheese taste. It started on iced tea. Our Classic flavour is a cheese foam, and Coffee Crème is a sweet cold foam for coffee." }],
  },

  cordial: {
    intro: { title: "A lemonade in 30 seconds", text: "One powder replaces the squeezed lemon, the sugar and the syrup you cook in the morning. Stir 15 g into sparkling water, pour it over ice and the lemonade is ready in 30 seconds. All the drinks are without alcohol." },
    flavours: "Choose your lemonade or mocktail powder",
    prepare: "How to make lemonade from powder",
    recipes: "Three lemonade and mocktail recipes",
    guide: {
      title: "Lemonade dose for a glass and for a jug",
      text: "The proportion is always the same: 10 g of powder for 100 ml of water.",
      columns: [{ name: "One 12 oz glass" }, { name: "Jug, 1 litre of water" }],
      rows: [["Cordial powder", "15 g", "100 g"], ["Still or sparkling water", "150 ml", "1 litre"], ["Ice", "150 g", "1 kg"]],
    },
    blocks: [
      { title: "One powder, many lemonades", text: "Sweet and Sour Mix is the neutral one. Add 20 to 25 ml of any purée or syrup and it becomes a new lemonade, so one pack covers a whole summer list. Classic Mojito needs only fresh mint. Red Rose Lemon goes with lychee and raspberry.",
        links: [["/blog/cafe-mocktails-mojito-iced-tea-builds", "Mojito and mocktail recipes"], ["/puree", "Fruit purées for lemonade"], ["/iced-tea", "Iced tea powder"]] },
    ],
    questions: [{ q: "Is there real fruit in the lemonade powder?", a: "Red Rose Lemon and Classic Mojito have a natural lemon peel extract and citric acid, not fresh juice. For pulp and colour add 20 to 25 ml of purée." }],
  },

  "sugar-free": {
    intro: { title: "Flavour without sugar", text: "A sachet gives the coffee a taste of hazelnut, coconut or mint and adds no sugar. There are no sweeteners inside either, so the drink does not become sweet. The guest decides how sweet the coffee is." },
    flavours: "Choose your sugar free flavour",
    prepare: "How to flavour a coffee without sugar",
    guide: {
      title: "Sugar free sachet or syrup powder",
      text: "For one 6 oz cup with 150 ml of milk or water.",
      columns: [{ name: "Sugar free sachet" }, { name: "Sugar syrup powder" }],
      rows: [["Dose", "One 1 g sachet", "5 g, you weigh it"], ["Sugar", "0 g", "4 g"], ["Energy", "1 kcal", "17 kcal"], ["Is it sweet", "No, only flavour", "Yes"]],
    },
    blocks: [
      { title: "Sugar free or no added sugar", text: "These are two different promises. A sugar free sachet has 0 g of sugar. A drink with no added sugar has no sugar in the recipe, but the milk brings its own. So a hot chocolate with our No Added Sugar powder and dairy milk is not a sugar free drink, and it is better to write it honestly on the menu.",
        links: [["/blog/sugar-free-vs-no-added-sugar-cafe-drinks", "Sugar free and no added sugar drinks"], ["/sugar-syrup", "Sugar syrup powder"]] },
      { title: "Powders with no added sugar", text: "A sachet takes the sugar out of the flavour. For the whole drink take a powder made without sugar. Chocolate No Added Sugar is our best seller: cocoa powder and maltodextrin, nothing else. Matcha, karak, masala chai, raf, frappe, milkshake and iced tea have a No Added Sugar flavour too.",
        links: [["/chocolate/hot-chocolate-no-sugar-500g", "Chocolate No Added Sugar"], ["/matcha/matcha-no-added-sugar-500g", "Matcha No Added Sugar"], ["/chai-latte/chai-latte-karak-no-added-sugar-500g", "Karak No Added Sugar"], ["/raf-coffee/raf-coffee-no-added-sugar-500g", "Raf No Added Sugar"], ["/frappe/frappe-no-added-sugar-500g", "Frappe No Added Sugar"], ["/milkshake/milkshake-no-added-sugar-500g", "Milkshake No Added Sugar"], ["/iced-tea/iced-tea-no-added-sugar-500g", "Iced Tea No Added Sugar"]] },
    ],
    questions: [{ q: "Can I use the sachet instead of a sugar free syrup?", a: "Yes, for flavour. A sugar free syrup is usually sweet, because it has a sweetener. The sachet is not, so add your own sweetener if the guest wants it." }],
  },

  jam: {
    intro: { title: "Fruit tea from a dry base", text: "A fruit tea with berries usually starts with an open jar of jam in the fridge. Our jam base is dry: fruit juice powder, black tea and sugar in one pack. Add 15 g to hot water, stir for 15 seconds and serve." },
    flavours: "Choose your fruit tea flavour",
    prepare: "How to make a fruit tea",
    guide: {
      title: "Fruit tea dose, hot and iced",
      text: "For one cup. For a teapot multiply both numbers.",
      columns: [{ name: "Hot" }, { name: "Iced" }],
      rows: [["Jam base", "15 g", "20 g"], ["Water", "150 ml, hot", "150 ml, then ice"], ["Cups from 500 g", "33", "25"]],
    },
    blocks: [
      { title: "Make the teapot look full", text: "The base gives the taste and the colour. What the guest sees is the fruit, so put a few slices of orange, a sprig of rosemary or freeze-dried strawberry cubes into a glass teapot. There is black tea in the base, so say it to a guest who avoids caffeine.",
        links: [["/blog/hot-fruit-tea-for-cafes-builds", "Hot fruit tea recipes"], ["/garnish", "Freeze-dried fruit cubes"], ["/tea", "Instant tea powder"]] },
    ],
    questions: [{ q: "Is it a jam in a jar?", a: "No. It is a dry powder that makes a fruit tea. For a thick fruit layer on a dessert take a purée." }],
  },

  garnish: {
    intro: { title: "One fruit in each pack", text: "Each pack has one ingredient: fruit, dried by cold and cut into small cubes. The colour stays bright, there is nothing to wash or slice and nothing turns brown by the evening. One 100 g pack is enough for 50 to 100 drinks." },
    flavours: "Choose your freeze dried fruit",
    prepare: "How to garnish a drink",
    guide: {
      title: "Which fruit goes with which drink",
      text: "Take 1 to 2 g for a cup. Put the cubes on foam or cream, not into the liquid.",
      columns: [{ name: "Drink" }, { name: "Where to put it" }],
      rows: [["Strawberry", "Milkshake, matcha, hot chocolate", "On whipped cream or foam"], ["Raspberry", "Chocolate, raf coffee", "On the foam, before serving"], ["Mango", "Iced tea, coconut drinks", "On ice"], ["Kiwi", "Lemonade, mojito", "On ice"], ["Dragon fruit", "Pink matcha, lemonade", "On cold foam"], ["Banana", "Frappe, milkshake", "On whipped cream"]],
    },
    blocks: [
      { title: "Three drinks to try first", text: "Strawberry matcha: an iced matcha latte, 50 g of cold foam and 2 g of strawberry cubes on top. Chocolate and raspberry: a hot chocolate with whipped cream and 1 g of raspberry. Mango iced tea: a peach iced tea over ice with 2 g of mango. The cubes take water from the air, so close the pack at once and keep it dry. In a hot drink they soften and give their taste to the foam.",
        links: [["/matcha", "Matcha powder"], ["/chocolate", "Hot chocolate powder"], ["/cold-foam", "Cold foam powder"], ["/iced-tea", "Iced tea powder"]] },
    ],
    questions: [{ q: "Is there sugar in the freeze dried fruit?", a: "We add none. The only ingredient is fruit, so there is only its own sugar." }],
  },
  puree: {
    intro: { title: "Seven purées in 950 ml bottles", text: "Seven fruit purées in 950 ml bottles: raspberry, peach, strawberry, blueberry, passion fruit, mango and coconut. Take 20 to 30 ml for a drink. One bottle makes 31 smoothies at 30 ml or 47 lemonades at 20 ml." },
    flavours: "Choose your fruit purée",
    prepare: "How to use fruit purée in drinks",
    blocks: [
      { title: "Purée for smoothies and shakes", text: "Mango, strawberry and coconut. Take 30 ml with ice and milk or yogurt. For a thicker shake add 30 g of milkshake powder.",
        links: [["/milkshake", "Milkshake powder"]] },
      { title: "Purée for lemonades and iced tea", text: "Passion fruit, peach and raspberry. Pour 20 to 30 ml into the glass, add ice and top up with lemonade or iced tea.",
        links: [["/cordial", "Lemonade powder"], ["/iced-tea", "Iced tea powder"]] },
      { title: "Purée in hot chocolate", text: "Strawberry. Put 20 g of purée in the cup and pour steamed hot chocolate on top. On our menu this drink is the Strawberry Choco Melt.",
        links: [["/chocolate", "Hot chocolate powder"]] },
    ],
    questions: [
      { q: "How much purée do I need for one drink?", a: "20 to 30 ml. A 950 ml bottle makes 31 smoothies at 30 ml or 47 lemonades at 20 ml." },
    ],
  },
  sauce: {
    intro: { title: "One bottle for the cup and the glass", text: "Salted caramel sauce, chocolate sauce and white chocolate sauce in 1.89 L squeeze bottles. One bottle flavours the cup and finishes the glass: the sauce goes into the drink, on the inside of the glass and on top of the foam." },
    flavours: "Choose your sauce",
    prepare: "How to add sauce to a drink",
    blocks: [
      { title: "How much sauce to add to coffee", text: "Start with 10 g. This is the dose of chocolate sauce in our 12 oz Bonbon Frappe. Taste it with your espresso and add 5 g at a time. When the taste is right, write the number on the recipe card.",
        links: [["/frappe", "Frappe powder"], ["/milkshake", "Milkshake powder"]] },
      { title: "Sauce or syrup powder", text: "Sauce is thick. It draws on the glass and on cream, so the guest sees it. Syrup powder takes 5 g for a drink, dissolves without a trace and weighs less to ship. Take it when you need only taste and sweetness.",
        links: [["/sugar-syrup", "Syrup powder"], ["/sugar-free", "Sugar free flavours"]] },
      { title: "Sauce or chocolate powder", text: "35 g of chocolate powder and 200 ml of milk is a whole hot chocolate. Sauce adds chocolate to a coffee, powder makes the drink itself.",
        links: [["/chocolate", "Hot chocolate powder"]] },
    ],
    questions: [
      { q: "How much sauce goes into one drink?", a: "Start with 10 g in a 12 oz drink and add 5 g at a time until the taste is right for your espresso." },
    ],
  },
  "colour-collection": {
    intro: { title: "One ingredient in each tin", text: "Five powders in 100 g tins, each with one ingredient: the plant or the fruit itself. There is no sugar and no creamer inside, so you choose the sweetness, and the same tin makes a latte and a lemonade." },
    flavours: "Choose your pure powder",
    prepare: "How to prepare a pure powder",
    recipes: "Three drinks from pure powders",
    blocks: [
      { title: "Pure powder or a ready latte powder", text: "A pure powder is only the plant, without sugar and creamer. A latte powder is matcha, ube or hojicha together with creamer and sugar: add milk and serve. It is faster at a busy bar.",
        links: [["/matcha", "Matcha powder for cafés"]] },
      { title: "Ube and butterfly pea, the blue tea", text: "Ube gives a violet colour and a sweet, earthy taste. Butterfly pea, also called blue tea, gives blue, and a squeeze of lemon turns it violet.",
        links: [["/blog/ube-latte-explained-for-cafe-owners", "Ube latte recipe"], ["/blog/butterfly-pea-latte-for-cafes", "Butterfly pea latte recipe"]] },
    ],
    questions: [
      { q: "How much powder goes into one drink?", a: "2 to 5 g, depending on the powder and the drink. Whisk it with 30 ml of water first, then add 200 ml of milk or lemonade." },
    ],
  },
};

/** Three blog recipes for each line. Only articles the texts above do not link yet. */
export const LINE_ARTICLES: Readonly<Record<string, readonly Link[]>> = {
  matcha: [["/blog/iced-matcha-latte-recipe", "Iced matcha latte recipe"], ["/blog/strawberry-matcha-latte-recipe", "Strawberry matcha latte recipe"], ["/blog/what-is-matcha", "What matcha is: taste, grades and dose"]],
  chocolate: [["/blog/hot-chocolate-recipe", "Hot chocolate recipe"], ["/blog/white-hot-chocolate-recipe", "White hot chocolate recipe"], ["/blog/spiced-hot-chocolate-recipe", "Spiced hot chocolate recipe"]],
  "chai-latte": [["/blog/karak-tea-recipe", "Karak tea recipe"], ["/blog/saffron-karak-recipe", "Saffron karak recipe"], ["/blog/chai-latte-recipe", "Chai latte recipe"]],
  milkshake: [["/blog/strawberry-milkshake-recipe", "Strawberry milkshake recipe"], ["/blog/cookies-and-cream-milkshake-recipe", "Cookies and cream milkshake recipe"], ["/blog/date-milkshake-recipe", "Date milkshake recipe"]],
  "iced-tea": [["/blog/peach-iced-tea-recipe", "Peach iced tea recipe"], ["/blog/iced-tea-at-scale-is-chemistry-not-brewi", "Iced tea for many branches"]],
  frappe: [["/blog/mocha-frappe-recipe", "Mocha frappe recipe"], ["/blog/frappe-separating-or-watery-fixes", "Why a frappe separates and how to fix it"]],
  "raf-coffee": [["/blog/lavender-raf-coffee-recipe", "Lavender raf coffee recipe"], ["/blog/salted-caramel-raf-coffee-recipe", "Salted caramel raf coffee recipe"], ["/blog/pomegranate-raf-coffee-recipe", "Pomegranate raf coffee recipe"]],
  "cream-latte": [["/blog/pistachio-cream-latte-recipe", "Pistachio cream latte recipe"], ["/blog/salted-caramel-latte-recipe", "Salted caramel latte recipe"], ["/blog/spanish-latte-for-cafes-builds", "Spanish latte recipes"]],
  "sugar-syrup": [["/blog/vanilla-latte-recipe", "Vanilla latte recipe"], ["/blog/vanilla-syrup-powder-for-coffee", "Vanilla syrup powder for coffee"], ["/blog/iced-latte-recipe", "Iced latte recipe"]],
  "sugar-free": [["/blog/sugar-free-hazelnut-latte-recipe", "Sugar free hazelnut latte recipe"], ["/blog/sugar-free-melon-latte-recipe", "Sugar free melon latte recipe"], ["/blog/sugar-free-syrup-for-coffee", "Sugar free syrup for coffee"]],
  cordial: [["/blog/virgin-mojito-recipe", "Virgin mojito recipe"], ["/blog/dates-cola-recipe", "Dates cola recipe"]],
  "colour-collection": [["/blog/hojicha-latte-recipe", "Hojicha latte recipe"], ["/blog/blue-matcha-latte-recipe", "Blue matcha latte recipe"]],
};
