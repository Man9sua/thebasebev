import { SHELF, SHELF_DRINKS } from "@/components/private-label/shelf";
import { SITE_FACTS } from "@/content/site-facts";
import { CUP_EXAMPLE } from "@/lib/cup-example";
import { SPEC_COUNT } from "@/lib/spec-sheets";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

// A page for one kind of buyer: a coffee shop, a hotel. The layout is SegmentPage.tsx.
// Each entry holds what that buyer asks first, the lines to start with and the way to a first order.
// Doses, cups and prices in the table are read from the products, never typed here.
export type Segment = {
  route: string;
  id: string;
  crumb: string;
  h1: string;
  lead: string;
  image: "hot" | "cold" | "syrups" | "own" | "restaurant";
  imageAlt: string;
  problemsTitle: string;
  problems: readonly { title: string; answer: string; proof: string }[];
  linesTitle: string;
  linesNote: string;
  /** Product line and where it is used. The first product of the line gives the numbers. */
  lines: readonly { line: string; use: string; sku?: string }[];
  startTitle: string;
  start: readonly { title: string; text: string }[];
  proofTitle: string;
  proofText: string;
  /** Another site of ours that belongs in the proof, such as the shop for home buyers. */
  outside?: { label: string; href: string };
  /** The heading of the form and the label of the button that leads to it. */
  briefTitle?: string;
  cards: readonly { title: string; gets: readonly string[]; link: { label: string; href: string } }[];
  faq: readonly { q: string; a: string }[];
  /** Show the answers to "is it artificial, what will guests say, will a cup cost more" before the questions. */
  doubts?: true;
  /** What a base takes the place of on the bar, with the dose from the line page. */
  swaps?: true;
};

const delivery = `Delivery in the UAE is ${UAE_DELIVERY_FEE_LABEL}, free from ${UAE_FREE_DELIVERY_FROM_LABEL}`;

