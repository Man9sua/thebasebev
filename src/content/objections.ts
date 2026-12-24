import { SITE_FACTS } from "@/content/site-facts";
import { SPEC_COUNT } from "@/lib/spec-sheets";

// What an owner asks before putting a ready base on the bar. Answered in the open, with the place to check.
export const OBJECTIONS = [
  { q: "Is it full of artificial additives?", a: `Check it yourself: ${SPEC_COUNT} specifications with the full ingredient list, allergens and nutrition are open to download, with no form to fill. Some flavours use natural extracts and some use nature-identical flavourings, and the specification says which.` },
  { q: "What will guests say when they see a pouch on the bar?", a: `Guests judge the cup. The barista still pulls the espresso and steams the milk, and the base carries the flavour and the sweetness the way a syrup does. Our bases are used in ${SITE_FACTS.pointsOfSaleLabel}.` },
  { q: "Will a cup cost me more?", a: "You see it before you order: every product page and the price list show the cost of the base for one cup, and the calculator adds milk, cup and lid. Nothing is thrown away at the end of the day, because the base is dry." },
] as const;
