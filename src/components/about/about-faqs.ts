// Shown on /about-us and in the last group of /faq, and published as FAQPage markup on both.
// Short, self-contained answers so search and AI assistants can quote them as is.
import { SITE_FACTS } from "@/content/site-facts";

export const ABOUT_FAQS = [
  { question: "Who makes beverage premix powders in the UAE?", answer: "The Base Beverage LLC (The Base) manufactures dry beverage bases in its own UAE factory, with an R&D lab in Dubai and a team of beverage technologists with 20 years of experience. The range covers 600+ flavours across 24 product lines, including frappe, chai latte, matcha, hot chocolate, milkshake and iced tea bases." },
  { question: "Is there a HoReCa drink ingredients supplier in Dubai that ships from one pack?", answer: "Yes. The Base supplies cafes, hotels and restaurants from its Al Quoz showroom in Dubai, with orders from one pack, next-day UAE delivery Monday to Saturday and free samples." },
  { question: "Who offers private label beverage powders in the UAE?", answer: "The Base develops custom drink powders and packs them under the client's brand. The client owns the formula." },
  { question: "Are The Base products Halal certified?", answer: "Yes. Products are Halal, HACCP and ISO 22000 certified." },
  { question: "Where does The Base export?", answer: "The Base supplies more than 5,000 points of sale in 26 countries across the GCC, the Middle East, Africa, Europe and Asia, through direct supply and distributors." },
  { question: "How can a cafe test the products?", answer: `Request free samples at ${SITE_FACTS.email} or visit the showroom in ${SITE_FACTS.showroom.area}, ${SITE_FACTS.showroom.city}, Monday to Saturday 9:00 to 18:00.` },
] as const;
