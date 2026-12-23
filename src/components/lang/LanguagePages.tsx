import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { getProduct } from "@/data/products";
import { TRANSLATED_LINES } from "@/i18n/languages";
import type { Translator } from "@/i18n/translate";
import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";
import styles from "./LanguagePages.module.css";

type PageProps = { t: Translator };
const PACK_ONLY = new Set(["tea", "sugar-free", "garnish"]);

function Lines({ t }: PageProps) {
  return (
    <ul className={styles.lines}>
      {TRANSLATED_LINES.map((slug) => (
        <li key={slug}>
          <SiteLink href={t.href(`/${slug}`)}>
            <span className={styles.photo} data-pack={PACK_ONLY.has(slug) || undefined} style={{ background: `var(--line-${slug}-tint, var(--ds-cream))` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout */}
              <img src={PACK_ONLY.has(slug) ? `/images/pack-${slug}.webp` : `/images/glass-${slug}-480.webp`} alt="" loading="lazy" decoding="async" />
            </span>
            <span className={styles.lineName}>{t(getProduct(slug)!.name)}</span>
          </SiteLink>
        </li>
      ))}
    </ul>
  );
}

function Acts({ t, second = { label: "See the products", href: "/shop" } }: PageProps & { second?: { label: string; href: string } }) {
  return (
    <div className={styles.acts}>
      <SiteLink href={t.href("/request-samples")} className="ds-btn-primary">{t("Get free samples")}</SiteLink>
      <SiteLink href={t.href(second.href)} className="ds-btn-secondary">{t(second.label)}</SiteLink>
    </div>
  );
}

const NUMBERS = [
  { value: "600+", text: "flavours in 24 product lines" },
  { value: "26", text: "countries we supply" },
  { value: "5000+", text: "points of sale" },
  { value: "15", text: "days from brief to production" },
];

const BUSINESS = [
  { title: "Coffee shops", text: "Free samples, recipes with exact doses and help with your drinks menu.", href: "/request-samples", link: "Get free samples" },
  { title: "Chains and brands", text: "Our lab develops a drink for you, our factory makes it and packs it under your brand.", href: "/private-labeling", link: "Private label" },
  { title: "Distributors", text: "Up to 40% margin, a sample kit and training for your team.", href: "/distributors", link: "Terms for distributors" },
];

export const HOME_FAQ = [
  { q: "Is there a minimum order?", a: "No minimum for products in our catalogue: you can order one pack. For a new product developed for your brand, the minimum is 500 kg per new product." },
  { q: "Are your products certified?", a: "Yes. Products are Halal, HACCP and ISO 22000 certified." },
  { q: "How much is delivery in the UAE?", a: `${UAE_DELIVERY_FEE_LABEL} per order anywhere in the UAE. Free when the products in your order come to ${UAE_FREE_DELIVERY_FROM_LABEL} or more.` },
  { q: "Do you deliver outside the UAE?", a: "Online orders are delivered in the UAE only. In other countries you can buy from our distributors." },
];

export function LanguageHome({ t }: PageProps) {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero}>
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/hero/hot-phone.webp" />
          <img src="/images/hero/hot.webp" alt={t("The Base chocolate, matcha and chai latte pouches")} fetchPriority="high" decoding="async" />
        </picture>
        <div>
          <h1>{t("Drink ingredients for cafés, chains and hotels")}</h1>
          <p>{t("Bases for matcha, chocolate, coffee drinks, iced tea and lemonades. We develop and make them in our own factory in the UAE.")}</p>
          <Acts t={t} />
        </div>
      </section>
      <section className={styles.section}><h2>{t("Products")}</h2><Lines t={t} /></section>
      <section className={styles.section}>
        <h2>{t("Made and packed by us, not resold")}</h2>
        <dl className={styles.numbers}>{NUMBERS.map((item) => <div key={item.value}><dt>{t(item.text)}</dt><dd>{item.value}</dd></div>)}</dl>
      </section>
      <section className={styles.section}>
        <h2>{t("Who we work with")}</h2>
        <ul className={styles.business}>
          {BUSINESS.map((item) => <li key={item.title}><h3>{t(item.title)}</h3><p>{t(item.text)}</p><SiteLink href={t.href(item.href)} className="ds-link">{t(item.link)}</SiteLink></li>)}
        </ul>
      </section>
      <FaqAccordion items={HOME_FAQ.map(({ q, a }) => ({ q: t(q), a: t(a) }))} title={t("Before you order")} />
    </main>
  );
}

