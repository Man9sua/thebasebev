import base from "@/components/about/AboutPage.module.css";
import { MenuBrief } from "@/components/private-label/MenuBrief";
import { briefText } from "@/components/private-label/client-text";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SHELF, SHELF_DRINKS } from "@/components/private-label/shelf";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { translator } from "@/i18n/translate";
import { CUP_EXAMPLE } from "@/lib/cup-example";
import { withoutUaePrices } from "@/lib/uae-prices";
import { CATALOGUE_FILE, SPEC_COUNT } from "@/lib/spec-sheets";
import styles from "./Business.module.css";

const ROUTE = "/for-chains";
const { cartons, pouchesPerCarton } = SITE_FACTS.pallet;

// What the operations, menu, purchasing and quality people of a chain ask for, in the order it hurts.
const PROBLEMS = [
  { title: "The same drink tastes different in two outlets", answer: "Flavour and sweetness are already in the base. The barista weighs one dose and adds milk or water.", proof: "One dose for each cup size" },
  { title: "New people behind the bar every few months", answer: "A drink takes two or three actions. Your team gets recipe cards and training.", proof: "Matcha latte in 30 seconds" },
  { title: "The menu grows and the queue grows with it", answer: "We look for several drinks in one pack, so the shelf stays short.", proof: `${SHELF.length} packs make ${SHELF_DRINKS} drinks` },
  { title: "Nobody can say what one cup costs", answer: "Dose and price per cup are written down before the first delivery.", proof: `Matcha base for one cup: ${CUP_EXAMPLE.perCup}` },
  { title: "Seasonal drinks are ready too late", answer: "We plan the year with you and start each season from bases that already exist.", proof: SITE_FACTS.launchTime },
  { title: "Guests ask for less sugar", answer: "Bases without added sugar, pure matcha and flavour sachets with no sugar. For a new recipe you set the sugar level.", proof: "Sugar per 100 g is on every specification" },
  { title: "The quality team waits for documents", answer: "Ingredients, allergens, nutrition and storage for each product, ready to download.", proof: `${SPEC_COUNT} specifications online` },
  { title: "Deliveries come from different countries", answer: "Bases are made and packed in our own factory in the UAE and ship on full pallets.", proof: `${(cartons * pouchesPerCarton).toLocaleString("en-US")} packs on one pallet` },
];

// A chain decides as a group. Each reader finds their own answer without reading the rest.
const TEAM = [
  { title: "Purchasing and quality", gets: [`${SPEC_COUNT} specifications with allergens`, `${SITE_FACTS.certificates.join(", ")} certificates`, "One factory, from one pack to a full pallet"], link: { label: "Open the specifications", href: "/downloads" } },
  { title: "Finance", gets: ["Dose and price per cup in writing", `Example: matcha base for a cup, ${CUP_EXAMPLE.perCup}`, "Fewer different products to buy and store"], link: { label: "Count it for your outlets", href: "/chain-calculator" } },
  { title: "Operations", gets: ["Recipe cards you can print now", "Training for your bar team", "The same taste in every outlet"], link: { label: "Print recipe cards", href: "/my-menu" } },
] as const;

const START = [
  { title: "Send us your menu", text: "Best sellers, weak drinks, number of outlets and the price per cup you want." },
  { title: "Taste", text: "We make the drinks in our Dubai showroom or send free samples to your team." },
  { title: "Test in one or two outlets", text: "Compare the time, the taste and the cost of a cup with what you serve today." },
  { title: "Open it in every outlet", text: "Recipe cards, training and a delivery plan for the whole chain." },
];

const FAQ = [
  { q: "Can we start with one outlet?", a: `Yes. ${SITE_FACTS.minimumOrder}, so a test does not need a contract or a large stock.` },
  { q: "Can the taste be only ours?", a: "Yes. The lab makes a flavour for you from 300 doypacks, about 150 kg in 500 g packs, and the formula belongs to you after you approve it." },
  { q: "Will it work with our milk and machines?", a: "We test the drink with your milk, cups and equipment. Milk-based lines also work with plant milk, but most bases contain milk protein, so check the specification for allergens." },
  { q: "Which documents does our quality team get?", a: `A specification for every product with ingredients, allergens, nutrition and storage, and ${SITE_FACTS.certificates.join(", ")} certificates. Export shipments add a certificate of origin, invoice and packing list.` },
  { q: "Do you train our bar team?", a: "Yes. We train your team in groups from 20 people and give you recipe cards for every drink. A matcha latte from our base takes about 30 seconds." },
  { q: "Do you supply outlets in other countries?", a: `Yes, we supply ${SITE_FACTS.countriesLabel} and have ${SITE_FACTS.distributorCountriesLabel}.` },
];