export const SEGMENTS: readonly Segment[] = [
  {
    route: "/for-coffee-shops",
    id: "cs",
    doubts: true,
    swaps: true,
    crumb: "For coffee shops",
    h1: "Drink ingredients for coffee shops",
    lead: "Matcha, chocolate, frappe, karak and iced tea from one base and one dose. Order from one pack, with free samples and recipes for your bar.",
    image: "hot",
    imageAlt: "Hot drinks made with The Base",
    problemsTitle: "What a coffee shop asks us first",
    problems: [
      { title: "The bar is small", answer: "One pack makes several drinks, so the shelf stays short and the menu does not.", proof: `${SHELF.length} packs make ${SHELF_DRINKS} drinks` },
      { title: "The drink depends on who is on shift", answer: "Flavour and sweetness are already in the base. The barista weighs one dose and adds milk or water.", proof: "One dose for each cup size" },
      { title: "I do not know what a cup costs me", answer: "Each product page shows the price of the base for one cup. The calculator adds milk, cup and lid.", proof: `Matcha base for one cup: ${CUP_EXAMPLE.perCup}` },
      { title: "I cannot buy a pallet", answer: `${SITE_FACTS.minimumOrder}. ${delivery}.`, proof: SITE_FACTS.stockDelivery },
      { title: "I want to taste before I pay", answer: "Samples for cafés are free. Or make the drinks yourself at the bar of our showroom in Dubai.", proof: `Showroom: ${SITE_FACTS.showroom.hoursSentence}` },
      { title: "The menu needs something new each season", answer: "Our team helps with the menu and with seasonal drinks, from bases you already have on the shelf.", proof: "Recipes come with every sample" },
    ],
    linesTitle: "Six lines most coffee shops start with",
    linesNote: "One product of each line as an example. Price of a pack includes VAT.",
    lines: [
      { line: "chocolate", use: "Hot chocolate, mocha, iced chocolate" },
      { line: "matcha", use: "Matcha latte hot and iced" },
      { line: "chai-latte", use: "Karak and chai latte" },
      { line: "frappe", use: "Blended coffee drinks" },
      { line: "iced-tea", use: "Iced tea without brewing" },
      { line: "topping", use: "Cold foam on iced coffee and tea" },
    ],
    startTitle: "From a sample to the menu",
    start: [
      { title: "Ask for samples", text: "Tell us which drinks you want to add. Samples and recipes are free." },
      { title: "Try them on your bar", text: "With your milk, your cups and your machine. Compare the time and the taste with what you serve today." },
      { title: "Print the recipe cards", text: "Doses for your cup sizes, ready for the team." },
      { title: "Order online", text: `From one pack. ${delivery}.` },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: "Made in our own factory in the UAE. Come and make the drinks yourself before you order.",
    cards: [
      { title: "Count the cup", gets: ["Base, milk, cup and lid in one sum", "Margin at your menu price", "Nothing is sent to us"], link: { label: "Open the calculator", href: "/resources/tools" } },
      { title: "Recipes for the team", gets: ["Cards for the drinks you choose", "Doses for each cup size", "Free, print or save as PDF"], link: { label: "Print recipe cards", href: "/my-menu" } },
      { title: "Check the menu", gets: ["Which drinks to push", "Where to raise the price", "What to replace"], link: { label: "Check your menu", href: "/menu-check" } },
    ],
    faq: [
      { ...SITE_FACTS.minimumOrderFaq, a: `${SITE_FACTS.minimumOrderFaq.a} ${delivery}.` },
      { q: "Do the bases work with oat or almond milk?", a: "Milk-based lines work with plant milk and can be served cold. Most bases contain milk protein, so check the specification for allergens." },
      { q: "Is there coffee in the raf and cream latte bases?", a: "No. The barista adds fresh espresso, so the coffee stays yours." },
      { q: "How fast is delivery?", a: SITE_FACTS.delivery.timing },
      { q: "Can you make a drink only for my café?", a: `Yes. The lab develops a recipe for you. ${SITE_FACTS.newProductMinimum}.` },
    ],
  },
  {
    route: "/for-hotels",
    id: "ht",
    crumb: "For hotels",
    h1: "Drink ingredients for hotels",
    lead: "One supplier for the breakfast machine, the lobby café, the pool bar and the room tray. Each product comes with a specification for your purchasing team.",
    image: "cold",
    imageAlt: "Cold drinks made with The Base",
    problemsTitle: "What a hotel asks us first",
    problems: [
      { title: "Several outlets, several suppliers", answer: "Hot and cold drinks, syrups, sauces, purées and cold foam come from one factory and one order.", proof: SITE_FACTS.productLinesLabel },
      { title: "The same drink in every outlet and on every shift", answer: "Flavour and sweetness are already in the base. The team weighs one dose and adds milk or water.", proof: "One dose for each cup size" },
      { title: "Purchasing needs documents first", answer: "Ingredients, allergens, nutrition and storage for each product, ready to download.", proof: `${SPEC_COUNT} specifications online` },
      { title: "Halal and food safety", answer: "Bases are made and packed in our own factory in the UAE.", proof: SITE_FACTS.certificates.join(", ") },
      { title: "Staff changes often", answer: "A drink takes two or three actions. Your team gets recipe cards and training.", proof: "Matcha latte in 30 seconds" },
      { title: "Guests ask for less sugar", answer: "Bases without added sugar and flavour sachets with no sugar.", proof: "Sugar per 100 g is on every specification" },
    ],
    linesTitle: "Which line goes where",
    linesNote: "One product of each line as an example. Price of a pack includes VAT.",
    lines: [
      { line: "vending", use: "Breakfast: chocolate and karak from the machine" },
      { line: "tea", use: "Rooms and breakfast: tea in 1 g sachets" },
      { line: "sugar-free", use: "Rooms and lobby: flavour sachets with no sugar" },
      { line: "matcha", use: "Lobby café: matcha latte" },
      { line: "iced-tea", use: "Pool bar: iced tea without brewing" },
      { line: "cordial", use: "Pool bar: lemonades and mocktails" },
    ],
    startTitle: "From a tasting to every outlet",
    start: [
      { title: "Send us the menus", text: "Outlets, best sellers and what you want to change." },
      { title: "Taste", text: "We make the drinks in our Dubai showroom or send free samples to your team." },
      { title: "Test in one outlet", text: "Compare the time, the taste and the cost of a cup with what you serve today." },
      { title: "Open it everywhere", text: "Recipe cards, training and one delivery plan for the property." },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: "Come and taste the drinks at our bar, with your food and beverage team.",
    cards: [
      { title: "Purchasing and quality", gets: [`${SPEC_COUNT} specifications with allergens`, `${SITE_FACTS.certificates.join(", ")} certificates`, "One factory, from one pack to a full pallet"], link: { label: "Open the specifications", href: "/downloads" } },
      { title: "Food and beverage", gets: ["Recipe cards you can print now", "Training for your bar team", "Seasonal drinks from the same bases"], link: { label: "Print recipe cards", href: "/my-menu" } },
      { title: "Your own drink", gets: ["A signature drink for the property", "The formula belongs to you", SITE_FACTS.newProductMinimumShort], link: { label: "How development works", href: "/private-labeling" } },
    ],
    faq: [
      { q: "Can we start with one outlet?", a: `Yes. ${SITE_FACTS.minimumOrder}, so a test does not need a contract or a large stock.` },
      { q: "Do the bases work in our vending and breakfast machines?", a: "The vending line is made for machines and mixes with hot water. Tell us the model and we test the dose with you." },
      { q: "Which certificates do you have?", a: `${SITE_FACTS.certificates.join(", ")}. Made in our own factory in the UAE.` },
      { q: "Do you supply hotels outside the UAE?", a: `Yes. ${SITE_FACTS.worldwide}. We supply ${SITE_FACTS.countriesLabel} and have ${SITE_FACTS.distributorCountriesLabel}.` },
    ],
  },
  {
    route: "/for-bubble-tea-shops",
    id: "bt",
    crumb: "For bubble tea shops",
    h1: "Bubble tea supplier in the UAE",
    lead: "Fruit purées, cheese foam and milk tea bases for bubble tea shops. Made and stocked in the UAE, so the next order does not wait for a container.",
    image: "cold",
    imageAlt: "Cold drinks made with The Base",
    problemsTitle: "What a bubble tea shop asks us first",
    problems: [
      { title: "Three suppliers for one cup", answer: "Purées, cheese foam and the milk tea bases come in one order from one factory. Only the pearls and cups come from elsewhere.", proof: "One order, one invoice" },
      { title: "Stock runs out while the container is at sea", answer: "Everything is in stock in Dubai.", proof: SITE_FACTS.stockDelivery },
      { title: "Every shift makes the foam differently", answer: "Cheese foam comes from a powder: a dose, cold milk and a whisk. The same height and taste on every cup.", proof: "Classic Cheese Cream Cold Foam" },
      { title: "Fresh fruit goes bad", answer: "Purées keep the fruit taste without cutting and peeling, and a bottle lasts many drinks.", proof: "7 purées in 950 ml bottles" },
      { title: "The menu needs a new drink each season", answer: "Our team builds seasonal drinks from what is already on your shelf: ube, matcha, karak, mango.", proof: "Recipes come with every sample" },
      { title: "I want to taste before I pay", answer: "Samples are free. Or make the drinks yourself at the bar of our showroom in Dubai.", proof: `Showroom: ${SITE_FACTS.showroom.hoursSentence}` },
    ],
    linesTitle: "Six lines a bubble tea menu is built from",
    linesNote: "One product of each line as an example. Price of a pack includes VAT.",
    lines: [
      { line: "jam", use: "Fruit teas with fruit pieces, hot or iced" },
      { line: "topping", use: "Cheese foam and cold foam on top" },
      { line: "matcha", use: "Matcha milk tea, hot or iced" },
      { line: "chai-latte", use: "Karak and chai milk tea" },
      { line: "milkshake", use: "Ube, mango and strawberry milk drinks" },
      { line: "iced-tea", use: "Fruit tea base without brewing" },
    ],
    startTitle: "From a sample to the menu",
    start: [
      { title: "Send us your menu", text: "The drinks you sell today and the ones you want to add." },
      { title: "Taste", text: "We send free samples with recipes, or you make the drinks at our showroom bar." },
      { title: "Print the recipe cards", text: "Doses for your cup sizes, ready for the team." },
      { title: "Order online", text: `From one pack. ${delivery}.` },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: "Made in our own factory in the UAE. Come and make the drinks yourself before you order.",
    cards: [
      { title: "Recipes for the team", gets: ["Cards for the drinks you choose", "Doses for each cup size", "Free, print or save as PDF"], link: { label: "Print recipe cards", href: "/my-menu" } },
      { title: "Count the cup", gets: ["Base, milk, cup and lid in one sum", "Margin at your menu price", "Nothing is sent to us"], link: { label: "Open the calculator", href: "/resources/tools" } },
      { title: "Your own flavour", gets: ["A signature drink for your shop", "The formula belongs to you", SITE_FACTS.newProductMinimumShort], link: { label: "How development works", href: "/private-labeling" } },
    ],
    faq: [
      { q: "Do you supply tapioca pearls?", a: "No. We make the drink part: purées, foam and bases. Pearls and cups come from your packaging supplier." },
      { q: "Where can I buy bubble tea ingredients wholesale in the UAE?", a: "From us for the drink part: milk tea bases, fruit purées, cheese foam and fruit tea powders, made in our factory in the UAE and delivered next day on weekday orders. Catalogue flavours ship from one pack." },
      { ...SITE_FACTS.minimumOrderFaq, a: `${SITE_FACTS.minimumOrderFaq.a} ${delivery}.` },
      { q: "Does the cheese foam need cream cheese?", a: "No. The powder already has the cheese cream taste. Whisk it with cold milk and spoon it on top." },
      { q: "Can you make a flavour only for our shop?", a: `Yes. The lab develops a recipe for you. ${SITE_FACTS.newProductMinimum}.` },
      { q: "Do you supply bubble tea shops outside the UAE?", a: `Yes. ${SITE_FACTS.worldwide}. We supply ${SITE_FACTS.countriesLabel} and have ${SITE_FACTS.distributorCountriesLabel}.` },
    ],
  },
  {
    route: "/for-restaurants",
    id: "rs",
    crumb: "For restaurants",
    h1: "Drink ingredients for restaurants",
    lead: "Lemonades, mocktails, iced tea and hot drinks without a bartender on shift. A waiter makes them from a dry base and water, the same way every time.",
    image: "restaurant",
    imageAlt: "The Base Cordial and Iced Tea pouches with a cordial and an iced tea over ice",
    problemsTitle: "What a restaurant asks us first",
    problems: [
      { title: "There is no bartender on every shift", answer: "A lemonade is a dose of base, sparkling water and ice. Anyone on the floor makes it after one training.", proof: "Cordial: 15 g of base, 150 ml of sparkling water" },
      { title: "Fresh fruit and mint go in the bin", answer: "The taste is in a dry base that stays on the shelf. Fresh fruit becomes a garnish, not the stock the drink depends on.", proof: "Shelf life 18 months, below 25 °C" },
      { title: "Service is slow at a full hall", answer: "There is nothing to juice, muddle or brew. The drink is ready while the table is still reading the menu.", proof: "Iced tea dissolves in cold water" },
      { title: "The drinks menu is water, juice and cola", answer: "Mocktails without alcohol, iced teas and fruit teas give the guest a reason to order a second glass.", proof: "Recipes come with every sample" },
      { title: "Guests ask for coffee and tea after the meal", answer: "Tea in 1 g sachets, karak and hot chocolate from one base, with no extra machine in the kitchen.", proof: "One sachet, one cup" },
      { title: "I want to taste before I pay", answer: "Samples are free. Or make the drinks yourself at the bar of our showroom in Dubai.", proof: `Showroom: ${SITE_FACTS.showroom.hoursSentence}` },
    ],
    linesTitle: "Six lines most restaurants start with",
    linesNote: "One product of each line as an example. Price of a pack includes VAT.",
    lines: [
      { line: "cordial", use: "Lemonades and mocktails without alcohol" },
      { line: "iced-tea", use: "Iced tea without brewing" },
      { line: "jam", use: "Fruit tea, hot or over ice" },
      { line: "tea", use: "Tea after the meal, 1 g sachets" },
      { line: "chocolate", use: "Hot chocolate and dessert drinks" },
      { line: "topping", use: "Cold foam on drinks and desserts" },
    ],
    startTitle: "From a sample to the drinks menu",
    start: [
      { title: "Send us your menu", text: "Cuisine, best sellers and the drinks you serve today." },
      { title: "Taste", text: "We make the drinks in our Dubai showroom or send free samples with recipes." },
      { title: "Train the floor team", text: "Recipe cards with doses for your glasses. One short session is enough." },
      { title: "Order online", text: `From one pack. ${delivery}.` },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: "Made in our own factory in the UAE. Come with your chef or manager and taste the drinks with your food.",
    cards: [
      { title: "Build the drinks menu", gets: ["Drinks your team can make with a spoon and a shaker", "Your name and logo on the cards", "A link to send to the team"], link: { label: "Open the menu builder", href: "/my-menu" } },
      { title: "Count the glass", gets: ["Base, water or milk, glass and garnish in one sum", "Margin at your menu price", "Nothing is sent to us"], link: { label: "Open the calculator", href: "/resources/tools" } },
      { title: "Your own drink", gets: ["A signature lemonade or mocktail for your cuisine", "The formula belongs to you", SITE_FACTS.newProductMinimumShort], link: { label: "How development works", href: "/private-labeling" } },
    ],
    faq: [
      { ...SITE_FACTS.minimumOrderFaq, a: `${SITE_FACTS.minimumOrderFaq.a} ${delivery}.` },
      { q: "Do we need a blender or a coffee machine?", a: "Not for lemonades, iced tea, fruit tea and tea in sachets: water, ice and a spoon or shaker are enough. Frappes and milkshakes need a blender." },
      { q: "Are the drinks halal and free of alcohol?", a: `Yes. ${SITE_FACTS.certificates.join(", ")}. The cordial line is made for mocktails without alcohol.` },
      { q: "Can you make a drink for our cuisine?", a: `Yes. The lab develops a recipe for you. ${SITE_FACTS.newProductMinimum}.` },
      { q: "Do you supply restaurants outside the UAE?", a: `Yes. ${SITE_FACTS.worldwide}. We supply ${SITE_FACTS.countriesLabel} and have ${SITE_FACTS.distributorCountriesLabel}.` },
    ],
  },
  {
    route: "/retail",
    id: "rt",
    crumb: "For retail",
    h1: "Café drinks for the retail shelf",
    lead: "Matcha, chocolate, iced tea and karak in 150 g pouches, tea and flavour sachets in boxes of 100. The recipes cafés use, packed for a shopper.",
    image: "own",
    imageAlt: "The Base packs",
    problemsTitle: "What a retailer asks us first",
    problems: [
      { title: "Will it sell without a barista next to it?", answer: "Each pouch has the recipe on the back and a QR code with a video. Most drinks need only milk or water.", proof: "A drink at home in a minute" },
      { title: "What does the shopper get from one pack?", answer: "One 150 g pouch makes 5 to 10 drinks, so the price of a cup at home stays far below the café.", proof: "13 flavours in 150 g pouches" },
      { title: "Is it the café product or a cheaper copy?", answer: "The same recipes our café clients serve, made and packed in our own factory in the UAE.", proof: SITE_FACTS.pointsOfSaleLabel },
      { title: "The listing needs documents", answer: "Ingredients, allergens, nutrition and storage for each product, and the certificates of the factory.", proof: SITE_FACTS.certificates.join(", ") },
      { title: "We want it under our own brand", answer: "The lab develops the recipe and we pack it under your label.", proof: SITE_FACTS.newProductMinimumShort },
      { title: "We are not in the UAE", answer: `We supply ${SITE_FACTS.countriesLabel} and work through local partners.`, proof: SITE_FACTS.distributorCountriesLabel },
    ],
    linesTitle: "Three lines made for a shelf",
    linesNote: "One product of each line as an example. Price of a pack is the price in our online shop and includes VAT; ask us for the wholesale price.",
    lines: [
      { line: "at-home", use: "Grocery shelf, café till, online shop" },
      { line: "tea", use: "Tea aisle: instant tea in 1 g sachets" },
      { line: "sugar-free", use: "Coffee aisle: flavour sachets with no sugar" },
    ],
    startTitle: "From a sample to the shelf",
    start: [
      { title: "Tell us about your shop", text: "Format, number of stores and the shelf you have in mind." },
      { title: "Get samples", text: "We send the packs, you taste them with your buyers." },
      { title: "Agree the range and the price", text: "Flavours, wholesale price and the documents for your listing." },
      { title: "First delivery", text: "From stock for catalogue products, with a delivery plan for your stores." },
    ],
    briefTitle: "Tell us about your shop",
    proofTitle: "The drinks guests already know from cafés",
    outside: { label: "See the At Home packs in our shop", href: "/at-home" },
    proofText: `Our bases are used in ${SITE_FACTS.pointsOfSale}+ points of sale. A shopper who liked the drink in a café finds the same taste on your shelf.`,
    cards: [
      { title: "For a café with a till shelf", gets: ["Guests take the café drink home", "No extra staff", "Extra revenue from each guest"], link: { label: "See the At Home line", href: "/at-home" } },
      { title: "For a supermarket or online shop", gets: ["Specifications for the listing", `${SITE_FACTS.certificates.join(", ")} certificates`, "Catalogue with every product"], link: { label: "Open the specifications", href: "/downloads" } },
      { title: "For your own brand", gets: ["Your recipe and your label", "The formula belongs to you", SITE_FACTS.newProductMinimumShort], link: { label: "How private label works", href: "/private-labeling" } },
    ],
    faq: [
      { q: "Which products are packed for retail?", a: "The At Home line in 150 g pouches (matcha, chocolate, iced tea, karak, milkshake and cola), instant tea in 1 g sachets and Sugar Free flavour sachets in boxes of 100." },
      { q: "How does a shopper make the drink?", a: "The recipe is on the back of each pouch, with a QR code to a video. Most drinks need only milk or water." },
      { q: "Can a café sell the pouches?", a: "Yes. A shelf next to the till needs no extra staff. Ask about shelf stands and price cards." },
      { q: "Do you make products under a retailer's brand?", a: `Yes. ${SITE_FACTS.newProductMinimum}.` },
      { q: "Is it on sale to shoppers already?", a: "Yes. The 150 g pouches are on sale in our online shop on this site, with delivery across the UAE." },
      { q: "Where can I see the prices?", a: "Shop prices are on each product page. Send us your volume and we reply with the wholesale price." },
    ],
  },
  {
    route: "/less-sugar",
    id: "ls",
    crumb: "Less sugar",
    h1: "Less sugar drinks for cafés and chains",
    lead: "Bases with no added sugar, pure tea powders and flavour sachets with 0 g sugar. The guest gets the café drink, and you decide how sweet the cup is.",
    image: "hot",
    imageAlt: "Hot drinks made with The Base",
    problemsTitle: "What a chain asks us about sugar",
    problems: [
      { title: "Guests ask for drinks without sugar", answer: "Chocolate, karak, masala, matcha, raf, frappe, milkshake and iced tea come in a no added sugar version. The dose and the method stay the same as the classic base.", proof: "8 lines with a no added sugar base" },
      { title: "One flavour, sweet and not sweet", answer: "Sugar Free sachets carry only the flavour: 1 g in the cup, 0 g sugar and no sweeteners. Sugar or syrup goes in only on request.", proof: "Sugar Free sachets, 100 in a box" },
      { title: "Matcha that is only tea", answer: "Pure powders have nothing added: matcha, hojicha, ube, butterfly pea and dragon fruit. 3 g makes a hot latte.", proof: "Matcha Pure: 166 cups from 500 g" },
      { title: "The sugar tax raised the price of sweet powders", answer: "Since 1 January 2026 the UAE taxes sweetened drink powders by sugar per 100 ml of the finished drink. Products without added sugar or sweeteners fall outside it.", proof: "Excise tax, tiered since 2026" },
      { title: "The less sugar drink must not taste thin", answer: "Our technologists test each recipe in the lab before it goes to your menu, and send it with the samples.", proof: "Recipes come with every sample" },
      { title: "We need a sugar level of our own", answer: "For a chain the lab builds a recipe to the sugar level you set. The formula belongs to you.", proof: SITE_FACTS.newProductMinimumShort },
    ],
    linesTitle: "Four products to start a less sugar menu",
    linesNote: "Price of a pack includes VAT. Other no added sugar bases are priced on request.",
    lines: [
      { line: "chocolate", sku: "hot-chocolate-no-sugar-500g", use: "Hot chocolate with any syrup or none" },
      { line: "matcha", sku: "matcha-pure-500g", use: "Matcha latte with nothing added" },
      { line: "sugar-free", use: "Flavour in coffee, tea or milk with 0 g sugar" },
      { line: "vending", sku: "vending-chocolate-no-added-sugar-500g", use: "Chocolate from a vending machine" },
    ],
    startTitle: "From a sample to the menu",
    start: [
      { title: "Send us your menu", text: "Mark the drinks you want in a less sugar version." },
      { title: "Taste", text: "Free samples with recipes, or make the drinks at the bar of our showroom in Dubai." },
      { title: "Train the team", text: "One dose card per drink, the same in every branch." },
      { title: "Order", text: `From one pack online, or a contract price for the chain. ${delivery}.` },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: "Made in our own factory in the UAE. Come and taste the less sugar drinks before you order.",
    cards: [
      { title: "Sugar tax", gets: ["Which powders are taxed", "How the tier is counted", "What to ask a supplier"], link: { label: "Read the guide", href: "/blog/uae-sugar-tax-drink-powders-cafes" } },
      { title: "Sugar free or no added sugar", gets: ["What each label means", "Which one fits which drink", "How to write it on the menu"], link: { label: "Read the difference", href: "/blog/sugar-free-vs-no-added-sugar-cafe-drinks" } },
      { title: "A recipe for your chain", gets: ["Your sugar level", "The formula belongs to you", SITE_FACTS.newProductMinimumShort], link: { label: "How development works", href: "/private-labeling" } },
    ],
    faq: [
      { q: "What is the difference between sugar free and no added sugar?", a: "Sugar Free sachets have 0 g sugar. A no added sugar base has nothing sweet added, but milk or fruit in the cup still carries its own natural sugar." },
      { q: "Which drinks can be made without added sugar?", a: "Hot chocolate, karak, masala chai, matcha latte, raf, frappe, milkshake and iced tea, plus any drink with Sugar Free sachets or pure tea powders." },
      { q: "Is the dose different from the classic base?", a: "No. Hot Chocolate No Sugar is 35 g and 200 ml milk, the same as the classic hot chocolate." },
      { ...SITE_FACTS.minimumOrderFaq, a: `${SITE_FACTS.minimumOrderFaq.a} ${delivery}.` },
      { q: "Can you make a less sugar version of our signature drink?", a: `Yes. The lab builds it to your sugar level. ${SITE_FACTS.newProductMinimum}.` },
    ],
  },
  {
    route: "/private-label-matcha",
    id: "plm",
    crumb: "Private label matcha",
    h1: "Private label matcha in Dubai",
    lead: "Matcha latte bases, pure matcha and flavoured matcha in your own pack, made in our factory in the UAE. From 300 pouches per flavour with your label.",
    image: "own",
    imageAlt: "Drinks in a private label pack made by The Base",
    problemsTitle: "What a brand asks us before a matcha launch",
    problems: [
      { title: "How small can the first run be?", answer: "Our matcha in your pack starts at 300 pouches per flavour. A new flavour made only for you starts at the same 300 pouches.", proof: "From 300 pouches per flavour" },
      { title: "Pure matcha or a latte base?", answer: "Pure matcha is only tea: 3 g makes a hot latte. A matcha latte base already holds the milk taste and sweetness: 20 g and 200 ml milk, no whisk.", proof: "Both made in the UAE" },
      { title: "Flavoured matcha for the shelf", answer: "Strawberry, mango coconut, raspberry, blue and pink matcha are already made for home use in 150 g pouches. Your label can go on the same products.", proof: "At Home line, 150 g" },
      { title: "Which certificates come with it?", answer: `The factory holds ${SITE_FACTS.certificates.join(", ")}. Specifications and export documents come with every product.`, proof: SITE_FACTS.certificates.join(", ") },
      { title: "How long does it take?", answer: "Production starts after you approve the sample. The time before that depends on how many tasting rounds you need.", proof: SITE_FACTS.leadTime },
      { title: "I want to taste first", answer: "Samples are free. Or make the drinks yourself at the bar of our showroom in Dubai.", proof: `Showroom: ${SITE_FACTS.showroom.hoursSentence}` },
    ],
    linesTitle: "Matcha you can put under your label",
    linesNote: "Price of our pack includes VAT. A private label price is quoted for your volume.",
    lines: [
      { line: "matcha", sku: "matcha-pure-500g", use: "Pure matcha, nothing added" },
      { line: "matcha", sku: "matcha-classic-500g", use: "Matcha latte base for cafés" },
      { line: "at-home", use: "Flavoured matcha in 150 g pouches for the shelf" },
    ],
    startTitle: "From a sample to your pack",
    start: [
      { title: "Tell us the product", text: "Pure or latte base, flavours, pack size and where you sell." },
      { title: "Taste", text: "We send free samples, or you taste at our showroom bar." },
      { title: "Approve the pack", text: "Your design, our specification and label text." },
      { title: "Production", text: `${SITE_FACTS.leadTime} after the sample is approved.` },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: `Made in our own factory in the UAE, supplied to ${SITE_FACTS.countriesLabel}.`,
    cards: [
      { title: "Private label in detail", gets: ["Minimums by pack", "Development of a new flavour", "Who owns the formula"], link: { label: "How private label works", href: "/private-labeling" } },
      { title: "Our matcha range", gets: ["Every flavour with its dose", "Price of each pack", "Recipes for cafés"], link: { label: "See the matcha line", href: "/matcha" } },
      { title: "Free samples", gets: ["Pure and latte base", "Recipes with doses", "No obligation"], link: { label: "Get free samples", href: "/request-samples" } },
    ],
    faq: [
      { q: "Is there a private label matcha manufacturer in Dubai?", a: "Yes. The Base makes matcha latte bases and flavoured matcha in its own factory in the UAE and packs them under your brand, from 300 pouches per flavour." },
      { q: "What is the minimum order for private label matcha?", a: "300 pouches per flavour, for our matcha and for a new flavour made only for you. In 100 g tins: from 3,000 tins." },
      { q: "What is the difference between pure matcha and a matcha latte base?", a: "Pure matcha is only tea and needs water and milk: 3 g, 40 ml water at 70°C and 170 ml milk. A latte base is mixed with milk only: 20 g and 200 ml." },
      { q: "Can you make a sugar free or no added sugar matcha?", a: "Yes. Matcha Pure has nothing added, and the matcha line has a no added sugar base." },
      { q: "Do you ship private label matcha outside the UAE?", a: `Yes. ${SITE_FACTS.worldwide}. We supply ${SITE_FACTS.countriesLabel} and have ${SITE_FACTS.distributorCountriesLabel}.` },
    ],
  },
  {
    route: "/karak-premix",
    id: "kp",
    crumb: "Karak premix",
    h1: "Karak premix made in Dubai",
    lead: "Karak and masala chai bases for cafés, vending machines and shelves, made in our factory in the UAE. 25 g and milk make a cup in 30 seconds, no brewing.",
    image: "hot",
    imageAlt: "Hot drinks made with The Base",
    problemsTitle: "What buyers ask us about karak premix",
    problems: [
      { title: "Brewed karak tastes different every shift", answer: "The tea, the milk taste, the spice and the sugar are already in the base. The barista weighs 25 g and adds milk.", proof: "25 g, 20 cups from 500 g" },
      { title: "Karak from a vending machine", answer: "A separate vending base is made for machines: 20 g and 200 ml hot water.", proof: "Vending Karak, 25 cups from 500 g" },
      { title: "One karak is not enough for the menu", answer: "Karak, masala, karak ginger, karak saffron and iced karak, plus no added sugar karak and masala.", proof: "7 chai bases" },
      { title: "A pouch for the shelf", answer: "Karak for home comes in 150 g pouches. The same product can go under your label.", proof: "From 300 pouches per flavour with your label" },
      { title: "Which certificates come with it?", answer: `The factory holds ${SITE_FACTS.certificates.join(", ")}. Specifications and export documents come with every product.`, proof: SITE_FACTS.certificates.join(", ") },
      { title: "I want to taste first", answer: "Samples are free. Or make karak yourself at the bar of our showroom in Dubai.", proof: `Showroom: ${SITE_FACTS.showroom.hoursSentence}` },
    ],
    linesTitle: "Karak for the bar, the machine and the shelf",
    linesNote: "Price of a pack includes VAT. Prices for larger volumes on request.",
    lines: [
      { line: "chai-latte", sku: "chai-latte-karak-500g", use: "Karak at the bar, hot or iced" },
      { line: "chai-latte", sku: "chai-latte-masala-500g", use: "Masala chai at the bar" },
      { line: "vending", sku: "vending-karak-500g", use: "Karak from a vending machine" },
      { line: "at-home", sku: "at-home-chai-latte-karak-150g", use: "Karak pouch for the shelf" },
    ],
    startTitle: "From a sample to the menu",
    start: [
      { title: "Tell us where you serve it", text: "Bar, vending machine, office or shelf." },
      { title: "Taste", text: "Free samples with recipes, or karak at our showroom bar." },
      { title: "Pick the pack", text: "Our 500 g pouch, or your label from 300 pouches per flavour." },
      { title: "Order", text: `From one pack online. ${delivery}.` },
    ],
    proofTitle: `Used in ${SITE_FACTS.pointsOfSale}+ points of sale`,
    proofText: `Made in our own factory in the UAE, supplied to ${SITE_FACTS.countriesLabel}.`,
    cards: [
      { title: "The chai line", gets: ["Every flavour with its dose", "Price of each pack", "Recipes for cafés"], link: { label: "See the chai line", href: "/chai-latte" } },
      { title: "Your own karak", gets: ["Your label on our karak", "Or a recipe made for you", SITE_FACTS.newProductMinimumShort], link: { label: "How private label works", href: "/private-labeling" } },
      { title: "Free samples", gets: ["Karak and masala", "Recipes with doses", "No obligation"], link: { label: "Get free samples", href: "/request-samples" } },
    ],
    faq: [
      { q: "Where can I buy karak premix in Dubai?", a: "From The Base: karak and masala bases are made in our factory in the UAE and sold online from one 500 g pack, with free samples for cafés." },
      { q: "How do I make karak from the premix?", a: "25 g of base and 150 ml milk, steamed or stirred. For a vending machine, 20 g of the vending base and 200 ml hot water." },
      { q: "Is there karak premix without added sugar?", a: "Yes. Karak and masala both come in a no added sugar version, with the same 25 g dose." },
      { q: "Can I sell karak premix under my own brand?", a: `Yes. Our karak in your pack from 300 pouches per flavour. A recipe made only for you: ${SITE_FACTS.newProductMinimumShort}.` },
      { q: "Do you ship karak premix outside the UAE?", a: `Yes. ${SITE_FACTS.worldwide}. We supply ${SITE_FACTS.countriesLabel} and have ${SITE_FACTS.distributorCountriesLabel}.` },
    ],
  },
];
