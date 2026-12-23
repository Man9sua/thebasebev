"use client";

import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { canOrderOnline } from "@/lib/contact-copy";
import { CONTACT_TYPE_EVENT, type ContactTypeKey } from "./contact-type-event";
import styles from "./ContactPage.module.css";

type Reason =
  | { label: string; note: string; href: string }
  | { label: string; note: string; type: ContactTypeKey };

const REASONS: readonly Reason[] = [
  { label: "Get a wholesale quote", note: "For larger volumes and regular supply", type: "order" },
  { label: "Ask about an order", note: "Delivery, changes or documents", type: "existing-order" },
  { label: "Get free samples", note: "Taste before you buy", href: "/request-samples" },
  { label: "Become a distributor", note: "Sell The Base in your country", href: "/distributors" },
  { label: "Create a private label product", note: "Your brand, made in our UAE factory", href: "/private-labeling" },
  { label: "Visit the showroom", note: "Taste drinks with our team in Dubai", href: "/showroom" },
];

/**
 * The second block: one line per reason someone writes to us, so the visitor
 * picks a destination instead of describing their problem into a free field.
 *
 * Paying online only works in the UAE, so that row appears only there; the
 * quick order page would take an order it cannot charge anywhere else.
 */
export function ContactReasons() {
  const reasons: readonly Reason[] = canOrderOnline(useCountryCode())
    ? [{ label: "Place an order", note: "Choose packs and pay online", href: "/quick-order" }, ...REASONS]
    : REASONS;

  return (
    <section className={styles.reasons} aria-labelledby="contact-reasons-title">
      <h2 id="contact-reasons-title">What do you need?</h2>
      <ul>
        {reasons.map((reason) => (
          <li key={reason.label}>
            {"href" in reason ? (
              <SiteLink href={reason.href} className={styles.reasonLink}>
                <span>{reason.label}</span>
                <span className={styles.reasonNote}>{reason.note}</span>
              </SiteLink>
            ) : (
              <a
                className={styles.reasonLink}
                href="#contact-form"
                onClick={() => window.dispatchEvent(
                  new CustomEvent(CONTACT_TYPE_EVENT, { detail: reason.type }),
                )}
              >
                <span>{reason.label}</span>
                <span className={styles.reasonNote}>{reason.note}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
