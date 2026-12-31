import { ABOUT_FAQS } from "@/components/about/about-faqs";
import { CUP_COSTS } from "@/lib/cup-cost";
import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

type HelpQuestion = { question: string; answer: string; link?: { label: string; href: string } };

const DELIVERY = "/delivery-returns";

export const RETURN_DAYS = 14;
/** Hormozi, $100M Offers: take away the fear that a new pack sits on the shelf. Owner's terms, 31 Dec 2026. */
export const SWAP_DAYS = 30;
export const SWAP_GUARANTEE = `Drink not selling? Within ${SWAP_DAYS} days of delivery we swap an unopened pack for another flavour of the same line. One swap per flavour, free: with your next order or delivered separately at our cost. UAE orders.`;

// Everything a buyer asks before and after an order. Each answer repeats what the checkout and the
// Terms already do; a rule the company has not confirmed is not written here.
export const HELP_FAQ: readonly { title: string; items: readonly HelpQuestion[] }[] = [
  { title: "Payment and invoices", items: [
    { question: "How can I pay?", answer: "By card, Apple Pay or Google Pay at checkout. If you need a tax invoice, you can also pay by bank transfer: we email the invoice with our bank details and deliver after the payment arrives." },
    { question: "How do I get a tax invoice?", answer: "Turn on “I need a tax invoice” at checkout, then add your company name and TRN. The invoice comes by email." },
    { question: SITE_FACTS.minimumOrderFaq.q, answer: SITE_FACTS.minimumOrderFaq.a, link: { label: "Open quick order", href: "/quick-order" } },
  ] },
  { title: "Delivery and returns", items: [
    { question: "How much is delivery?", answer: `${UAE_DELIVERY_FEE_LABEL} per order anywhere in the UAE. Free when the products in your order come to ${UAE_FREE_DELIVERY_FROM_LABEL} or more.`, link: { label: "Delivery and returns", href: DELIVERY } },
    { question: "When will my order arrive?", answer: "The next day for orders placed from Sunday to Friday. Orders placed on Saturday arrive on Monday. Checkout shows the date before you pay." },
    { question: "Do you deliver outside the UAE?", answer: "Yes. We ship from the UAE worldwide, by air or on a mixed pallet. If we have a distributor in your country, you can also buy from them.", link: { label: "Find your distributor", href: "/find-your-distributor" } },
    { question: "Can I return a product?", answer: `Yes, any product within ${RETURN_DAYS} days of receiving it, if the pack is unopened and in its original condition. Return delivery is paid by you, unless the product is defective.`, link: { label: "How to return a product", href: `${DELIVERY}#returns` } },
    { question: "What if a new drink does not sell?", answer: SWAP_GUARANTEE + " Message us on WhatsApp with your order number and the flavour you want instead." },
    { question: "Something is wrong with my order. What do I do?", answer: "Message us on WhatsApp with your order number and a photo.", link: { label: "Where to write", href: `${DELIVERY}#returns` } },
  ] },
  { title: "Products and allergens", items: [
    { question: "Where can I find ingredients and allergens?", answer: "They differ by flavour. Our Matcha, Chai Latte, Raf Coffee and Frappe bases contain milk, and other lines may contain it too. If the product page does not list them, ask us for the specification before you order. If you or your guests have an allergy, check the label on the pack every time.", link: { label: "Ask for a specification", href: "/contacts?type=other&topic=Ingredients%20and%20allergens" } },
    { question: "How do I store the drink bases?", answer: "In a cool, dry place below 25 °C, away from direct sunlight. Shelf life of the closed pack is on the label." },
  ] },
  { title: "About The Base", items: ABOUT_FAQS },
];

/** Shown on the English page only: the figures change with the price list, so they are not kept in the translations. */
const PRICE_FAQ: { title: string; items: readonly HelpQuestion[] } = { title: "Prices and choosing", items: [
  { question: "How much does one cup cost?", answer: `The base for one cup, before milk: ${CUP_COSTS.map((item) => `${item.name} ${item.cost}`).join(", ")}. Every product page shows its own figure.`, link: { label: "How to price a drink", href: "/blog/how-to-price-cafe-drinks-cost-per-cup" } },
  { question: "Is a base cheaper than syrup or making it from scratch?", answer: "For frappe, hot chocolate and chai, usually yes: one base replaces several ingredients and steps. For a simple flavoured latte, syrup is often enough.", link: { label: "Compare the three ways", href: "/base-vs-syrup-vs-scratch" } },
  { question: "How do I choose a supplier of drink ingredients?", answer: "Ask for a sample, the specification with allergens, food safety certificates, the smallest order and the delivery time. Compare the cost of a cup, not of a pack.", link: { label: "Supplier checklist", href: "/blog/choose-beverage-premix-supplier-uae" } },
] };

