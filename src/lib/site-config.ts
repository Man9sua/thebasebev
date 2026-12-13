import { SITE_FACTS } from "@/content/site-facts";
import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { countryPath } from "@/lib/country-paths";

export type Market = {
  code: string;
  name: string;
  label: string;
  language: string;
  href: string;
};

export const MARKETS: readonly Market[] = DISTRIBUTOR_MARKETS.map((market) => ({
  code: market.code,
  name: market.code === "AE" ? "United Arab Emirates" : market.name,
  label: market.code === "AE" ? "UAE" : market.code,
  language: "EN",
  href: countryPath("/", market.code),
}));

export const CURRENT_MARKET = MARKETS.find((market) => market.code === "AE")!;

export const SHOP_URL = "/shop";

export const ODOO_ACCOUNT_URL = "https://odoo.thebasebev.com/my";

export const SITE_NAV = [
  { label: "Shop", href: SHOP_URL },
  { label: "Recipes", href: "/recipes" },
  { label: "Distributors", href: "/distributors" },
  { label: "R&D", href: "/rnd" },
  { label: "About", href: "/about-us" },
] as const;

export const SITE_NAV_SECONDARY = [
  { label: "Private label", href: "/private-labeling" },
  { label: "Resources", href: "/resources" },
  { label: "Showroom", href: "/showroom" },
  { label: "Contacts", href: "/contacts" },
] as const;

export const FOOTER_LINKS = {
  products: [
    { label: "Shop", href: SHOP_URL },
    { label: "Private Labeling", href: "/private-labeling" },
    { label: "Sugar Free", href: "/sugar-free" },
    { label: "Vending", href: "/vending" },
  ],
  company: [
    { label: "About Us", href: "/about-us" },
    { label: "Distributors", href: "/distributors" },
    { label: "R&D", href: "/rnd" },
    { label: "Showroom & tasting", href: "/showroom" },
    { label: "Contacts", href: "/contacts" },
  ],
  resources: [
    { label: "Recipes", href: "/recipes" },
    { label: "Blog", href: "/resources/blog" },
    { label: "Glossary", href: "/resources/glossary" },
    { label: "Tools", href: "/resources/tools" },
  ],
  legal: [
    { label: "Sitemap", href: "/sitemap" },
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/privacy" },
  ],
} as const;

export const COMPANY = {
  legalName: SITE_FACTS.legalName,
  city: SITE_FACTS.showroom.city,
  country: SITE_FACTS.showroom.country,
  phone: SITE_FACTS.phones.sales.label,
  phoneHref: `tel:${SITE_FACTS.phones.sales.e164}`,
  whatsappHref: SITE_FACTS.whatsapp.href,
  exportPhone: SITE_FACTS.phones.export.label,
  exportPhoneHref: `tel:${SITE_FACTS.phones.export.e164}`,
  exportWhatsappHref: SITE_FACTS.exportWhatsapp.href,
  officePhone: SITE_FACTS.phones.office.label,
  officePhoneHref: `tel:${SITE_FACTS.phones.office.e164}`,
  email: SITE_FACTS.email,
  emailHref: `mailto:${SITE_FACTS.email}`,
} as const;

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com/thebasebev/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/the-base-beverage-llc/" },
  { label: "YouTube", href: "https://youtube.com/@thebasebev" },
  { label: "Facebook", href: "https://www.facebook.com/p/The-Base-Beverage-61572299409113/" },
] as const;
