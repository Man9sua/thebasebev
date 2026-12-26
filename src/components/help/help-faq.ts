import { ABOUT_FAQS } from "@/components/about/about-faqs";
import { CUP_COSTS } from "@/lib/cup-cost";
import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

export type HelpQuestion = { question: string; answer: string; link?: { label: string; href: string } };

const DELIVERY = "/delivery-returns";

export const RETURN_DAYS = 14;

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
    { question: "Do you deliver outside the UAE?", answer: "Online orders are delivered in the UAE only. In other countries you can buy from our distributors.", link: { label: "Find your distributor", href: "/find-your-distributor" } },
    { question: "Can I return a product?", answer: `Yes, any product within ${RETURN_DAYS} days of receiving it, if the pack is unopened and in its original condition. Return delivery is paid by you, unless the product is defective.`, link: { label: "How to return a product", href: `${DELIVERY}#returns` } },
    { question: "Something is wrong with my order. What do I do?", answer: "Message us on WhatsApp with your order number and a photo.", link: { label: "Where to write", href: `${DELIVERY}#returns` } },
  ] },
  { title: "Products and allergens", items: [
    { question: "Where can I find ingredients and allergens?", answer: "They differ by flavour. Our Matcha, Chai Latte, Raf Coffee and Frappe bases contain milk, and other lines may contain it too. If the product page does not list them, ask us for the specification before you order. If you or your guests have an allergy, check the label on the pack every time.", link: { label: "Ask for a specification", href: "/contacts?type=other&topic=Ingredients%20and%20allergens" } },
    { question: "How do I store the drink bases?", answer: "In a cool, dry place below 25 °C, away from direct sunlight. Shelf life of the closed pack is on the label." },
  ] },
  { title: "About The Base", items: ABOUT_FAQS },
];

/** Shown on the English page only: the figures change with the price list, so they are not kept in the translations. */
export const PRICE_FAQ: { title: string; items: readonly HelpQuestion[] } = { title: "Prices and choosing", items: [
  { question: "How much does one cup cost?", answer: `The base for one cup, before milk: ${CUP_COSTS.map((item) => `${item.name} ${item.cost}`).join(", ")}. Every product page shows its own figure.`, link: { label: "How to price a drink", href: "/blog/how-to-price-cafe-drinks-cost-per-cup" } },
  { question: "Is a base cheaper than syrup or making it from scratch?", answer: "It depends on the drink. For a flavoured latte syrup is often enough. For frappe, hot chocolate or chai a base replaces several ingredients and steps.", link: { label: "Compare the three ways", href: "/base-vs-syrup-vs-scratch" } },
  { question: "How do I choose a supplier of drink ingredients?", answer: "Ask for a sample, the specification with allergens, food safety certificates, the smallest order and the delivery time. Compare the cost of a cup, not of a pack.", link: { label: "Supplier checklist", href: "/blog/choose-beverage-premix-supplier-uae" } },
] };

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
