// What Search Console showed in December 2026: a glossary term that people open for a recipe, not for a definition.
// The term keeps its text from the content file. The recipe, the links and the search snippet live here.
type Link = readonly [href: string, label: string];
export type GlossaryExtra = {
  title: string;
  description: string;
  /** A term searched as a question ("what is ambient storage") gets answers and no recipe. */
  recipe?: { heading: string; note: string; columns: readonly string[]; rows: readonly (readonly string[])[] };
  links?: readonly Link[];
  questions: readonly { q: string; a: string }[];
};

export const GLOSSARY_EXTRAS: Readonly<Record<string, GlossaryExtra>> = {
  // 10,294 impressions and 15 clicks in 28 days, position 6.8.
  "raf-coffee": {
    title: "Raf Coffee: What It Is and How to Make It | The Base",
    description: "Raf coffee is espresso steamed together with cream and vanilla sugar. Recipe for one 8 oz cup: 20 ml espresso, 200 ml milk, 20 g raf base, 65 °C.",
    recipe: {
      heading: "Raf coffee recipe for one cup",
      note: "With a raf base you need no cream and no vanilla sugar. Everything goes into one pitcher.",
      columns: ["Hot, 8 oz", "Iced, 12 oz"],
      rows: [
        ["Raf base", "20 g", "30 g"],
        ["Milk", "200 ml", "250 ml, cold"],
        ["Espresso", "20 ml", "20 ml"],
        ["Ice", "None", "150 g"],
        ["Method", "Steam all together to 65 °C", "Blend without the ice, pour over ice"],
      ],
    },
    links: [
      ["/raf-coffee", "Raf coffee base, 25 cups from a pack"],
      ["/blog/what-is-raf-coffee-cafe-guide", "Raf coffee guide with 3 recipes"],
      ["/blog/raf-coffees-recipe-isnt-ready-to-travel", "Why the cream recipe does not travel"],
    ],
    questions: [
      { q: "What is the difference between raf coffee and a latte?", a: "For a latte you steam the milk and pour it over the espresso. For a raf you steam the espresso, the cream and the sugar together, so the drink is thicker and sweeter." },
      { q: "Is there cream in raf coffee?", a: "In the classic recipe, yes. With a raf base you steam milk instead. The base gives the creamy body, so there is no fresh cream to keep cold." },
      { q: "Is raf coffee sweet?", a: "Yes, medium sweet. The classic recipe uses vanilla sugar, and a raf base already has the sweetness inside." },
    ],
  },
  // Doses: sheet "Recipes", tab "All Product Lines" (Pure Powder: Ube; Matcha: Purple Ube).
  "ube-latte": {
    title: "Ube Latte: What It Is and How to Make It | The Base",
    description: "Ube latte is a purple yam drink with milk. Recipe for one iced cup: 5 g pure ube powder, 20 ml water at 70 °C, 220 ml milk, 80 g ice.",
    recipe: {
      heading: "Ube latte recipe for one cup",
      note: "Pure ube powder has no sugar, so you set the sweetness. The ube base already has it inside.",
      columns: ["Iced, pure ube powder", "Hot, 10 oz, ube base"],
      rows: [
        ["Powder", "5 g Pure Ube", "20 g Matcha Purple Yum Ube base"],
        ["Water", "20 ml at 70 °C", "None"],
        ["Milk", "220 ml, cold", "200 ml"],
        ["Ice", "80 g", "None"],
        ["Method", "Whisk the powder in the water, pour over the milk and ice", "Steam the base with the milk to 65 °C"],
      ],
    },
    links: [
      ["/pure-powders", "Pure ube powder in 100 g tins"],
      ["/matcha", "Matcha line with the Purple Yum Ube base"],
      ["/blog/ube-latte-explained-for-cafe-owners", "Ube latte for café owners: cost and three ways to sell it"],
    ],
    questions: [
      { q: "Is ube the same as taro?", a: "No. Ube is purple yam, taro is another root. Ube is sweeter with a vanilla note and a deeper purple. Taro is starchier and paler." },
      { q: "Is there caffeine in an ube latte?", a: "Not in pure ube powder. A shot of espresso on top makes it a dirty ube latte." },
      { q: "How many drinks are in a 100 g tin?", a: "20 drinks at 5 g a drink." },
    ],
  },
  // Doses: chai latte standard of the sheet (25 g base to 150 ml) and the dirty chai post of 5 December 2026.
  "dirty-chai": {
    title: "Dirty Chai: What It Is and How to Make It | The Base",
    description: "Dirty chai is a chai latte with a shot of espresso. Recipe for one iced 12 oz cup: 25 g chai base, 150 ml milk, 100 g ice, 20 ml espresso.",
    recipe: {
      heading: "Dirty chai recipe for one cup",
      note: "The chai base holds the tea, the spices and the sweetness. The barista adds milk and a fresh shot.",
      columns: ["Iced, 12 oz", "Hot, 8 oz"],
      rows: [
        ["Chai latte base", "25 g", "25 g"],
        ["Milk", "150 ml, cold", "150 ml"],
        ["Ice", "100 g", "None"],
        ["Espresso", "20 ml", "20 ml"],
        ["Method", "Shake the base with the milk, pour over ice, pour the espresso on top", "Steam the base with the milk, pour the espresso through the foam"],
      ],
    },
    links: [
      ["/chai-latte", "Chai latte and karak bases, 20 cups from a pack"],
      ["/blog/dirty-chai-dirty-matcha-cafe-builds", "Dirty chai and dirty matcha: four recipes"],
      ["/blog/karak-vs-masala-chai-for-cafes", "Karak or masala chai: the difference"],
    ],
    questions: [
      { q: "Why is it called dirty?", a: "The espresso leaves a dark mark on the pale chai. The same name is used for a dirty matcha." },
      { q: "How do you keep the espresso layer on top?", a: "Keep the chai cold, pull the shot last and pour it slowly onto the ice. Leave 10 to 20 ml of room in the cup for it." },
      { q: "Karak or masala base?", a: "Both work. Karak is the tea and cardamom taste of the Gulf, masala has more spice." },
    ],
  },
  // Doses: raf standard (20 g to 200 ml milk) and "Iced Spanish Peach Raf" in the tab "Signature Drink Collection".
  "spanish-latte": {
    title: "Spanish Latte: What It Is and How to Make It | The Base",
    description: "A Spanish latte is espresso with milk and condensed milk. Recipe without condensed milk: 20 g raf base, 200 ml milk, 20 ml espresso, 65 °C.",
    recipe: {
      heading: "Spanish latte recipe without condensed milk",
      note: "The classic takes condensed milk, which sticks to the spoon and is hard to dose. A raf base gives the same sweet, dense cup from a weighed powder.",
      columns: ["Hot, 8 oz", "Iced, peach"],
      rows: [
        ["Base", "20 g raf base", "25 g Spanish Peach raf base"],
        ["Water", "None", "30 ml, to dissolve the base"],
        ["Milk", "200 ml", "170 ml"],
        ["Espresso", "20 ml", "1 shot"],
        ["Ice", "None", "120 g"],
        ["Method", "Steam all together to 65 °C", "Shake the base with the water, add espresso and milk, pour over ice"],
      ],
    },
    links: [
      ["/raf-coffee", "Raf coffee bases, 25 cups from a pack"],
      ["/blog/spanish-latte-for-cafes-builds", "Spanish latte for cafés: the classic and three versions"],
      ["/glossary/raf-coffee", "What raf coffee is"],
    ],
    questions: [
      { q: "Is a Spanish latte from Spain?", a: "No. The name stuck in the Gulf for a latte sweetened with condensed milk." },
      { q: "What is the difference between a Spanish latte and a latte?", a: "A latte has no sugar. A Spanish latte is sweetened with condensed milk, so it is sweeter and denser." },
      { q: "Is a Spanish latte sweet?", a: "Yes. Condensed milk makes it sweeter than a latte, close to a flat white with a spoon of sugar. With a raf base the sweetness is already in the 20 g dose." },
      { q: "Can it be made with oat or almond milk?", a: "Yes. With a raf base keep the same 20 g and 200 ml of plant milk, hot or iced." },
    ],
  },

  // December 2026, Search Console, 16 months: terms people type as a question, seen at position 6 to 11
  // with almost no clicks. The snippet now answers the question itself, and the page answers the next ones.
  "ambient-storage": {
    title: "Ambient Storage Meaning: What Store Ambient Means | The Base",
    description: "Ambient storage means room temperature, about 15 to 25 °C, dry and out of the sun, with no fridge or freezer. Powder drink bases keep 18 months this way.",
    links: [["/delivery-returns", "How we ship and store orders"], ["/glossary/ambient-shelf-life", "Ambient shelf life"]],
    questions: [
      { q: "What does \"store ambient\" mean on a label?", a: "Keep the product at normal room temperature in a dry place, away from sun and heat. It does not need a fridge." },
      { q: "Is ambient the same as room temperature?", a: "Yes, in food storage it means room temperature, usually 15 to 25 °C. Chilled is 0 to 5 °C and frozen is minus 18 °C or colder." },
      { q: "Which café ingredients can be stored ambient?", a: "Dry powder bases, tea, sugar and most sauces before opening. Fresh milk, cream and opened purées go in the fridge." },
    ],
  },
  salep: {
    title: "What Is Salep? Meaning, Taste and How It Is Made | The Base",
    description: "Salep is a hot, thick milk drink from Turkey and the Levant, made with flour from orchid roots, milk and sugar, with cinnamon on top. Also called sahlab.",
    questions: [
      { q: "What is salep in English?", a: "Salep is both the flour ground from dried orchid roots and the hot winter drink made with it. In Arabic it is sahlab." },
      { q: "What does salep taste like?", a: "Creamy and thick like warm pudding, sweet, with cinnamon and often rose water, pistachio or coconut on top." },
      { q: "Does salep have caffeine?", a: "No. It is milk, sugar and starch, so it is a winter drink for any time of day." },
    ],
  },
  "steam-wand": {
    title: "What Is a Steam Wand and What Does It Do? | The Base",
    description: "A steam wand is the metal pipe on an espresso machine that blows steam into milk to heat it and make foam for lattes and cappuccinos. Stop at 60 to 65 °C.",
    questions: [
      { q: "What does a steam wand do?", a: "It heats milk with steam and, if the tip sits just under the surface, pulls in air to make microfoam." },
      { q: "How hot should milk be from a steam wand?", a: "60 to 65 °C. Hotter milk loses its sweetness and the foam turns dry." },
      { q: "Can you steam a drink base with the milk?", a: "Yes. Matcha, chocolate, chai and raf bases go into the pitcher with the milk and are steamed together, so there is nothing to stir." },
    ],
  },
  "ctc-tea": {
    title: "What Is CTC Tea? Meaning and Why Karak Uses It | The Base",
    description: "CTC means crush, tear, curl: black tea rolled into small hard pellets that brew fast, strong and dark. It is the tea behind karak and masala chai.",
    questions: [
      { q: "What does CTC stand for in tea?", a: "Crush, tear, curl. Machines cut the leaf and roll it into small granules." },
      { q: "Why is CTC tea used for karak?", a: "It brews strong and dark in a few minutes and holds its taste under a lot of milk and sugar." },
      { q: "Is CTC tea lower quality than leaf tea?", a: "It is a different style, not a worse one. Leaf tea is for drinking plain, CTC is made for milk tea." },
    ],
  },
  "lotus-drink": {
    title: "What Is a Lotus Drink? Café Energy Drink Meaning | The Base",
    description: "A lotus drink is a café energy drink: a plant based energy concentrate with sparkling water or lemonade, fruit syrup and ice. Caffeine, but no coffee.",
    questions: [
      { q: "What is lotus in a drink?", a: "It is the name of a plant based energy concentrate made with coffee fruit and other botanicals. It is not the lotus flower and not lotus biscuits." },
      { q: "Does a lotus drink have caffeine?", a: "Yes. The concentrate carries the caffeine, so the drink has no coffee taste." },
      { q: "How do cafés make it?", a: "A dose of concentrate, a fruit syrup or purée, sparkling water and ice, built in the cup and stirred." },
    ],
  },
  "anti-caking-agent": {
    title: "What Is an Anti Caking Agent in Food? Meaning | The Base",
    description: "An anti caking agent is a food additive that keeps a powder free flowing so it does not clump in humid air, such as silicon dioxide (E551) or E341.",
    questions: [
      { q: "Why are anti caking agents added to powders?", a: "Powder pulls water from the air and sticks together. A small amount of anti caking agent keeps it pouring and dosing evenly, which matters in vending hoppers." },
      { q: "Are anti caking agents safe?", a: "The ones approved as food additives are used in small, regulated amounts and are listed on the label by name or E number." },
      { q: "How can I tell if a product has one?", a: "Read the ingredients. Our specifications list every ingredient and allergen for each product." },
    ],
  },
  "cheese-foam": {
    title: "What Is Cheese Foam? Taste and How It Is Made | The Base",
    description: "Cheese foam is a salty sweet cream topping of cream cheese, whipping cream, milk and a pinch of salt, spooned thick over iced tea or coffee.",
    links: [["/cold-foam", "Cold Foam powder, Classic Cheese Cream flavour"]],
    questions: [
      { q: "Does cheese foam taste like cheese?", a: "Lightly. It tastes like a salty cheesecake cream, which balances a sweet tea." },
      { q: "How do you drink cheese foam tea?", a: "Sip it from the rim without a straw, so each sip has foam and tea together." },
      { q: "Can cheese foam be made without cream cheese?", a: "Yes. A cheese cream foam powder needs only cold milk and a whisk, and keeps outside the fridge until opened." },
    ],
  },
  "karak-chai": {
    title: "What Is Karak Chai? Where Karak Tea Is From | The Base",
    description: "Karak chai is a strong, sweet milk tea of CTC black tea, evaporated milk and cardamom, born in the 1960s Gulf and now a global cafe category growing.",
    links: [["/chai-latte", "Karak and chai latte base, 25 g a cup"]],
    questions: [
      { q: "Where is karak chai from?", a: "From the Gulf: the UAE, Qatar and their neighbours. It grew from the milk tea South Asian workers brought from India and Pakistan." },
      { q: "What does karak mean?", a: "Strong. It comes from kadak in Hindi and Urdu, for tea brewed dark and long." },
      { q: "What is the difference between karak and masala chai?", a: "Karak is cardamom forward, sometimes with saffron, thick and sweet. Masala chai adds cinnamon, clove, ginger and pepper and is lighter." },
    ],
  },
  "taro-latte": {
    title: "What Is a Taro Latte? Does It Have Caffeine? | The Base",
    description: "A taro latte is a sweet purple milk drink made with taro root powder, with a vanilla and nutty taste. It has no caffeine and no coffee unless you add them.",
    questions: [
      { q: "Does a taro latte have caffeine?", a: "No. Taro is a root, not a tea or coffee. It only has caffeine if the café adds tea or espresso." },
      { q: "Does a taro latte have coffee?", a: "Not in the classic recipe. With a shot of espresso it becomes a dirty taro latte." },
      { q: "Is taro the same as ube?", a: "No. Taro is a starchy root with a pale lilac colour. Ube is a purple yam, sweeter and much deeper in colour." },
    ],
  },
  premix: {
    title: "What Is a Premix? Drink Premix Meaning for Cafés | The Base",
    description: "A premix is a dry powder that holds every ingredient of a drink except water or milk in fixed amounts. Add 20 to 35 g to milk and the drink is ready.",
    links: [["/shop", "Our premix lines"]],
    questions: [
      { q: "What is premixing?", a: "Weighing and blending the dry ingredients of a drink in advance, so the bar only adds milk or water and the taste is the same every time." },
      { q: "What is the difference between a premix and a syrup?", a: "A premix is dry and holds the flavour, the sweetness and often the milk solids. A syrup is liquid and only adds flavour and sugar." },
      { q: "How long does a premix keep?", a: "Our powder bases keep 18 months closed, at room temperature in a dry place." },
    ],
  },
  freddo: {
    title: "What Is a Freddo? Freddo Espresso and Cappuccino | The Base",
    description: "A freddo is a Greek iced coffee: espresso blended with ice until cold and foamy, served over ice. A freddo cappuccino adds cold milk foam on top.",
    questions: [
      { q: "What is the difference between a freddo espresso and an iced coffee?", a: "A freddo is blended with ice until frothy and then strained over fresh ice, so it is colder and smoother." },
      { q: "What is a freddo cappuccino?", a: "A freddo espresso with a thick layer of cold whipped milk foam on top." },
    ],
  },
  lto: {
    title: "What Is an LTO on a Menu? LTO Meaning in Food | The Base",
    description: "LTO means limited time offer: a drink or dish on the menu for a few weeks only, so guests come back to try it before it is gone.",
    questions: [
      { q: "What does LTO mean in food?", a: "Limited time offer. A seasonal or one-off item with an end date, such as a winter chocolate or a Ramadan drink." },
      { q: "How long should an LTO run?", a: "Usually 4 to 8 weeks: long enough for guests to hear about it, short enough to keep it special." },
      { q: "How can a café launch an LTO without new stock?", a: "Build it from bases already on the shelf: a new flavour of a base you use, or two bases in one cup." },
    ],
  },
  hojicha: {
    title: "Hojicha Meaning: What Is Hojicha Tea? | The Base",
    description: "Hojicha is Japanese green tea roasted until brown. It tastes nutty and toasty, with little bitterness and less caffeine than matcha.",
    links: [["/matcha/matcha-hojicha-500g", "Matcha Hojicha, latte base"]],
    questions: [
      { q: "Does hojicha have caffeine?", a: "A little. Roasting lowers it, so hojicha has less caffeine than matcha and most green teas." },
      { q: "What is the difference between hojicha and matcha?", a: "Matcha is shaded green tea ground raw, grassy and bright green. Hojicha is roasted, brown, nutty and softer." },
      { q: "How do you make a hojicha latte?", a: "With a latte base, 20 g of Matcha Hojicha and 200 ml of milk, steamed together or shaken over ice." },
    ],
  },
  "cold-brew": {
    title: "What Is Cold Brew? Cold Brew vs Iced Coffee | The Base",
    description: "Cold brew is coffee steeped in cold water for 12 to 24 hours, then filtered. It tastes smoother and less acidic than hot coffee poured over ice.",
    questions: [
      { q: "What is the difference between cold brew and iced coffee?", a: "Iced coffee is hot coffee cooled over ice. Cold brew never meets hot water, so it is smoother and less bitter." },
      { q: "How long does cold brew keep?", a: "About a week in the fridge, sealed. Keep it clean and cold, since there is no heat to kill bacteria." },
    ],
  },
};
