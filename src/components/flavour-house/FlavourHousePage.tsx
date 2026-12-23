import { FaqAccordion, type FaqItem } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { ExtractPicker } from "./ExtractPicker";
import { EXTRACT_GROUPS, FLAVOUR_FORMATS, FLAVOUR_STEPS } from "./flavour-house-data";
import styles from "./FlavourHousePage.module.css";

const EXTRACT_COUNT = EXTRACT_GROUPS.reduce((sum, group) => sum + group.items.length, 0);

const QUESTIONS: FaqItem[] = [
  { q: "Do you make custom flavours?", a: "Yes. Send a brief with your drink, base and target taste. Our lab builds the flavour and tests it in your base before you approve it." },
  { q: "Is there a minimum order?", a: "Custom flavours have a minimum order agreed per project. Extracts from the list ship in standard packs." },
  { q: "Which formats do you supply?", a: "Liquid water soluble flavours, dry flavours on a carrier, emulsions for cola and citrus, and CO2 and water plant extracts." },
];

export function FlavourHousePage() {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero} aria-labelledby="fh-title">
        <p className={styles.name}>The Base Flavour House</p>
        <h1 id="fh-title" className={styles.keyword}>Flavours and plant extracts for drinks</h1>
        <p className={styles.lead}>
          Built by the team behind 600+ flavours across 24 product lines. Every flavour is tested inside
          the drink it goes into: milk, water, hot, iced or sparkling.
        </p>
        <dl className={styles.plaque}>
          <div><dt>plant extracts</dt><dd>{EXTRACT_COUNT}</dd></div>
          <div><dt>formats</dt><dd>4</dd></div>
          <div><dt>countries we supply</dt><dd>{SITE_FACTS.countriesLabel.replace(/\D+$/, "")}</dd></div>
        </dl>
        <div className={styles.acts}>
          <SiteLink href="/flavour-house#extracts" className={`${styles.act} ${styles.light}`} data-location="flavour_house_hero">See the extracts</SiteLink>
          <SiteLink href="/rnd#rnd-form" className={`${styles.act} ${styles.outline}`} data-location="flavour_house_hero">Send a brief</SiteLink>
        </div>
      </section>

      <section id="extracts" className={styles.section} aria-labelledby="extracts-title">
        <h2 id="extracts-title" className={styles.title}>Choose an extract</h2>
        <p className={styles.sub}>{EXTRACT_GROUPS.length} groups, {EXTRACT_COUNT} extracts. Ask us for samples, specifications and prices.</p>
        <ExtractPicker groups={EXTRACT_GROUPS} act={styles.act} dark={styles.dark} />
      </section>

      <section className={styles.section} aria-labelledby="formats-title">
        <h2 id="formats-title" className={styles.title}>What we make</h2>
        <ul className={styles.grid}>
          {FLAVOUR_FORMATS.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.body}</p></li>)}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="steps-title">
        <h2 id="steps-title" className={styles.title}>From brief to production</h2>
        <ol className={styles.grid}>
          {FLAVOUR_STEPS.map((item, index) => <li key={item.title}><span className={styles.step}>{index + 1}</span><h3>{item.title}</h3><p>{item.body}</p></li>)}
        </ol>
        <p className={styles.sub}>R&D lab in Al Quoz, Dubai. Production in Johor, Malaysia, from 2027.</p>
      </section>

      <FaqAccordion items={QUESTIONS} id="flavour-house-faq" link={<SiteLink href="/request-samples">Free samples</SiteLink>} />
    </main>
  );
}
