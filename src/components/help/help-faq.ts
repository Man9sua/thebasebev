import { ABOUT_FAQS } from "@/components/about/about-faqs";
import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

export type HelpQuestion = { question: string; answer: string; link?: { label: string; href: string } };

const DELIVERY = "/delivery-returns";

export const RETURN_DAYS = 7;

// Everything a buyer asks before and after an order. Each answer repeats what the checkout and the
// Terms already do; a rule the company has not confirmed is not written here.
export const HELP_FAQ: readonly { title: string; items: readonly HelpQuestion[] }[] = [
  { title: "Payment and invoices", items: [
    { question: "How can I pay?", answer: "By card, Apple Pay or Google Pay at checkout. If you need a tax invoice, you can also pay by bank transfer: we email the invoice with our bank details and deliver after the payment arrives." },
    { question: "How do I get a tax invoice?", answer: "Turn on “I need a tax invoice” at checkout, then add your company name and TRN. The invoice comes by email." },
    { question: "Is there a minimum order?", answer: `No minimum for products in our catalogue: you can order one pack. For a new product developed for your brand, the minimum is ${SITE_FACTS.newProductMinimumShort}.`, link: { label: "Open quick order", href: "/quick-order" } },
  ] },
  { title: "Delivery and returns", items: [
    { question: "How much is delivery?", answer: `${UAE_DELIVERY_FEE_LABEL} per order anywhere in the UAE. Free when the products in your order come to ${UAE_FREE_DELIVERY_FROM_LABEL} or more.`, link: { label: "Delivery and returns", href: DELIVERY } },
    { question: "When will my order arrive?", answer: "The next day for orders placed from Sunday to Friday. Orders placed on Saturday arrive on Monday. Checkout shows the date before you pay." },
    { question: "Do you deliver outside the UAE?", answer: "Online orders are delivered in the UAE only. In other countries you can buy from our distributors.", link: { label: "Find your distributor", href: "/find-your-distributor" } },
    { question: "Can I return a product?", answer: `Yes, if it is defective or of low quality. Contact us within ${RETURN_DAYS} days of receiving it. The pack must be unopened and in its original condition.`, link: { label: "How to return a product", href: `${DELIVERY}#returns` } },
    { question: "Something is wrong with my order. What do I do?", answer: "Message us on WhatsApp with your order number and a photo.", link: { label: "Where to write", href: `${DELIVERY}#returns` } },
  ] },
  { title: "Products and allergens", items: [
    { question: "Where can I find ingredients and allergens?", answer: "They differ by flavour. Our Matcha, Chai Latte, Raf Coffee and Frappe bases contain milk, and other lines may contain it too. If the product page does not list them, ask us for the specification before you order. If you or your guests have an allergy, check the label on the pack every time.", link: { label: "Ask for a specification", href: "/contacts?type=other&topic=Ingredients%20and%20allergens" } },
    { question: "How do I store the drink bases?", answer: "In a cool, dry place below 25 °C, away from direct sunlight. Shelf life of the closed pack is on the label." },
  ] },
  { title: "About The Base", items: ABOUT_FAQS },
];

export const HELP_QUESTIONS = HELP_FAQ.flatMap((group) => group.items);