/** market: a country with its own distributor. The page keeps doses and leaves out UAE prices. */
export function ChainsPage({ market = null }: { market?: string | null } = {}) {
  const problems = market ? withoutUaePrices(PROBLEMS) : PROBLEMS;
  const team = market ? withoutUaePrices(TEAM) : TEAM;
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={base.hero} aria-labelledby="ch-title">
        <div className={base.intro}>
          <h1 id="ch-title">Drink bases for café chains</h1>
          <p className={base.lead}>The same drink in every outlet, at a cost per cup agreed in advance, with documents for your quality team.</p>
          <div className={base.acts}>
            <PageAnchor route={ROUTE} target="brief" className={`${base.act} ${base.dark}`}>Tell us about your menu</PageAnchor>
            <a href={CATALOGUE_FILE} download className={`${base.act} ${base.light}`}>Download the catalogue</a>
          </div>
        </div>
        <picture>
          <source media="(max-width: 899px)" srcSet="/images/hero/cold-phone-720.webp 720w, /images/hero/cold-phone.webp 1000w" sizes="100vw" width={1000} height={1000} />
          <img src="/images/hero/cold.webp" alt="Cold drinks made with The Base" width={2400} height={1350} fetchPriority="high" decoding="async" />
        </picture>
      </section>

      <section className={shared.section} aria-labelledby="ch-problems">
        <div className={shared.head}>
          <h2 id="ch-problems">What slows a chain down, and what we do about it</h2>
        </div>
        <div className={shared.table}>
          <table>
            <thead><tr><th scope="col">The problem</th><th scope="col">What we do</th><th scope="col">What you can check</th></tr></thead>
            <tbody>{problems.map((row) => <tr key={row.title}><th scope="row" className={styles.problem}>{row.title}</th><td>{row.answer}</td><td className={styles.check}>{row.proof}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby="ch-start">
        <h2 id="ch-start">Start with one outlet</h2>
        <ol className={`${base.path} ${styles.four}`}>{START.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section className={shared.section} aria-labelledby="ch-proof">
        <div className={shared.proof}>
          <h2 id="ch-proof">12+ large chains in the Middle East built their menu with us</h2>
          <p>Our bases are used in {SITE_FACTS.pointsOfSale}+ points of sale. Come and taste the drinks at our bar.</p>
          <SiteLink href="/showroom" className={base.more}>Book a tasting in Dubai</SiteLink>
        </div>
      </section>

      <section className={shared.section} aria-labelledby="ch-files">
        <div className={shared.head}><h2 id="ch-files">What each team in your company gets</h2></div>
        <div className={`${base.cards} ${styles.files}`}>
          {team.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <ul className={`${shared.ticks} ${styles.team}`}>{item.gets.map((text) => <li key={text}>{text}</li>)}</ul>
              <SiteLink href={item.link.href} className={base.more}>{item.link.label}</SiteLink>
            </article>
          ))}
        </div>
      </section>

      <section className={`${shared.section} ${shared.apply}`} id="brief" aria-labelledby="ch-brief">
        <div className={shared.head}>
          <h2 id="ch-brief">Tell us about your menu</h2>
          <p>A few lines are enough. We will ask for the details ourselves.</p>
          <a href={SITE_FACTS.whatsapp.href} target="_blank" rel="noopener noreferrer" className={base.more} data-track="whatsapp">Or send your menu on WhatsApp</a>
        </div>
        <MenuBrief text={briefText(translator("en"))} />
      </section>

      <FaqAccordion id="ch-faq" items={FAQ} title="Before you write" />
    </main>
  );
}
