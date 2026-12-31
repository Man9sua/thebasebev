import type { ReactNode } from "react";
import { ChevronRight } from "@/components/site/Icons";
import { ShippingLink } from "@/components/supply/ShipsWorldwide";
import { SiteLink } from "@/components/site/SiteLink";
import { translator, type LanguageCode, type Translator } from "@/i18n/translate";
import { SITE_FACTS } from "@/content/site-facts";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";
import { helpFaq, priceFaq, RETURN_DAYS, SUPPLIER_FAQ, SWAP_DAYS } from "./help-faq";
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
  const groups = lang === "en" ? [priceFaq(market), ...SUPPLIER_FAQ, ...helpFaq(market)] : helpFaq(market);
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
          <dl className={styles.factCards}>{DELIVERY.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}<div><dt>{t("Other countries")}</dt><dd><ShippingLink t={t}>{t("By air or on a mixed pallet, from the UAE")}</ShippingLink></dd></div></dl>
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

/** What a café serves, and the line that makes it. The first question of a first order. */
const FIRST_ORDER_PICKS: readonly [string, string, string][] = [
  ["Hot chocolate", "/chocolate", "35 g and 200 ml milk"],
  ["Matcha latte", "/matcha", "20 g and 200 ml milk"],
  ["Karak and masala chai", "/chai-latte", "25 g and 150 ml milk"],
  ["Frappe", "/frappe", "Blended with milk and ice"],
  ["Milkshake", "/milkshake", "Blended with milk and ice"],
  ["Iced tea", "/iced-tea", "Water and ice, no brewing"],
  ["Raf and cream latte", "/raf-coffee", "Your espresso, our base"],
  ["Flavour with 0 g sugar", "/sugar-free", "1 g sachet in any cup"],
  ["Cold foam and cheese foam", "/cold-foam", "Topping for iced drinks"],
];

const FIRST_ORDER_STEPS: readonly [string, string][] = [
  ["Choose the drink", "Open the line, read the dose and how many cups one pack makes."],
  ["Pick the flavour and pack", "Add it to the cart. One pack is enough."],
  ["Pay", "By card, Apple Pay or Google Pay. For a tax invoice, pay by bank transfer."],
  ["Get it the next day", "Orders from Sunday to Friday arrive the next day anywhere in the UAE. Checkout shows the date before you pay."],
];

export function FirstOrderPage() {
  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <h1>Your first order</h1>
        <p className={styles.lead}>How to choose drink bases for your menu and order them online. Five minutes, from one pack.</p>
        <section id="choose" className={styles.group} aria-labelledby="choose-title">
          <h2 id="choose-title">What do you serve?</h2>
          <div><dl className={styles.factCards}>{FIRST_ORDER_PICKS.map(([drink, href, dose]) => <div key={href}><dt><SiteLink href={href}>{drink}</SiteLink></dt><dd>{dose}</dd></div>)}</dl>
          <p className={styles.after}>Not sure which line? <SiteLink href="/my-menu">Build your menu</SiteLink> and see the drinks with their cost per cup.</p></div>
        </section>
        <section id="steps" className={styles.group} aria-labelledby="steps-title">
          <h2 id="steps-title">How to order</h2>
          <div><div className={styles.text}><ol className={styles.steps}>{FIRST_ORDER_STEPS.map(([title, text]) => <li key={title}><strong>{title}.</strong> {text}</li>)}</ol></div>
          <p className={styles.after}>Ordering many products at once? <SiteLink href="/quick-order">Quick order</SiteLink> lists every product with its price on one page.</p></div>
        </section>
        <section id="terms" className={styles.group} aria-labelledby="terms-title">
          <h2 id="terms-title">What to know before you pay</h2>
          <div><dl className={styles.factCards}>
            <div><dt>Minimum order</dt><dd>None, from one pack</dd></div>
            <div><dt>Delivery in the UAE</dt><dd>{UAE_DELIVERY_FEE_LABEL}, free from {UAE_FREE_DELIVERY_FROM_LABEL}</dd></div>
            <div><dt>Returns</dt><dd>Any unopened pack within {RETURN_DAYS} days</dd></div>
            <div><dt>Drink not selling</dt><dd>Free swap of an unopened pack for another flavour of the same line within {SWAP_DAYS} days</dd></div>
            <div><dt>Tax invoice</dt><dd>Add your company name and TRN at checkout</dd></div>
          </dl>
          <p className={styles.after}><SiteLink href="/delivery-returns">Delivery and returns in detail</SiteLink></p></div>
        </section>
        <Help title="Want to taste first?" text={`Free samples for cafés, or make the drinks yourself at our showroom bar in Al Quoz, ${SITE_FACTS.showroom.hoursSentence}.`}>
          <SiteLink className="ds-btn-secondary" href="/request-samples">Get free samples</SiteLink>
        </Help>
      </div>
    </main>
  );
}