const ENGLISH_LINES = ["puree", "sauce", "electrolyte", "colour-collection", "add-ons", "at-home"];

export function LanguageShop({ t }: PageProps) {
  return (
    <main id="main" className={`${styles.page} ${styles.plain}`}>
      <section className={styles.section}>
        <h1>{t("Products")}</h1>
        <p className={styles.lead}>{t("Choose a line to see the flavours, doses and prices. In the UAE you can order online from one pack.")}</p>
        <Lines t={t} />
      </section>
      <section className={styles.section}>
        <h2>{t("Pages in English")}</h2>
        <ul className={styles.plainList}>
          {ENGLISH_LINES.map((slug) => <li key={slug}><SiteLink href={`/${slug}`} className="ds-link">{t(getProduct(slug)!.name)}</SiteLink></li>)}
          <li><SiteLink href="/shop" className="ds-link">{t("Full catalogue with search")}</SiteLink></li>
        </ul>
      </section>
    </main>
  );
}

function Agree({ t }: PageProps) {
  const [before, after] = t("I agree to the {privacy}.").split("{privacy}");
  return (
    <>
      <label className={styles.agree}><input name="privacy-consent" type="checkbox" value="yes" required /><span>{before}<SiteLink href="/privacy" className="ds-link">{t("Privacy Policy")}</SiteLink>{after}</span></label>
      <div className="js-errorbox-all t-form__errorbox-wrapper" style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
    </>
  );
}

// Field names and the hidden form name are what /api/leads expects; only the labels are translated.
// The form ids are the English ones, so a lead lands in the same place.
function Contact({ t }: PageProps) {
  return (
    <>
      <label><span>{t("Full name")}</span><input name="name" type="text" autoComplete="name" required /></label>
      <label><span>{t("Company")}</span><input name="company" type="text" autoComplete="organization" /></label>
      <label><span>{t("Email")}</span><input name="email" type="email" autoComplete="email" dir="ltr" required /></label>
      <label><span>{t("Phone / WhatsApp")}</span><input name="Phone" type="tel" autoComplete="tel" dir="ltr" placeholder="+971" required /></label>
    </>
  );
}

export function LanguageSamples({ t }: PageProps) {
  return (
    <main id="main" className={`${styles.page} ${styles.plain}`}>
      <section className={`${styles.section} ${styles.split}`}>
        <div>
          <h1>{t("Free samples")}</h1>
          <p className={styles.lead}>{t("Tell us which drinks you make. We pick the samples and send recipes with doses.")}</p>
          <p>{t(`Or come to our showroom in ${SITE_FACTS.showroom.area}, ${SITE_FACTS.showroom.city}: ${SITE_FACTS.showroom.hours}.`)}</p>
        </div>
        <form id="form1855223381" className={`t-form js-form-proccess ${styles.form}`}>
          <input type="hidden" name="tildaspec-formname" value="Free Sample" />
          <input type="hidden" name="product" value="samples" />
          <input type="hidden" name="language" value={t.lang} />
          <div className="t-form__inputsbox">
            <Contact t={t} />
            <label><span>{t("Country")}</span><input name="country" type="text" autoComplete="country-name" required /></label>
            <label><span>{t("What would you like to taste?")}</span><textarea name="text" rows={4} placeholder={t("For example: matcha, chocolate, iced tea.")} /></label>
            <Agree t={t} />
            <button type="submit" className="ds-btn-primary">{t("Send the request")}</button>
          </div>
          <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }} role="status">{t("Thank you. We have your request and will write to you.")}</div>
        </form>
      </section>
    </main>
  );
}

