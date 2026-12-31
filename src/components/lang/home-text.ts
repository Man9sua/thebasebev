import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

// The texts of the translated home page as data: the test asks every language for each of them,
// so a changed English text cannot stay English on a translated page unnoticed.
export const HOME_NUMBERS = [
  { value: "600+", text: "flavours in 24 product lines" },
  { value: "26", text: "countries we supply" },
  { value: "5000+", text: "points of sale" },
  // Counted from the sample the client approved, as everywhere on the site.
  { value: "15", text: "days from the approved sample to production" },
];

export const HOME_BUSINESS = [
  { title: "Coffee shops", text: "Free samples, recipes with exact doses and help with your drinks menu.", href: "/request-samples", link: "Get free samples" },
  { title: "Chains and brands", text: "Our lab develops a drink for you, our factory makes it and packs it under your brand.", href: "/private-labeling", link: "Private label" },
  { title: "Distributors", text: "Up to 40% margin, a sample kit and training for your team.", href: "/distributors", link: "Terms for distributors" },
];

export const HOME_FAQ = [
  // One answer about the minimum order for every page and every language.
  SITE_FACTS.minimumOrderFaq,
  { q: "Are your products certified?", a: "Yes. Products are Halal, HACCP, ISO 22000 and BRCGS certified." },
  { q: "How much is delivery in the UAE?", a: `${UAE_DELIVERY_FEE_LABEL} per order anywhere in the UAE. Free when the products in your order come to ${UAE_FREE_DELIVERY_FROM_LABEL} or more.` },
  { q: "Do you deliver outside the UAE?", a: "Yes. We ship from the UAE worldwide, by air or on a mixed pallet. If we have a distributor in your country, you can also buy from them." },
];
