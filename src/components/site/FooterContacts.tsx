"use client";

import { SITE_FACTS } from "@/content/site-facts";
import { COMPANY } from "@/lib/site-config";
import { WhatsAppIcon } from "@/components/site/Icons";
import { useCountryCode } from "@/components/site/useCountryCode";
import { marketContacts } from "@/lib/market-contacts";

/**
 * The footer's contact column, for the market the visitor is in.
 *
 * In a distributor market it carries their address, their email and their
 * phone, and nothing of ours. Leaving a Dubai number here would send their
 * customers to us: our desk cannot quote their prices, cannot see their stock
 * and would have to hand the call back, which is worse for the customer than
 * no number at all.
 */
export function FooterContacts({ className, text }: { className?: string; text?: { place: string; export: string } }) {
  const country = useCountryCode();
  const contacts = marketContacts(country);
  const local = contacts.company !== null;

  const place = local
    ? contacts.address
    : text?.place ?? `${SITE_FACTS.showroom.address}\n${SITE_FACTS.showroom.hours}`;

  const phones = local
    ? [{ href: `tel:${contacts.phone.e164}`, label: contacts.phone.label }]
    : [
        { href: COMPANY.phoneHref, label: `${SITE_FACTS.phones.sales.label} UAE` },
        { href: COMPANY.exportPhoneHref, label: text ? `\u2066${SITE_FACTS.phones.export.label}\u2069 ${text.export}` : `${SITE_FACTS.phones.export.label} Export` },
      ];

  return (
    <>
      {/* First, because it is how most buyers write to us. */}
      <a className={className} href={contacts.whatsapp.href} target="_blank" rel="noopener noreferrer" data-track="whatsapp">
        <WhatsAppIcon style={{ stroke: "none" }} />
        WhatsApp
      </a>

      {place && (
        <span className={className}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s7-6.1 7-11.5a7 7 0 1 0-14 0C5 14.9 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <span>
            {place.split("\n").map((line, index) => (
              <span key={line}>
                {index > 0 && <br />}
                {line}
              </span>
            ))}
          </span>
        </span>
      )}

      <a className={className} href={`mailto:${local ? contacts.email : COMPANY.email}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="4" />
          <path d="m7 10 5 3.5 5-3.5" />
        </svg>
        {local ? contacts.email : COMPANY.email}
      </a>

      {phones.map((phone) => (
        // The href carries the market, so a changed market changes the key and
        // the old row cannot survive hydration.
        <a key={phone.href} className={className} href={phone.href}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z" />
          </svg>
          {phone.label}
        </a>
      ))}
    </>
  );
}
