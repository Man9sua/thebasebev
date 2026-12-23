import { SITE_FACTS } from "@/content/site-facts";
import { SHELF } from "./shelf";

export const ROUTE = "/private-labeling";

// Three visitors, three different first steps. Each one finds itself before reading about the lab.
export const CLIENTS = [
  { title: "Coffee shop", need: "New drinks on the menu without new prep at the bar.", items: ["Ready bases, from one pack", "Recipes with doses for your cup size", "Your sticker on the pack from 300 pouches"], link: { label: "Get free samples", href: "/request-samples" } },
  { title: "Chain or franchise", need: "The same drink in every outlet, at a cost you agreed.", items: ["A taste made only for you", "Recipe cards and training for the bar team", `${SITE_FACTS.newProductMinimumShort}, launch from 15 days`], link: { label: "Tell us about your menu", href: `${ROUTE}#brief` } },
  { title: "Brand, roaster or retail", need: "A product on the shelf with your name on it.", items: [`Our bases in your pack, ${SITE_FACTS.productLinesLabel} to choose from`, "From 300 pouches per flavour", "Certificates and export documents"], link: { label: "Tell us about your product", href: `${ROUTE}#brief` } },
] as const;

export const LAB = [
  { title: "Milk drinks", make: "Matcha, chocolate, chai, raf, cream latte", choose: "Sweetness, colour, body, how it works with your milk" },
  { title: "Blended drinks", make: "Frappe, milkshake", choose: "Thickness, coffee or no coffee, how long it holds in the cup" },
  { title: "Cold drinks", make: "Iced tea, lemonades, cordials", choose: "Acidity, sweetness, still or sparkling water" },
  { title: "Foams and toppings", make: "Cold Foam, freeze-dried fruit", choose: "Flavour, density, how long it holds on the drink" },
  { title: "Syrups, sauces and purées", make: "Powder syrups, chocolate and caramel sauces, fruit purées", choose: "Flavour, sugar, pack size" },
  { title: "One-cup formats", make: "Sachets, sticks, vending powders", choose: "Dose per cup, speed, your machine" },
] as const;

// Smallest order in the client's own pack, per flavour. A size without one clear figure is not listed.
export const PACKS = [
  { pack: "Pouch", sizes: "50 g", from: "300 pouches with your sticker" },
  { pack: "Doypack", sizes: "100 g, 150 g, 500 g, 750 g, 1 kg", from: "300 pouches with your sticker" },
  { pack: "Sachet", sizes: "1 g, 5 g", from: "20,000 sachets" },
  { pack: "Small tin", sizes: "50 g, 100 g", from: "3,000 tins" },
  { pack: "Medium tin", sizes: "450 g", from: "1,000 tins" },
  { pack: "Large tin", sizes: "950 g", from: "500 tins" },
  { pack: "Stick", sizes: "10 g, 20 g", from: "100 kg" },
] as const;

export const STEPS = [
  { title: "We look at your menu", text: "What sells, what is missing, which milk and equipment you have. You get a list of drinks to test.", give: "Your menu, number of outlets, target cost per cup" },
  { title: "You taste", text: "First with our ready bases. If one fits, you can order it at once. If not, the lab makes a new one.", give: "Honest comments from your bar team" },
  { title: "The lab develops", text: "We change taste, sweetness and texture until you approve the sample on your own bar.", give: "One person who says yes" },
  { title: "We agree the cost", text: "Dose, price per cup, pack and shelf life are fixed before production, not after the launch.", give: "Your volume for the first months" },
  { title: "We produce", text: "The factory makes and packs the batch. Launch from 15 days after you approve the sample.", give: "Your logo and label texts" },
  { title: "Your team learns", text: "Recipe cards for the bar and training for baristas, so the drink tastes the same on every shift.", give: "A date before the launch" },
] as const;

export const RESULT = [
  { title: "A tasted and approved drink", text: "You sign off the sample made on your own equipment." },
  { title: "Cost of one cup", text: "Dose and price are written down before the first delivery." },
  { title: "Recipe cards for the bar", text: "One page per drink: dose, milk, time, serving." },
  { title: "Specification", text: "Ingredients, allergens, nutrition, storage and shelf life." },
  { title: "Training", text: "We show your team how to make each drink." },
  { title: "A formula that is yours", text: "What we develop for you belongs to you after sign-off." },
] as const;

export const FAQ = [
  { q: "What is the minimum order?", a: "Ready bases: one pack. Our base in your pack: 300 pouches per flavour with your sticker. A new flavour made only for you: 500 kg." },
  { q: "How much does development cost?", a: "Samples of ready bases are free. Development of a new formula is a paid service, and we credit the fee to your first production order." },
  { q: "How long does it take?", a: "Production takes from 15 days after you approve the sample. The time before that depends on how many rounds of tasting you need." },
  { q: "Who owns the formula?", a: "You do, after sign-off." },
  { q: "Are your products certified?", a: "Our factory in the UAE is certified to HACCP, ISO 22000, Halal and BRCGS." },
  { q: "Do you make ready-to-drink cans?", a: "Our lab develops the formula, and a partner line fills the cans. For a café or a chain a base for the bar is usually the quicker start: you can test the drink before you pay for cans." },
];

/** Every list on the page, for the test that looks for missing translations. */
export const PRIVATE_LABEL_TEXT = [CLIENTS.map(({ title, need, items, link }) => [title, need, items, [link.label]]), LAB, PACKS, STEPS, RESULT, FAQ, SHELF.map((item) => item.drinks)];
