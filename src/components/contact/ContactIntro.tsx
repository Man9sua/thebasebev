"use client";

import { SITE_FACTS } from "@/content/site-facts";
import { useCountryCode } from "@/components/site/useCountryCode";
import { contactLede } from "@/lib/contact-copy";
import { marketContacts } from "@/lib/market-contacts";
import { MARKETS } from "@/lib/site-config";
import styles from "./ContactPage.module.css";

/**
 * The first screen: how to reach the desk that answers this market, and when.
 *
 * The hour we promise is confirmed for the UAE only, so export and distributor
 * markets get the hours without it. In a distributor market the Dubai numbers
 * stay off the page entirely: whoever picks up there cannot quote their prices
 * or see their stock.
 */
export function ContactIntro() {
  const country = useCountryCode();
  const contacts = marketContacts(country);
  const distributor = contacts.company !== null;
  const home = country === "AE";

  const market = MARKETS.find((entry) => entry.code === country)?.name ?? "this market";
  const lede = contactLede(country, contacts, market);

  return (
    <div className={styles.intro}>
      <h1 className={styles.title}>Contact us</h1>
      <p className={styles.lede}>{lede}</p>

      <div className={styles.actions}>
        <a
          className="ds-btn ds-btn-primary"
          href={contacts.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          data-track="whatsapp"
        >
          WhatsApp
        </a>
        <a className="ds-btn ds-btn-secondary" href={`tel:${contacts.phone.e164}`} data-track="phone">
          Call {contacts.phone.label}
        </a>
      </div>

      {distributor
        ? contacts.address && <p className={styles.note}>{contacts.address}</p>
        : (
          <p className={styles.note}>
            Office:{" "}
            <a className="ds-link" href={`tel:${SITE_FACTS.phones.office.e164}`}>
              {SITE_FACTS.phones.office.label}
            </a>
          </p>
        )}

      {home && (
        <p className={styles.note}>
          Messages sent after 18:00 or on Sunday are answered the next working morning.
        </p>
      )}
    </div>
  );
}