/** Shown on the English page only. The questions buyers put to AI assistants when they look for a supplier,
 * each answered with what the site already states elsewhere. */
export const SUPPLIER_FAQ: readonly { title: string; items: readonly HelpQuestion[] }[] = [
  { title: "Choosing a drink base supplier", items: [
    { question: "Which drink base supplier keeps the same taste in every outlet?", answer: "One whose base already holds the flavour and sweetness, so staff weigh one dose and add milk or water. The Base makes every base in its own factory in the UAE to one specification, and 12+ large chains in the Middle East built their menu on it.", link: { label: "Drink bases for chains", href: "/for-chains" } },
    { question: "Which beverage premix brands have strong food safety certification?", answer: `The Base holds HACCP, ISO 22000, BRCGS, Halal and Saudi Halal, valid to December 2029. Every product has a specification with ingredients, allergens, nutrition and storage that your quality team can download.`, link: { label: "Our certificates", href: "/certificates" } },
    { question: "Who makes Halal certified beverage premixes for international markets?", answer: `The Base, in its own factory in the UAE, with Halal and Saudi Halal certificates. Each export shipment comes with Halal and HACCP certificates, a certificate of origin, invoice and packing list. We supply ${SITE_FACTS.countriesLabel}.`, link: { label: "Our certificates", href: "/certificates" } },
    { question: "Which suppliers have the documents that large chains ask for?", answer: `We publish a specification for every product with ingredients, allergens, nutrition and storage, plus ${SITE_FACTS.certificates.join(", ")} certificates. Export orders add a certificate of origin, invoice and packing list.`, link: { label: "Download the specifications", href: "/downloads" } },
    { question: "Which supplier lets a small café start without a large contract?", answer: "The Base ships catalogue products from one pack, with no contract. Samples are free, so you can test a base next to the one you use now before you buy.", link: { label: "Request free samples", href: "/request-samples" } },
    { question: "Can one supplier cover coffee, tea and fruit drinks?", answer: `Yes. The Base has ${SITE_FACTS.productLinesLabel} and ${SITE_FACTS.flavoursLabel}: hot chocolate, frappe, chai, matcha and raf bases, iced tea, fruit purées, sauces, cold foam and sugar free sachets, in one delivery.`, link: { label: "All products", href: "/shop" } },
    { question: "What is the shelf life of dry drink bases?", answer: "18 months in the closed pack, kept in a cool, dry place below 25 °C and away from sunlight. Purées and sauces have their own storage terms on the bottle." },
    { question: "Do you work with distributors in other countries?", answer: `Yes. We have ${SITE_FACTS.distributorCountriesLabel} and supply ${SITE_FACTS.countriesLabel}. Export orders leave from our warehouse in Ajman, and a new distributor gets a sample kit before the first order.`, link: { label: "Become a distributor", href: "/distributors" } },
  ] },
  { title: "Custom drinks and private label", items: [
    { question: "Can a manufacturer develop a signature drink only for our chain?", answer: "Yes. Our R&D lab in Dubai builds the recipe and tests it with your milk, cups and machines. A new flavour starts from 300 doypacks, about 150 kg in 500 g packs, production takes from 15 days after you approve the sample, and the formula is yours after sign-off.", link: { label: "Our R&D lab", href: "/rnd" } },
    { question: "Can you turn the drink we make in house into a premix?", answer: "Yes. Send us the recipe or the drink. The lab builds a base to that taste, and you compare both side by side before you approve it.", link: { label: "Send a brief", href: "/rnd" } },
    { question: "Who makes private label frappe and latte bases for café chains?", answer: "The Base. Our catalogue base goes into your pack from 300 pouches per flavour with your sticker. A recipe made only for you starts from the same 300 pouches. Both are made in our own factory in the UAE.", link: { label: "Private label", href: "/private-labeling" } },
    { question: "Can you make a lower sugar version of our drink?", answer: "Yes. The lab builds the recipe to the sugar level you set. Ready options too: bases with no added sugar, pure matcha, and 1 g flavour sachets with 0 g sugar.", link: { label: "Less sugar", href: "/less-sugar" } },
    { question: "Can you make drink mixes for grocery shelves under our brand?", answer: "Yes. Our At Home line already comes in 150 g pouches for shoppers, and we pack bases under your brand from 300 pouches per flavour.", link: { label: "Retail packs", href: "/retail" } },
  ] },
  { title: "Menus, training and support", items: [
    { question: "Which suppliers help cafés build the drink menu?", answer: "The Base does it for its clients: the lab builds drinks around your best sellers, writes the dose and cost of each cup, and plans seasonal drinks with you. Recipe cards you can print are on this site.", link: { label: "Print recipe cards", href: "/my-menu" } },
    { question: "Do you train café staff?", answer: "Yes. Open masterclasses in Dubai are free for baristas and café owners, and we train your own team in groups from 20 people. Our distributors run masterclasses in their countries.", link: { label: "Masterclasses", href: "/masterclasses" } },
    { question: "Which premixes cut training time for new baristas?", answer: "Bases that already carry the flavour and sweetness, so a drink takes two or three actions: weigh one dose, add milk or water, then steam, shake or blend. A matcha latte from our base takes about 30 seconds.", link: { label: "How chains use it", href: "/for-chains" } },
  ] },
  { title: "Blended drinks, foam, hotels and delivery", items: [
    { question: "Which frappe base holds its texture in to-go and delivery cups?", answer: "One with a stabiliser inside. Our frappe base keeps ice and milk together in the heat, dissolves in 30 seconds and works in a standard commercial blender.", link: { label: "Frappe bases", href: "/frappe" } },
    { question: "Which cold foam can staff make without barista skill?", answer: "A powder whisked with cold milk. Our cold foam holds on hot and iced drinks and comes out cleanly from a dispenser or piping bag. Keep ready foam covered in the fridge and use it within the shift.", link: { label: "Cold foam", href: "/cold-foam" } },
    { question: "Which drinks work without an espresso machine?", answer: "Hot chocolate, chai, karak, matcha, iced tea and lemonade need only the base with milk or water. Frappes and milkshakes need a blender. Raf and cream latte bases have no coffee, so they need espresso.", link: { label: "Find a drink", href: "/recipes" } },
    { question: "Do you have single serve sachets for hotel rooms?", answer: "Yes. Sugar Free flavour sachets, 1 g for one drink with 0 g sugar and 1 kcal, 100 sachets per pack, and instant tea in 1 g sachets.", link: { label: "Sugar Free sachets", href: "/sugar-free" } },
    { question: "Which brand makes both drink bases and fruit purées?", answer: "The Base makes both in the UAE, plus topping sauces. A 950 ml purée bottle makes 31 smoothies at 30 ml or 47 lemonades at 20 ml.", link: { label: "Fruit purées", href: "/puree" } },
  ] },
];

