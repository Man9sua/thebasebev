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

// Mega menu (relaunch spec, point 4). Thumbnails live in public/images/menu-<key>.webp;
// lines without a drink or pack photo (sauces, purées, add-ons) show a letter until one exists.
export type MenuItem = { label: string; href: string; thumb?: string };
export type MenuGroup = { label: string; items: readonly MenuItem[] };

const line = (label: string, slug: string): MenuItem => ({ label, href: `/${slug}`, thumb: `/images/menu-${slug}.webp` });

export const MEGA_MENU: readonly MenuGroup[] = [
  { label: "Hot drinks", items: [line("Matcha", "matcha"), line("Chocolate", "chocolate"), line("Chai Latte", "chai-latte"), line("Raf Coffee", "raf-coffee"), line("Cream Latte", "cream-latte"), line("Tea", "tea")] },
  { label: "Cold drinks", items: [line("Frappe", "frappe"), line("Milkshake", "milkshake"), line("Iced Tea", "iced-tea"), line("Cordial", "cordial"), line("Electrolyte", "electrolyte")] },
  { label: "Syrups, sauces & toppings", items: [line("Sugar Syrup", "sugar-syrup"), { label: "Sauces", href: "/sauce" }, line("Toppings", "topping"), line("Garnish", "garnish"), { label: "Purées", href: "/puree" }, line("Jam & Fillings", "jam"), line("Colour Collection", "colour-collection")] },
  { label: "Special", items: [line("Sugar Free", "sugar-free"), { label: "Functional Add-ons", href: "/add-ons" }, line("Vending", "vending"), line("At Home", "at-home")] },
  {
    label: "For your business",
    items: [
      { label: "Coffee shops", href: "/contacts?type=samples" },
      { label: "Chains", href: "/rnd" },
      { label: "Hotels", href: "/contacts?type=order" },
      { label: "Distributors", href: "/distributors" },
      { label: "Private label", href: "/private-labeling" },
      { label: "R&D", href: "/rnd" },
    ],
  },
];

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
    { label: "Marketing kit", href: "/distributors" },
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
