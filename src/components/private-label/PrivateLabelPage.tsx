import base from "@/components/about/AboutPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { translator, type LanguageCode } from "@/i18n/translate";
import { BatchCheck } from "./BatchCheck";
import { MenuBrief } from "./MenuBrief";
import { batchText, briefText } from "./client-text";
import { CLIENTS, FAQ, LAB, PACKS, RESULT, ROUTE, STEPS } from "./page-text";
import { SHELF, SHELF_DRINKS } from "./shelf";
import styles from "./PrivateLabelPage.module.css";

export function PrivateLabelPage({ lang = "en" }: { lang?: LanguageCode } = {}) {
  const t = translator(lang);
  // Pages that exist only in English keep their English address.
  const href = (path: string) => { const [route, hash] = path.split("#"); return `${t.href(route)}${hash ? `#${hash}` : ""}`; };
  return (
    <main id="main" className={`${base.page} ${styles.page}`}>
      <section className={base.hero} aria-labelledby="pl-title">
        <div className={base.intro}>
          <h1 id="pl-title">{t("Private label beverage manufacturer for cafés and chains")}</h1>
          <p className={base.lead}>{t("We look at your menu, develop the drinks in our Dubai lab, make the bases in our UAE factory and train your team.")}</p>
          <div className={base.acts}>
            <PageAnchor route={t.href(ROUTE)} target="brief" className={`${base.act} ${base.dark}`}>{t("Tell us about your menu")}</PageAnchor>
            <PageAnchor route={t.href(ROUTE)} target="batch" className={`${base.act} ${base.light}`}>{t("Check your volume")}</PageAnchor>
          </div>
        </div>
        <picture>
          <source media="(max-width: 899px)" srcSet="/images/hero/own-phone-720.webp 720w, /images/hero/own-phone.webp 1000w" sizes="100vw" width={1000} height={1000} />
          <img src="/images/hero/own.webp" alt={t("The Base pouches in a beverage laboratory")} width={2400} height={1350} fetchPriority="high" decoding="async" />
        </picture>
      </section>

      <section className={`${base.made} ${styles.first}`} aria-labelledby="pl-clients">
        <h2 id="pl-clients">{t("Where do you start?")}</h2>
        <div className={base.cards}>
          {CLIENTS.map((item) => (
            <article key={item.title}>
              <h3>{t(item.title)}</h3>
              <p>{t(item.need)}</p>
              <ul className={styles.ticks}>{item.items.map((text) => <li key={text}>{t(text)}</li>)}</ul>
              <SiteLink href={href(item.link.href)} className={base.more}>{t(item.link.label)}</SiteLink>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="pl-shelf">
        <div className={styles.head}>
          <h2 id="pl-shelf">{t("Many drinks from a few bases")}</h2>
          <p>{t("We build the menu around bases that work in several drinks. Here are {packs} pouches and {drinks} drinks. Your barista learns {packs} doses.", { packs: SHELF.length, drinks: SHELF_DRINKS })}</p>
        </div>
        <ul className={styles.shelf}>
          {SHELF.map((item) => (
            <li key={item.line}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout */}
              <img src={`/images/pack-${item.line}.webp`} alt={`${item.pack}, The Base`} aria-hidden width={400} height={540} loading="lazy" decoding="async" />
              <div><h3 dir="ltr">{item.pack}</h3><ul>{item.drinks.map((name) => <li key={name}>{t(name)}</li>)}</ul><SiteLink href={href(`/${item.line}`)} className={base.more}>{t("See the recipes")}</SiteLink></div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="pl-lab">
        <div className={styles.head}>
          <h2 id="pl-lab">{t("What our lab can make for you")}</h2>
          <p>{t("Our technologists have 20 years of experience in drinks. You decide how it should taste and work at the bar.")}</p>
        </div>
        <div className={styles.table}>
          <table>
            <thead><tr><th scope="col">{t("Group")}</th><th scope="col">{t("Products")}</th><th scope="col">{t("What you choose")}</th></tr></thead>
            <tbody>{LAB.map((row) => <tr key={row.title}><th scope="row">{t(row.title)}</th><td>{t(row.make)}</td><td>{t(row.choose)}</td></tr>)}</tbody>
          </table>
        </div>
        <SiteLink href="/rnd" className={base.more}>{t("More about the lab")}</SiteLink>
      </section>

      <section className={`${base.band} ${styles.steps}`} data-wave aria-labelledby="pl-steps">
        <h2 id="pl-steps">{t("From your menu to the first cup")}</h2>
        <ol className={base.path}>
          {STEPS.map((step) => <li key={step.title}><h3>{t(step.title)}</h3><p>{t(step.text)}</p><p className={styles.give}><span>{t("From you:")}</span> {t(step.give)}</p></li>)}
        </ol>
      </section>

      <section className={styles.section} id="batch" aria-labelledby="pl-batch">
        <div className={styles.head}>
          <h2 id="pl-batch">{t("How long will your first order last?")}</h2>
          <p>{t("The first order is 300 pouches of one flavour, for our base and for your own. Count how many days they last you.")}</p>
        </div>
        <BatchCheck route={t.href(ROUTE)} samples={t.href("/request-samples")} text={batchText(t)} />
      </section>

      <section className={styles.section} id="packs" aria-labelledby="pl-packs">
        <div className={styles.head}>
          <h2 id="pl-packs">{t("Your pack: sizes and first order")}</h2>
          <p>{t("For our bases and for a new flavour under your brand. The quantity is for one flavour.")}</p>
        </div>
        <div className={styles.table}>
          <table>
            <thead><tr><th scope="col">{t("Pack")}</th><th scope="col">{t("Sizes")}</th><th scope="col">{t("First order from")}</th></tr></thead>
            <tbody>{PACKS.map((row) => <tr key={row.pack}><th scope="row">{t(row.pack)}</th><td>{t(row.sizes)}</td><td>{t(row.from)}</td></tr>)}</tbody>
          </table>
        </div>
        <p className={styles.after}>{t("Need another size or your own printed pack? Write to us, we will count it for you.")}</p>
      </section>

      <section className={styles.section} aria-labelledby="pl-result">
        <div className={styles.head}><h2 id="pl-result">{t("What you have at the end")}</h2></div>
        <dl className={styles.result}>{RESULT.map((item) => <div key={item.title}><dt>{t(item.title)}</dt><dd>{t(item.text)}</dd></div>)}</dl>
      </section>

      <section className={styles.section} aria-labelledby="pl-proof">
        <div className={styles.proof}>
          <h2 id="pl-proof">{t("12+ large chains in the Middle East built their menu with us")}</h2>
          <p>{t("We work on two things at once: what the guest orders and what each cup costs the chain.")}</p>
          <SiteLink href="/showroom" className={base.more}>{t("Taste the drinks in our Dubai showroom")}</SiteLink>
        </div>
      </section>

      <section className={`${styles.section} ${styles.apply}`} id="brief" aria-labelledby="pl-brief">
        <div className={styles.head}>
          <h2 id="pl-brief">{t("Tell us about your menu")}</h2>
          <p>{t("A few lines are enough. We will ask for the details ourselves.")}</p>
          <a href={SITE_FACTS.whatsapp.href} target="_blank" rel="noopener noreferrer" className={base.more} data-track="whatsapp">{t("Or send your menu on WhatsApp")}</a>
        </div>
        <MenuBrief text={briefText(t)} lang={lang} />
      </section>

      <FaqAccordion id="pl-faq" items={t.deep(FAQ)} title={t("Before you write")} />
    </main>
  );
}
