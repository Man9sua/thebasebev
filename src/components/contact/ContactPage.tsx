import { CopyButton } from "@/components/site/CopyButton";
import { DistributorContacts } from "@/components/site/DistributorContacts";
import { LeadForm } from "@/components/forms/LeadForm";
import { SITE_FACTS } from "@/content/site-facts";
import { SiteLink } from "@/components/site/SiteLink";
import { COMPANY } from "@/lib/site-config";
import styles from "./ContactPage.module.css";
import { ChevronRight } from "@/components/site/Icons";

const CHANNELS = [
  {
    label: "General enquiries",
    value: COMPANY.email,
    href: COMPANY.emailHref,
  },
  {
    label: "New wholesale accounts",
    value: "sales@thebasebev.com",
    href: "mailto:sales@thebasebev.com",
  },
  {
    label: "Retail and HoReCa orders",
    value: "retail@thebasebev.com",
    href: "mailto:retail@thebasebev.com",
  },
  {
    label: "Existing orders and logistics",
    value: "supply@thebasebev.com",
    href: "mailto:supply@thebasebev.com",
  },
] as const;

const FACTS = [
  {
    title: "Showroom in Al Quoz",
    text: "Our showroom is in Al Quoz Industrial Area 2, Dubai. Come in to taste the bases, see the full range of packs and work through a drinks menu with our team. Open Monday to Saturday, 9:00 to 18:00 Dubai time, closed on Sunday.",
  },
  {
    title: "Product orders",
    text: "Write to sales@thebasebev.com with the products, your market and the volume you expect. Catalogue products ship from one pack, and production lead time starts from 15 days. New products developed for you start at 500 kg per product.",
  },
  {
    title: "Certified production",
    text: "Every base is made in our own factory in the UAE under a HACCP food safety system and ISO 22000 certification, and the range is Halal certified. Certificates and product specifications are sent on request for your order and destination market.",
  },
  {
    title: "Where we supply",
    text: "The Base supplies HoReCa, retail and distributors in 26 countries through more than 5,000 points of sale: over 600 flavours across 24 product lines, with menu development, private label and barista masterclasses for groups of 20 or more.",
  },
] as const;

export function ContactPage() {
  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 className={styles.title}>
            Contact
            <br />
            Us
          </h1>
          <p className={styles.lede}>
            Tell us the product, market and volume. Every enquiry goes to a commercial or
            production specialist, not an autoresponder.
          </p>

          {/* In a distributor market the local desk comes first; the Dubai
              channels below stay for anything they do not handle. */}
          <DistributorContacts />

          <div className={styles.phoneBlock}>
            <div className={styles.phoneRow}>
              <a className={styles.phone} href={`tel:${SITE_FACTS.phones.sales.e164}`}>
                {SITE_FACTS.phones.sales.label}
              </a>
              <CopyButton className={styles.copyButton} value={SITE_FACTS.phones.sales.label} label="Copy phone number" />
            </div>
            <span className={styles.hours}>Sales and WhatsApp, Monday to Saturday, 09:00 to 18:00 Dubai time</span>
            <a className={`${styles.hours} ds-link`} href={SITE_FACTS.whatsapp.href} target="_blank" rel="noopener noreferrer">Write on WhatsApp</a>
            <span className={styles.hours}>Office: <a className="ds-link" href={`tel:${SITE_FACTS.phones.office.e164}`}>{SITE_FACTS.phones.office.label}</a></span>
          </div>

          <div className={styles.channels}>
            {CHANNELS.map((channel) => (
              <div key={channel.value} className={styles.channel}>
                <a className={styles.channelLink} href={channel.href} aria-label={`${channel.label}: ${channel.value}`}>
                  <span className={styles.channelLabel}>{channel.label}</span>
                  <span className={styles.channelValue}>{channel.value}</span>
                </a>
                <CopyButton className={styles.copyButton} value={channel.value} label={`Copy ${channel.value}`} />
              </div>
            ))}
          </div>
        </div>

        <LeadForm />
      </div>

      <section className={styles.facts} aria-labelledby="contact-facts-title">
        <h2 id="contact-facts-title" className={styles.factsTitle}>
          Visit the showroom or write to sales
        </h2>
        <div className={styles.factsGrid}>
          {FACTS.map((fact) => (
            <article key={fact.title} className={styles.fact}>
              <h3>{fact.title}</h3>
              <p>{fact.text}</p>
              {fact.title === "Showroom in Al Quoz" && <SiteLink href="/showroom" className="ds-link">Book a tasting <ChevronRight className="ds-chevron" /></SiteLink>}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
