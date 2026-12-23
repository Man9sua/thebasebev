import type { ReactNode } from "react";
import { ChevronRight } from "@/components/site/Icons";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";
import { HELP_FAQ, RETURN_DAYS } from "./help-faq";
import styles from "./HelpPages.module.css";

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");
const RETURN_MESSAGE = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello, I have a problem with my order. Order number: ")}`;

function Help({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className={styles.help} aria-labelledby="help-title">
      <div><h2 id="help-title">{title}</h2><p>{text}</p></div>
      {children}
    </section>
  );
}

export function FaqPage() {
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <h1>Questions and answers</h1>
        <nav className={styles.jumps} aria-label="Topics" data-not-a-button>
          {HELP_FAQ.map((group) => <a key={group.title} href={`#${anchor(group.title)}`}>{group.title}</a>)}
        </nav>
        {HELP_FAQ.map((group) => (
          <section key={group.title} id={anchor(group.title)} className={styles.group} aria-labelledby={`${anchor(group.title)}-title`}>
            <h2 id={`${anchor(group.title)}-title`}>{group.title}</h2>
            <div className={styles.list}>
              {group.items.map((item) => (
                <details key={item.question}>
                  <summary><span>{item.question}</span><i aria-hidden="true" /></summary>
                  <p>{item.answer}</p>
                  {item.link && <SiteLink href={item.link.href} className={styles.more}>{item.link.label} <ChevronRight className="ds-chevron" /></SiteLink>}
                </details>
              ))}
            </div>
          </section>
        ))}
        {/* Contacts shows the team that answers in the visitor's market. */}
        <Help title="Did not find your answer?" text="Write or call. We will help you choose, order or solve a problem.">
          <SiteLink href="/contacts" className="ds-btn-secondary">Contact us</SiteLink>
        </Help>
      </div>
    </main>
  );
}

const DELIVERY: readonly [string, ReactNode][] = [
  ["Price", `${UAE_DELIVERY_FEE_LABEL} per order`],
  ["Free delivery", `When the products in your order come to ${UAE_FREE_DELIVERY_FROM_LABEL} or more`],
  ["Ordered Sunday to Friday", "Arrives the next day"],
  ["Ordered on Saturday", "Arrives on Monday"],
  ["Bank transfer", "Arrives the next working day after your payment reaches us"],
  ["Where", "All seven emirates"],
  ["Other countries", <SiteLink key="distributor" href="/find-your-distributor">Order from your distributor</SiteLink>],
];

export function DeliveryReturnsPage() {
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <h1>Delivery and returns</h1>
        <section id="delivery" className={styles.group} aria-labelledby="delivery-title">
          <h2 id="delivery-title">Delivery in the UAE</h2>
          <dl className={styles.facts}>{DELIVERY.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
        <section id="returns" className={styles.group} aria-labelledby="returns-title">
          <h2 id="returns-title">Returns</h2>
          <div className={styles.text}>
            <p>You can return a product that is defective or of low quality.</p>
            <ul>
              <li>Contact us within {RETURN_DAYS} days of receiving it.</li>
              <li>The pack is unopened and in its original condition.</li>
            </ul>
            <h3>How to do it</h3>
            <ol>
              <li>Message us on WhatsApp at <a href={RETURN_MESSAGE} target="_blank" rel="noopener noreferrer">{SITE_FACTS.phones.sales.label}</a> or call our office, <a href={`tel:${SITE_FACTS.phones.office.e164}`}>{SITE_FACTS.phones.office.label}</a>.</li>
              <li>Send your order number and a photo of the problem.</li>
              <li>We check it and agree the next step with you.</li>
            </ol>
            <p>The full rules are in section 18 of our <SiteLink href="/terms">Terms</SiteLink>.</p>
          </div>
        </section>
        <Help title="Wrong or damaged order?" text="Send us your order number and a photo as soon as you notice it.">
          <a className="ds-btn-secondary" href={RETURN_MESSAGE} target="_blank" rel="noopener noreferrer" data-track="whatsapp">Message us on WhatsApp</a>
        </Help>
      </div>
    </main>
  );
}
