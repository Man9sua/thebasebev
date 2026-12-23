import type { MarketContacts } from "@/lib/market-contacts";
import { SITE_FACTS } from "@/content/site-facts";

/**
 * What the contact page says at the top, by market.
 *
 * The hour is confirmed for the UAE desk only, so it is promised there and
 * nowhere else: an export enquiry crosses time zones and a distributor market is
 * not ours to promise for at all.
 */
export function contactLede(country: string, contacts: MarketContacts, marketName: string): string {
  if (contacts.company !== null) {
    const where = contacts.city ? ` in ${contacts.city}` : "";
    return `Orders, samples and distribution in ${marketName} are handled by ${contacts.company}${where}.`;
  }

  return country === "AE"
    ? `Message us on WhatsApp or call. We reply within an hour, ${SITE_FACTS.showroom.hoursSentence} Dubai time.`
    : `Message our export team on WhatsApp or call. ${SITE_FACTS.showroom.hoursSentence} Dubai time.`;
}

/** Paying online works in the UAE only, so that row is offered there only. */
export function canOrderOnline(country: string): boolean {
  return country === "AE";
}
