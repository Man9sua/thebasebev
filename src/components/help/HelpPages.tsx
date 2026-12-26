import type { ReactNode } from "react";
import { ChevronRight } from "@/components/site/Icons";
import { SiteLink } from "@/components/site/SiteLink";
import { translator, type LanguageCode, type Translator } from "@/i18n/translate";
import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";
import { helpFaq, priceFaq, RETURN_DAYS } from "./help-faq";
import styles from "./HelpPages.module.css";

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");
const RETURN_MESSAGE = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello, I have a problem with my order. Order number: ")}`;

// "/delivery-returns#returns" keeps its anchor when the page itself is translated.
const localHref = (t: Translator, href: string) => {
  const [route, hash] = href.split("#");
  return `${t.href(route)}${hash ? `#${hash}` : ""}`;
};

function Help({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className={styles.help} aria-labelledby="help-title">
      <div><h2 id="help-title">{title}</h2><p>{text}</p></div>
      {children}
    </section>
  );
}

export function FaqPage({ lang = "en", market = null }: { lang?: LanguageCode; market?: string | null } = {}) {
  const t = translator(lang);
  const groups = lang === "en" ? [priceFaq(market), ...helpFaq(market)] : helpFaq(market);
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <h1>{t("Questions and answers")}</h1>
        <nav className={styles.jumps} aria-label={t("Topics")} data-not-a-button>
          {groups.map((group) => <a key={group.title} href={`#${anchor(group.title)}`}>{t(group.title)}</a>)}
        </nav>
        {groups.map((group) => (
          <section key={group.title} id={anchor(group.title)} className={styles.group} aria-labelledby={`${anchor(group.title)}-title`}>
            <h2 id={`${anchor(group.title)}-title`}>{t(group.title)}</h2>
            <div className={styles.list}>
              {group.items.map((item) => (
                <details key={item.question}>
                  <summary><span>{t(item.question)}</span><i aria-hidden="true" /></summary>
                  <p>{t(item.answer)}</p>
                  {item.link && <SiteLink href={localHref(t, item.link.href)} className={styles.more}>{t(item.link.label)} <ChevronRight className="ds-chevron" /></SiteLink>}
                </details>
              ))}
            </div>
          </section>
        ))}
        {/* Contacts shows the team that answers in the visitor's market. */}
        <Help title={t("Did not find your answer?")} text={t("Write or call. We will help you choose, order or solve a problem.")}>
          <SiteLink href={t.href("/contacts")} className="ds-btn-secondary">{t("Contact us")}</SiteLink>
        </Help>
      </div>
    </main>
  );
}

const DELIVERY: readonly [string, string][] = [
  ["Price", `${UAE_DELIVERY_FEE_LABEL} per order`],
  ["Free delivery", `When the products in your order come to ${UAE_FREE_DELIVERY_FROM_LABEL} or more`],
  ["Ordered Sunday to Friday", "Arrives the next day"],
  ["Ordered on Saturday", "Arrives on Monday"],
  ["Bank transfer", "Arrives the next working day after your payment reaches us"],
  ["Where", "All seven emirates"],
];

export function DeliveryReturnsPage({ lang = "en" }: { lang?: LanguageCode } = {}) {
  const t = translator(lang);
  const [writeBefore, writeMiddle, writeAfter] = t("Message us on WhatsApp at {whatsapp} or call our office, {phone}.").split(/\{\w+\}/);
  const [rulesBefore, rulesAfter] = t("The full rules are in section 18 of our {terms}.").split("{terms}");
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <h1>{t("Delivery and returns")}</h1>
        <section id="delivery" className={styles.group} aria-labelledby="delivery-title">
          <h2 id="delivery-title">{t("Delivery in the UAE")}</h2>
          <dl className={styles.factCards}>{DELIVERY.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}<div><dt>{t("Other countries")}</dt><dd><SiteLink href="/find-your-distributor">{t("Order from your distributor")}</SiteLink></dd></div></dl>
        </section>
        <section id="returns" className={styles.group} aria-labelledby="returns-title">
          <h2 id="returns-title">{t("Returns")}</h2>
          <div className={`${styles.text} ${styles.boxed}`}>
            <p className={styles.lead}>{t("You can return any product, not only a defective one.")}</p>
            <ul className={styles.conditions}>
              <li>{t(`Contact us within ${RETURN_DAYS} days of receiving it.`)}</li>
              <li>{t("The pack is unopened and in its original condition.")}</li>
              <li>{t("Return delivery is paid by you, unless the product is defective.")}</li>
            </ul>
            <h3>{t("How to do it")}</h3>
            <ol className={styles.steps}>
              <li>{writeBefore}<a href={RETURN_MESSAGE} target="_blank" rel="noopener noreferrer" dir="ltr">{SITE_FACTS.phones.sales.label}</a>{writeMiddle}<a href={`tel:${SITE_FACTS.phones.office.e164}`} dir="ltr">{SITE_FACTS.phones.office.label}</a>{writeAfter}</li>
              <li>{t("Send your order number and a photo of the problem.")}</li>
              <li>{t("We check it and agree the next step with you.")}</li>
            </ol>
            <p>{rulesBefore}<SiteLink href="/terms">{t("Terms")}</SiteLink>{rulesAfter}</p>
          </div>
        </section>
        <Help title={t("Wrong or damaged order?")} text={t("Send us your order number and a photo as soon as you notice it.")}>
          <a className="ds-btn-secondary" href={RETURN_MESSAGE} target="_blank" rel="noopener noreferrer" data-track="whatsapp">{t("Message us on WhatsApp")}</a>
        </Help>
      </div>
    </main>
  );
}
