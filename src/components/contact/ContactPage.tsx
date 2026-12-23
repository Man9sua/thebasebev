import { ContactChannels } from "@/components/contact/ContactChannels";
import { LeadForm } from "@/components/forms/LeadForm";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./ContactPage.module.css";
import { ChevronRight } from "@/components/site/Icons";

const FACTS = [
  {
    title: "Showroom in Al Quoz",
    text: "Our showroom is in Al Quoz Industrial Area 2, Dubai. Come in to taste the bases, see the full range of packs and work through a drinks menu with our team. Open Monday to Saturday, 9:00 to 18:00 Dubai time, closed on Sunday.",
  },
  {
    title: "Product orders",
    // No address in the sentence: the desk that serves this market is right
    // above it, and in a distributor market that is not ours.
    text: "Write to the contact above with the products, your market and the volume you expect. Catalogue products ship from one pack, and production lead time starts from 15 days. New products developed for you start at 500 kg per product.",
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
    <main id="main" className={styles.page}>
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

          <ContactChannels />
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
