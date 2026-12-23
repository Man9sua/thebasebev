"use client";

import { CopyButton } from "@/components/site/CopyButton";
import { SITE_FACTS } from "@/content/site-facts";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { marketContacts } from "@/lib/market-contacts";
import styles from "./ContactPage.module.css";

const MAILBOXES = [
  { label: "Sales and general questions", value: SITE_FACTS.email },
  { label: "Retail and HoReCa orders", value: "retail@thebasebev.com" },
  { label: "Existing orders and delivery", value: "supply@thebasebev.com" },
] as const;

/**
 * The last two blocks: where to come, and where to write.
 *
 * In a distributor market both are theirs. Sending a Saudi customer to a Dubai
 * mailbox would put their order in a queue that cannot price it, and the
 * showroom they can actually visit is the one in their own city.
 */
export function ContactPlaces() {
  const country = useCountryCode();
  const contacts = marketContacts(country);
  const distributor = contacts.company !== null;

  const mailboxes = distributor
    ? [{ label: `${contacts.company}`, value: contacts.email }]
    : MAILBOXES;

  return (
    <>
      <section className={styles.showroom} aria-labelledby="contact-showroom-title">
        <div>
          <h2 id="contact-showroom-title">{distributor ? "Visit the distributor" : "Visit the showroom"}</h2>
          {distributor ? (
            <>
              <p>Orders, samples and tastings in this market are handled from their office.</p>
              {contacts.address && <p className={styles.address}>{contacts.address}</p>}
            </>
          ) : (
            <>
              <p>Taste the bases, see the packs and work on your menu with our team.</p>
              <p className={styles.address}>{SITE_FACTS.showroom.address}</p>
              <p className={styles.address}>{SITE_FACTS.showroom.hoursSentence}. Closed on Sunday.</p>
              <div className={styles.actions}>
                <SiteLink href="/showroom" className="ds-btn ds-btn-primary">Book a tasting</SiteLink>
                <a
                  className="ds-link"
                  href={SITE_FACTS.showroom.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Google Maps
                </a>
              </div>
            </>
          )}
        </div>
        {!distributor && (
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized showroom photo
          <img
            className={styles.photo}
            src="/images/about/showroom-1312.webp"
            srcSet="/images/about/showroom-750.webp 750w, /images/about/showroom-1312.webp 1312w"
            sizes="(max-width: 767px) 100vw, 46vw"
            width={1312}
            height={875}
            alt="The Base showroom bar in Al Quoz, Dubai"
            loading="lazy"
            decoding="async"
          />
        )}
      </section>

      <section className={styles.mail} aria-labelledby="contact-mail-title">
        <h2 id="contact-mail-title">Prefer email?</h2>
        <ul>
          {mailboxes.map((box) => (
            <li key={box.value}>
              <span className={styles.mailLabel}>{box.label}</span>
              <a className="ds-link" href={`mailto:${box.value}`}>{box.value}</a>
              <CopyButton className={styles.copyButton} value={box.value} label={`Copy ${box.value}`} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
