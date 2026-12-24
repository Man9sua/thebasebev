import { SITE_FACTS } from "@/content/site-facts";
import { SELF_RENDERED_MARKETS } from "@/lib/markets";

export { SELF_RENDERED_MARKETS };

/**
 * Who a visitor reaches, by market.
 *
 * In markets we serve from Dubai this is our own desk. In a market held by a
 * distributor it is theirs, because a lead that lands in Dubai and has to be
 * forwarded by hand is a lead that cools for a day, and the customer wanted a
 * local number anyway.
 *
 * `company` is what makes a market a distributor market: it is set only when
 * someone other than The Base answers, and that is what the footer note and
 * the contact card key off. Keeping it in one place means adding the next
 * distributor is a few lines here, not a sweep through the components.
 */
export type MarketContacts = {
  /** The company that answers, or null when that is The Base itself. */
  company: string | null;
  phone: { label: string; e164: string; digits: string };
  whatsapp: { digits: string; href: string };
  email: string;
  address: string | null;
  /** The city that desk sits in, named on the contact page. */
  city: string | null;
  /** The country a distributor sells in, as a buyer reads it. Null for our own desks. */
  country: string | null;
  /** Local trade registration, shown where the law of that market expects it. */
  registration: string | null;
};

const UAE: MarketContacts = {
  company: null,
  phone: SITE_FACTS.phones.sales,
  whatsapp: SITE_FACTS.whatsapp,
  email: SITE_FACTS.email,
  address: SITE_FACTS.showroom.address,
  city: SITE_FACTS.showroom.city,
  country: null,
  registration: null,
};

// Every market without its own entry: the export desk in Dubai.
const EXPORT: MarketContacts = {
  company: null,
  phone: SITE_FACTS.phones.export,
  whatsapp: SITE_FACTS.exportWhatsapp,
  email: SITE_FACTS.email,
  address: null,
  city: null,
  country: null,
  registration: null,
};

const SAUDI_ARABIA: MarketContacts = {
  company: "Masdar Altawridat Almutanawia Company",
  phone: { label: "+966 53 533 3386", e164: "+966535333386", digits: "966535333386" },
  whatsapp: { digits: "966535333386", href: "https://wa.me/966535333386" },
  email: "eyad@sourcesa.co",
  address: "Al Olaya Street RHOAB730, Building 8730, Riyadh, Saudi Arabia",
  city: "Riyadh",
  country: "Saudi Arabia",
  registration: "CR 7052444614, TRN 314374298500003",
};

const BY_MARKET: Record<string, MarketContacts> = {
  AE: UAE,
  SA: SAUDI_ARABIA,
};

export function marketContacts(code: string | null | undefined): MarketContacts {
  if (!code) return UAE;
  return BY_MARKET[code.toUpperCase()] ?? EXPORT;
}

/** True where someone other than The Base answers that market. */
export function hasLocalDistributor(code: string | null | undefined): boolean {
  return marketContacts(code).company !== null;
}
