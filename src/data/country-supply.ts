import type { TranslatedLanguage } from "@/i18n/languages";

/**
 * One page per export country: who answers, what the border asks for and which
 * label the pack needs. Facts come from our import guides on the blog, each with
 * its sources; a country gets a page only when it has facts of its own, so the
 * pages are not one text with the name swapped.
 */
export type CountrySupply = {
  slug: string;
  code: string;
  name: string;
  /** "in Kazakhstan", "in Oman". */
  where: string;
  /** Who checks imported food, in one line. */
  authority: string;
  /** What the importer files before the first sale. */
  rules: readonly string[];
  label: string;
  /** Where our own documents answer that country's rule. */
  ourAnswer: string;
  guide: { href: string; label: string };
  languages: readonly TranslatedLanguage[];
};

export const COUNTRY_SUPPLY: readonly CountrySupply[] = [
  {
    slug: "kazakhstan",
    code: "KZ",
    name: "Kazakhstan",
    where: "in Kazakhstan",
    authority: "Food is checked under the Eurasian Economic Union rules, TR CU 021/2011 for safety and TR CU 022/2011 for labels.",
    rules: [
      "An EAC declaration of conformity for each product, filed by the manufacturer or its authorised representative in the union",
      "Testing by an accredited body to support the declaration",
      "One declaration lets the product circulate in Kazakhstan and Kyrgyzstan as well",
    ],
    label: "Kazakh and Russian. A two language sticker over the original label is the usual way, applied before the goods enter the country.",
    ourAnswer: "We send the specification, test reports, HACCP, ISO 22000 and Halal certificates for each SKU, and agree with the distributor who holds the declaration.",
    guide: { href: "/blog/import-drink-premix-kazakhstan-eac", label: "Importing drink premix to Kazakhstan: EAC steps" },
    languages: ["kk", "ru"],
  },
  {
    slug: "kyrgyzstan",
    code: "KG",
    name: "Kyrgyzstan",
    where: "in Kyrgyzstan",
    authority: "Kyrgyzstan is in the Eurasian Economic Union, so food follows the same TR CU 021/2011 and 022/2011 rules as Kazakhstan.",
    rules: [
      "An EAC declaration of conformity for each product",
      "A declaration already made for Kazakhstan covers Kyrgyzstan too",
      "Labels follow TR CU 022/2011",
    ],
    label: "Russian, plus the state language where national law asks for it. Check the final sticker with your customs broker before printing.",
    ourAnswer: "If you already import our bases to Kazakhstan, the same declaration and documents work for Kyrgyzstan.",
    guide: { href: "/blog/import-drink-premix-kazakhstan-eac", label: "EAC steps for drink premix in the Eurasian Economic Union" },
    languages: ["ky", "ru"],
  },
  {
    slug: "uzbekistan",
    code: "UZ",
    name: "Uzbekistan",
    where: "in Uzbekistan",
    authority: "Uzbekistan is not in the Eurasian Economic Union. Food is controlled by the Committee for Sanitary and Epidemiological Welfare.",
    rules: [
      "A sanitary and epidemiological conclusion per product, filed at my.gov.uz, about two weeks with lab tests",
      "Since 1 June 2026 products from plants certified under FSSC 22000, IFS, BRCGS or SQF are imported without that conclusion",
      "Stock must arrive with at least 60% of its shelf life left",
    ],
    label: "A label sample in Uzbek, Latin script, is asked for with applications, and safety information must be given in Uzbek.",
    ourAnswer: "Our factory is BRCGS certified, a GFSI scheme, so ask us for the certificate and its scope before you file anything. Order against a production date we agree, so the stock crosses the border with most of its shelf life.",
    guide: { href: "/blog/import-drink-premix-uzbekistan", label: "Importing drink premix to Uzbekistan: SES, shelf life and labels" },
    languages: ["uz", "ru"],
  },
  {
    slug: "qatar",
    code: "QA",
    name: "Qatar",
    where: "in Qatar",
    authority: "The Food Safety Department of the Ministry of Public Health registers food in the Watheq system and inspects it at the port.",
    rules: [
      "The importing company is registered in Watheq first",
      "Every flavour and pack size is registered as its own product",
      "Registered goods can still be inspected and sampled at the border",
    ],
    label: "Arabic under QS GSO 9. English can sit next to it if it says the same thing.",
    ourAnswer: "We send the specification, the label file and the Halal certificate for each SKU you register. Check the Arabic text with your clearing agent before the first print run.",
    guide: { href: "/blog/import-drink-premix-qatar-kuwait", label: "Importing drink premix to Qatar and Kuwait" },
    languages: ["ar"],
  },
  {
    slug: "kuwait",
    code: "KW",
    name: "Kuwait",
    where: "in Kuwait",
    authority: "The Public Authority for Food and Nutrition handles registration on the Raqeb platform, halal control and lab tests.",
    rules: [
      "An import licence from the Ministry of Commerce and Industry and registration with the Chamber of Commerce",
      "Each product registered on Raqeb before the first shipment",
      "A health certificate issued before the goods leave the country of origin",
    ],
    label: "Arabic under GCC labelling standards, English alongside.",
    ourAnswer: "Tell us the country when you order, so the export papers, the health certificate included, are ready before the goods leave the UAE.",
    guide: { href: "/blog/import-drink-premix-qatar-kuwait", label: "Importing drink premix to Qatar and Kuwait" },
    languages: ["ar"],
  },
  {
    slug: "oman",
    code: "OM",
    name: "Oman",
    where: "in Oman",
    authority: "The Food Safety and Quality Center (FSQC) registers each food product and inspects it at the border. Clearance goes through Bayan.",
    rules: [
      "One FSQC registration per product, with lab report, label file, health certificate and shelf life",
      "Label approval lasts five years unless the formula changes",
      "From 1 July 2027 halal certificates must come from a body FSQC has designated",
    ],
    label: "All mandatory information in Arabic under OS GSO 9. A permanent Arabic sticker is accepted if it does not cover the dates.",
    ourAnswer: "Ask us which body issued our Halal certificate and its FSQC status before you plan deliveries after mid 2027. We send it in writing.",
    guide: { href: "/blog/import-drink-premix-oman-fsqc", label: "Importing drink premix to Oman: FSQC, halal and labels" },
    languages: ["ar"],
  },
  {
    slug: "bahrain",
    code: "BH",
    name: "Bahrain",
    where: "in Bahrain",
    authority: "The Food Control Section of the Ministry of Health inspects imported food at Khalifa Bin Salman Port, Air Cargo and King Fahd Causeway.",
    rules: [
      "Commercial registration for food trade through Sijilat and a health surveillance certificate",
      "Regular drink bases are not registered one by one, unlike energy drinks or baby food",
      "Each shipment can be sampled, and goods wait at the port until results come back",
    ],
    label: "Arabic under GSO 9. Dates cannot be on stickers, and each pack shows one production and one expiry date.",
    ourAnswer: "Tell us the goods go to Bahrain before production, so the dates are printed on the pack and not added on a sticker.",
    guide: { href: "/blog/import-drink-premix-bahrain-food-control", label: "Importing drink premix to Bahrain: licences, labels and checks" },
    languages: ["ar"],
  },
];

export const supplyRoute = (slug: string) => `/supply/${slug}`;
