import { CREDENTIALS } from "@/content/certificates";
import { publicPath, publicUrl, SITE_ORIGIN } from "@/lib/site-paths";
import fs from "node:fs";
import path from "node:path";
import { PRODUCTS } from "@/data/products";
import { ORGANIZATION_ID } from "@/lib/structured-data";
import { applyCurrentFacts } from "@/lib/current-facts";
import { SITE_FACTS } from "@/content/site-facts";

const exportRoot = path.join(process.cwd(), "tilda_export", "project12027355");

// Current company facts. The Tilda export keeps older figures and retired
// phone numbers, so the published Organization node is
// corrected here without touching the export itself.
const ORGANIZATION_PROFILE = {
  description:
    "UAE manufacturer of drink ingredients for cafes, coffee chains, hotels, restaurants, vending operators, " +
    "distributors and private label brands: powder bases, fruit purées, sauces, syrups and cold foam. Own factory in the UAE and " +
    "R&D lab in Dubai, team of beverage technologists with 20 years of experience. Works with large chains in " +
    "the GCC and worldwide; exclusive UAE distribution partner Bidfood (Bidcorp). 600+ flavours across 24 product lines, 5000+ points of sale in 26 countries. " +
    "Halal, HACCP, ISO 22000 and BRCGS certified. Order from one pack, lead time from 15 days, free samples.",
  // The export carried a slogan; the site has none.
  slogan: undefined,
  knowsAbout: [
    "drink ingredients manufacturing", "powder drink bases", "matcha latte base", "hot chocolate powder", "karak and chai latte base",
    "raf coffee base", "milkshake and frappe powder", "iced tea powder", "cold foam powder", "fruit purées", "sauces",
    "vending machine powders", "private label beverage production", "custom beverage R&D", "HoReCa ingredient supply",
  ],
  telephone: SITE_FACTS.phones.sales.e164,
  email: SITE_FACTS.email,
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: SITE_FACTS.phones.sales.e164,
      email: SITE_FACTS.email,
      availableLanguage: ["en", "ar", "ru"],
    },
    {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: SITE_FACTS.phones.office.e164,
      email: SITE_FACTS.email,
      availableLanguage: ["en", "ar", "ru"],
    },
  ],
  hasCredential: CREDENTIALS,
  sameAs: [
    "https://www.linkedin.com/company/the-base-beverage-llc/",
    "https://www.instagram.com/thebasebev/",
    "https://www.facebook.com/p/The-Base-Beverage-61572299409113/",
    "https://www.youtube.com/@thebasebev",
    "https://www.pinterest.com/thebasebev/",
  ],
};

function isFaqPage(item: Record<string, unknown>) {
  return item["@type"] === "FAQPage";
}

function withoutFaq(block: Record<string, unknown>) {
  if (isFaqPage(block)) return null;
  if (Array.isArray(block["@graph"])) {
    return { ...block, "@graph": block["@graph"].filter((item: Record<string, unknown>) => !isFaqPage(item)) };
  }
  return block;
}

function publicize(value: unknown): unknown {
  if (typeof value === "string") {
    if (/^\/?images\//.test(value)) return `${SITE_ORIGIN}/${value.replace(/^\//, "")}`;
    if (value.startsWith(`${SITE_ORIGIN}/#`)) return value;
    return publicUrl(value);
  }
  if (Array.isArray(value)) return value.map(publicize);
  if (value && typeof value === "object") {
    const node: object = "@id" in value && value["@id"] === ORGANIZATION_ID && "@type" in value
      ? { ...value, ...ORGANIZATION_PROFILE }
      : value;
    if ("@type" in node && node["@type"] === "OfferCatalog") {
      return {
        ...value,
        numberOfItems: PRODUCTS.length,
        itemListElement: PRODUCTS.map((product, index) => ({
          "@type": "ListItem", position: index + 1, name: product.name,
          url: `${SITE_ORIGIN}${publicPath(product.route)}`,
        })),
      };
    }
    return Object.fromEntries(Object.entries(node).map(([key, item]) => [key, publicize(item)]));
  }
  return value;
}

const LD_JSON =
  /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

export function rewriteLegacyStructuredData(source: string, omitFaq: boolean) {
  return source.replace(LD_JSON, (tag, raw: string) => {
    try {
      const block = omitFaq ? withoutFaq(JSON.parse(raw)) : JSON.parse(raw);
      if (!block) return "";
      const normalized = JSON.stringify(publicize(block)).replace(/</g, "\\u003c");
      return `<script type="application/ld+json">${normalized}</script>`;
    } catch {
      return tag;
    }
  });
}

export function getLegacyStructuredData(file: string, { omitFaq = false } = {}): string[] {
  const bodyFile = path.join(
    exportRoot,
    "files",
    file.replace(/\.html$/, "body.html"),
  );

  const source = fs.existsSync(bodyFile)
    ? fs.readFileSync(bodyFile, "utf8")
    : fs.readFileSync(path.join(exportRoot, file), "utf8");

  const blocks: string[] = [];
  for (const match of source.matchAll(LD_JSON)) {
    const raw = applyCurrentFacts(match[1].trim());
    if (!raw) continue;

    try {
      const block = omitFaq ? withoutFaq(JSON.parse(raw)) : JSON.parse(raw);
      if (block) blocks.push(JSON.stringify(publicize(block)).replace(/</g, "\\u003c"));
    } catch {
      continue;
    }
  }

  return blocks;
}

let organizationGraph: string | undefined;

// Showroom as a LocalBusiness (relaunch spec, point 10), same phone as the Organization.
const SHOWROOM_LOCAL_BUSINESS = {
  "@type": "LocalBusiness",
  "@id": "https://thebasebev.com/#showroom",
  name: "The Base Showroom",
  url: "https://thebasebev.com/ae/showroom",
  image: "https://thebasebev.com/images/tild3435-6364-4232-a539-303363373037__frame_1413375666_1.jpg",
  telephone: SITE_FACTS.phones.sales.e164,
  email: SITE_FACTS.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE_FACTS.showroom.area,
    addressLocality: SITE_FACTS.showroom.city,
    addressRegion: "Dubai",
    addressCountry: "AE",
  },
  geo: { "@type": "GeoCoordinates", latitude: 25.1244211, longitude: 55.2445616 },
  openingHoursSpecification: [{
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "18:00",
  }],
  parentOrganization: { "@id": "https://thebasebev.com/#organization" },
};

export function getOrganizationStructuredData() {
  if (organizationGraph) return organizationGraph;
  const blocks = getLegacyStructuredData("page62588185.html").map((block) => JSON.parse(block));
  const graph = blocks.flatMap((block) => block["@graph"] ?? [block]).filter((item) => {
    const types = Array.isArray(item["@type"]) ? item["@type"] : [item["@type"]];
    return types.includes("Organization") || types.includes("WebSite");
  });
  graph.push(SHOWROOM_LOCAL_BUSINESS);
  organizationGraph = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return organizationGraph;
}
