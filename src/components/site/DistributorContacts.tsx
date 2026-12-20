"use client";

import { useCountryCode } from "@/components/site/useCountryCode";
import { marketContacts } from "@/lib/market-contacts";
import styles from "./DistributorContacts.module.css";

/**
 * The local desk, shown above our own channels in a distributor market. A
 * customer in Riyadh should see a Riyadh number first; the Dubai channels stay
 * below for anything the distributor does not handle.
 */
export function DistributorContacts() {
  const country = useCountryCode();
  const contacts = marketContacts(country);
  if (!contacts.company) return null;

  return (
    <section className={styles.card} aria-label="Local distributor">
      <p className={styles.label}>Your local team</p>
      <p className={styles.company}>{contacts.company}</p>

      <dl className={styles.rows}>
        {contacts.address && (
          <div className={styles.row}>
            <dt>Address</dt>
            <dd>{contacts.address}</dd>
          </div>
        )}
        <div className={styles.row}>
          <dt>Phone</dt>
          <dd><a href={`tel:${contacts.phone.e164}`}>{contacts.phone.label}</a></dd>
        </div>
        <div className={styles.row}>
          <dt>WhatsApp</dt>
          <dd>
            <a href={contacts.whatsapp.href} target="_blank" rel="noreferrer noopener">
              {contacts.phone.label}
            </a>
          </dd>
        </div>
        <div className={styles.row}>
          <dt>Email</dt>
          <dd><a href={`mailto:${contacts.email}`}>{contacts.email}</a></dd>
        </div>
        {contacts.registration && (
          <div className={styles.row}>
            <dt>Registration</dt>
            <dd>{contacts.registration}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