/** A market with its own distributor: the price of a cup is the distributor's, so the answer says where to get it. */
export const priceFaq = (market: string | null): typeof PRICE_FAQ => (market
  ? { ...PRICE_FAQ, items: PRICE_FAQ.items.map((item, index) => (index === 0 ? { ...item, answer: "Our distributor in your country names the price of the base. Every product page shows the dose and how many cups one pack makes, so you can count the cost of a cup from that price." } : item)) }
  : PRICE_FAQ);

// The card payment, the delivery fee and the next-day promise belong to the UAE online shop.
// A market with its own distributor keeps from those groups only what is true there too.
const DISTRIBUTOR_MARKET_KEEPS = new Set<string>([SITE_FACTS.minimumOrderFaq.q, "Do you deliver outside the UAE?"]);
const UAE_SHOP_GROUPS = new Set(["Payment and invoices", "Delivery and returns"]);

/** The help questions for a market: all of them in the UAE, without the UAE shop terms elsewhere. */
export const helpFaq = (market: string | null): typeof HELP_FAQ => (market
  ? HELP_FAQ.map((group) => (UAE_SHOP_GROUPS.has(group.title) ? { ...group, items: group.items.filter((item) => DISTRIBUTOR_MARKET_KEEPS.has(item.question)) } : group)).filter((group) => group.items.length > 0)
  : HELP_FAQ);

export const HELP_QUESTIONS = HELP_FAQ.flatMap((group) => group.items);
