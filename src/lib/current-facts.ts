import { SITE_FACTS } from "@/content/site-facts";

// The Tilda export still carries retired numbers and outdated claims. The
// export stays untouched; every served page is corrected here against
// src/content/site-facts.ts.
const SALES = SITE_FACTS.phones.sales;
const RETIRED_PHONES: [string, string][] = [
  ["+971-50-989-0429", "+971-52-966-0133"],
  ["+971 50 989 0429", SALES.label],
  ["+971 58 932 7887", SALES.label],
  ["58 932 7887", "52 966 0133"],
  ["50 989 0429", "52 966 0133"],
  ["971509890429", SALES.digits],
  ["971589327887", SALES.digits],
  ["0509890429", "0529660133"],
  ["0589327887", "0529660133"],
  ["509890429", "529660133"],
  ["589327887", "529660133"],
];
const RETIRED_CLAIMS: [RegExp, string][] = [
  [/\b16 product lines\b/g, SITE_FACTS.productLinesLabel],
  [/\b16 Product Lines\b/g, "24 Product Lines"],
  [/Sixteen lines/g, "24 lines"],
  [/\bsixty markets\b/gi, SITE_FACTS.countriesLabel],
  [/<strong>beverage costs by up to 50%<\/strong>/g, "<strong>beverage costs</strong>"],
  [/beverage costs by up to 50%/g, "beverage costs"],
  [/costs drop by up to 50%/g, "costs drop"],
  [/\b2025 ©/g, `© ${new Date().getFullYear()}`],
  // Lead-form popups carry an image whose alt text says "Careers form".
  [/alt=(['"])Careers form[^'"]*\1/g, 'alt="Request samples and prices from The Base"'],
  [/©\s?2025\b/g, `© ${new Date().getFullYear()}`],
  // CEO decisions, December 2026: catalogue products from one pack, minimum only for new products.
  [/\bNo minimum order\b/g, SITE_FACTS.minimumOrder],
  [/\bno minimum order\b/g, "orders from one pack"],
  [/\bNo MOQ\b/gi, SITE_FACTS.minimumOrder],
  [/\bMOQ 500 ?KG\b/gi, SITE_FACTS.newProductMinimumShort],
  [/\b1,800 tons\b/g, SITE_FACTS.annualProductionValue],
  [/\b(?:14|45) days\b(?= from approved sample| to launch)/g, "15 days"],
  [/\b22 (?:product )?categories\b/g, SITE_FACTS.productLinesLabel],
  [/\b14 Days to Commercial Reality\b/g, "From 15 Days to Commercial Reality"],
  [/From 2,000 units per SKU/g, SITE_FACTS.newProductMinimumShort],
  // The brand is always "The Base", never shouted.
  [/(?<![A-Za-z])the Base(?![a-z])/g, "The Base"],
  [/THE BASE BEVERAGE/g, "The Base Beverage"],
  [/THE BASE(?! BEVERAGE)/g, "The Base"],
  [/\b(?:more than )?16 lines\b/g, "24 product lines"],
];

export function applyCurrentFacts(source: string) {
  let out = source;
  for (const [from, to] of RETIRED_PHONES) out = out.replaceAll(from, to);
  for (const [pattern, to] of RETIRED_CLAIMS) out = out.replace(pattern, to);
  return out;
}
