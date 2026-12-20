"use client";

import { CopyButton } from "@/components/site/CopyButton";
import { SITE_FACTS } from "@/content/site-facts";
import { COMPANY } from "@/lib/site-config";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useMounted } from "@/components/site/useMounted";
import { marketContacts } from "@/lib/market-contacts";
import styles from "./ContactPage.module.css";

const DUBAI_CHANNELS = [
  { label: "General enquiries", value: COMPANY.email },
  { label: "New wholesale accounts", value: "sales@thebasebev.com" },
  { label: "Retail and HoReCa orders", value: "retail@thebasebev.com" },
  { label: "Existing orders and logistics", value: "supply@thebasebev.com" },
] as const;

/**
 * Every way of reaching us on this page, for the market the visitor is in.
 *
 * In a distributor market this is their desk and only theirs. A Dubai number
 * alongside it would split the enquiry: whoever picks up cannot quote their
 * prices or see their stock, and the customer ends up explaining themselves
 * twice.
 */
export function ContactChannels() {
  const country = useCountryCode();
  const contacts = marketContacts(useMounted() ? country : "AE");
  const local = contacts.company !== null;

  const channels = local
    ? [{ label: `${contacts.company} enquiries`, value: contacts.email }]
    : DUBAI_CHANNELS;

  return (
    <>
      <div className={styles.phoneBlock}>
        <div className={styles.phoneRow}>
          <a className={styles.phone} href={`tel:${contacts.phone.e164}`}>
            {contacts.phone.label}
          </a>
          <CopyButton
            className={styles.copyButton}
            value={contacts.phone.label}
            label="Copy phone number"
          />
        </div>

        <span className={styles.hours}>
          {local
            ? `Sales and WhatsApp, ${contacts.company}`
            : "Sales and WhatsApp, Monday to Saturday, 09:00 to 18:00 Dubai time"}
        </span>

        <a
          className={`${styles.hours} ds-link`}
          href={contacts.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          Write on WhatsApp
        </a>

        {local ? (
          contacts.address && <span className={styles.hours}>{contacts.address}</span>
        ) : (
          <span className={styles.hours}>
            Office:{" "}
            <a className="ds-link" href={`tel:${SITE_FACTS.phones.office.e164}`}>
              {SITE_FACTS.phones.office.label}
            </a>
          </span>
        )}

        {local && contacts.registration && (
          <span className={styles.hours}>{contacts.registration}</span>
        )}
      </div>

      {/* Keyed by market so the container itself is replaced when the market
          changes. Without it React claims the server's first row during
          hydration and never drops it: the Saudi page showed the Dubai desk
          above the Riyadh one. */}
      <div className={styles.channels} key={local ? "local" : "house"}>
        {channels.map((channel) => (
          <div key={channel.value} className={styles.channel}>
            {/* No aria-label: the two spans below already read as "General
                enquiries sales@thebasebev.com". A label that repeats them in
                another order makes the visible text absent from the
                accessible name, which is a WCAG failure, not an improvement. */}
            <a className={styles.channelLink} href={`mailto:${channel.value}`}>
              <span className={styles.channelLabel}>{channel.label}</span>
              <span className={styles.channelValue}>{channel.value}</span>
            </a>
            <CopyButton
              className={styles.copyButton}
              value={channel.value}
              label={`Copy ${channel.value}`}
            />
          </div>
        ))}
      </div>
    </>
  );
}