const FORMATS = [
  { value: "Private label premixes", title: "Our bases under your brand", text: "Choose from 24 product lines. From 300 pouches per flavour with your sticker." },
  { value: "Custom product development", title: "A new drink from scratch", text: "Our lab develops the recipe. You taste pilot samples before production." },
  { value: "Canned milk drinks", title: "Canned milk drinks", text: "Ready-to-drink matcha, chocolate and coffee with oat, coconut or dairy milk." },
  { value: "R&D and contract manufacturing", title: "Contract manufacturing", text: "Exclusive formulas and production in the UAE with export documents." },
];
const STEPS = [
  { title: "Brief", text: "Tell us the drink, the market and the target cost per cup." },
  { title: "Samples", text: "The lab sends samples to taste on your bar." },
  { title: "Pilot batch", text: "A small run to test with your team and guests." },
  { title: "Production", text: "Full production in our factory in the UAE, from 15 days." },
];

export function LanguagePrivateLabel({ t }: PageProps) {
  return (
    <main id="main" className={`${styles.page} ${styles.plain}`}>
      <section className={styles.section}>
        <h1>{t("Drinks under your brand")}</h1>
        <p className={styles.lead}>{t("We develop and make drink bases for your brand, from the first idea to the packed product. Minimum order 500 kg per new product, launch from 15 days.")}</p>
        <ul className={styles.business}>{FORMATS.map((item) => <li key={item.value}><h2>{t(item.title)}</h2><p>{t(item.text)}</p></li>)}</ul>
      </section>
      <section className={styles.section}>
        <h2>{t("How it works")}</h2>
        <ol className={styles.steps}>{STEPS.map((step) => <li key={step.title}><h3>{t(step.title)}</h3><p>{t(step.text)}</p></li>)}</ol>
      </section>
      <section id="brief" className={`${styles.section} ${styles.split}`}>
        <div><h2>{t("Tell us about your drink")}</h2><p>{t("A few lines are enough. We will ask for the details ourselves.")}</p></div>
        <form id="form1855232921" className={`t-form js-form-proccess ${styles.form}`}>
          <input type="hidden" name="tildaspec-formname" value="Custom flavor for your brand" />
          <input type="hidden" name="language" value={t.lang} />
          <div className="t-form__inputsbox">
            <Contact t={t} />
            <label><span>{t("Format")}</span><select name="product">{FORMATS.map((item) => <option key={item.value} value={item.value}>{t(item.title)}</option>)}</select></label>
            <label><span>{t("Your drink, market and volume")}</span><textarea name="text" rows={5} /></label>
            <Agree t={t} />
            <button type="submit" className="ds-btn-primary">{t("Send the request")}</button>
          </div>
          <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }} role="status">{t("Thank you. We have your request and will write to you.")}</div>
        </form>
      </section>
    </main>
  );
}

export function LanguageContacts({ t }: PageProps) {
  const { sales, export: exportDesk, office } = SITE_FACTS.phones;
  return (
    <main id="main" className={`${styles.page} ${styles.plain}`}>
      <section className={styles.section}>
        <h1>{t("Contacts")}</h1>
        <p className={styles.lead}>{t("WhatsApp is the fastest way to reach us.")}</p>
        <ul className={styles.business}>
          <li><h2>{t("Orders and samples in the UAE")}</h2><p><a href={`tel:${sales.e164}`} dir="ltr">{sales.label}</a></p><a className="ds-btn-primary" href={SITE_FACTS.whatsapp.href} target="_blank" rel="noopener noreferrer" data-track="whatsapp">{t("Message us on WhatsApp")}</a></li>
          <li><h2>{t("Other countries and distributors")}</h2><p>{t("Gaukhar, export manager")}<br /><a href={`tel:${exportDesk.e164}`} dir="ltr">{exportDesk.label}</a></p><a className="ds-btn-secondary" href={SITE_FACTS.exportWhatsapp.href} target="_blank" rel="noopener noreferrer" data-track="whatsapp">{t("Message us on WhatsApp")}</a></li>
          <li><h2>{t("Showroom")}</h2><p>{t(SITE_FACTS.showroom.address)}<br />{t(SITE_FACTS.showroom.hours)}</p><a className="ds-btn-secondary" href={SITE_FACTS.showroom.directions} target="_blank" rel="noopener noreferrer">{t("Open the map")}</a></li>
          <li><h2>{t("Office")}</h2><p><a href={`tel:${office.e164}`} dir="ltr">{office.label}</a><br /><a href={`mailto:${SITE_FACTS.email}`} dir="ltr">{SITE_FACTS.email}</a></p></li>
        </ul>
      </section>
    </main>
  );
}
