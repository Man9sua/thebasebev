import { SITE_FACTS } from "@/content/site-facts";
import { SPEC_COUNT } from "@/lib/spec-sheets";

// What an owner asks before putting a ready base on the bar. Answered in the open, with the place to check.
export const OBJECTIONS = [
  { q: "What is in the base?", a: `${SPEC_COUNT} specifications with ingredients, allergens and nutrition are open to download, no form. Each one says if the flavour is a natural extract or nature-identical.` },
  { q: "Will guests notice?", a: `They judge the cup. The barista still pulls the espresso and steams the milk. The base gives flavour and sweetness, as a syrup does. Our bases are used in ${SITE_FACTS.pointsOfSaleLabel}.` },
  { q: "What does one cup cost?", a: "Every product page shows the base cost per cup. The calculator adds milk, cup and lid. A dry base does not spoil at the end of the day." },
] as const;
