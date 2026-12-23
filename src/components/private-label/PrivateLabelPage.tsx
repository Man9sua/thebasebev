import base from "@/components/about/AboutPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { LINE_PAGES } from "@/data/line-pages";
import { BatchCheck } from "./BatchCheck";
import { MenuBrief } from "./MenuBrief";
import styles from "./PrivateLabelPage.module.css";

const ROUTE = "/private-labeling";

// Three visitors, three different first steps. Each one finds itself before reading about the lab.
const CLIENTS = [
  { title: "Coffee shop", need: "New drinks on the menu without new prep at the bar.", items: ["Ready bases, from one pack", "Recipes with doses for your cup size", "Your sticker on the pack from 300 pouches"], link: { label: "Get free samples", href: "/request-samples" } },
  { title: "Chain or franchise", need: "The same drink in every outlet, at a cost you agreed.", items: ["A taste made only for you", "Recipe cards and training for the bar team", `${SITE_FACTS.newProductMinimumShort}, launch from 15 days`], link: { label: "Tell us about your menu", href: `${ROUTE}#brief` } },
  { title: "Brand, roaster or retail", need: "A product on the shelf with your name on it.", items: [`Our bases in your pack, ${SITE_FACTS.productLinesLabel} to choose from`, "From 300 pouches per flavour", "Certificates and export documents"], link: { label: "Tell us about your product", href: `${ROUTE}#brief` } },
] as const;

const LAB = [
  { title: "Milk drinks", make: "Matcha, chocolate, chai, raf, cream latte", choose: "Sweetness, colour, body, how it works with your milk" },
  { title: "Blended drinks", make: "Frappe, milkshake", choose: "Thickness, coffee or no coffee, how long it holds in the cup" },
  { title: "Cold drinks", make: "Iced tea, lemonades, cordials", choose: "Acidity, sweetness, still or sparkling water" },
  { title: "Foams and toppings", make: "Cold Foam, freeze-dried fruit", choose: "Flavour, density, how long it holds on the drink" },
  { title: "Syrups, sauces and purées", make: "Powder syrups, chocolate and caramel sauces, fruit purées", choose: "Flavour, sugar, pack size" },
  { title: "One-cup formats", make: "Sachets, sticks, vending powders", choose: "Dose per cup, speed, your machine" },
] as const;

// Smallest order in the client's own pack, per flavour. A size without one clear figure is not listed.
const PACKS = [
  { pack: "Pouch", sizes: "50 g", from: "300 pouches with your sticker" },
  { pack: "Doypack", sizes: "100 g, 150 g, 500 g, 750 g, 1 kg", from: "300 pouches with your sticker" },
  { pack: "Sachet", sizes: "1 g", from: "20,000 sachets" },
  { pack: "Small tin", sizes: "50 g, 100 g", from: "3,000 tins" },
  { pack: "Medium tin", sizes: "450 g", from: "1,000 tins" },
  { pack: "Large tin", sizes: "950 g", from: "500 tins" },
  { pack: "Stick", sizes: "10 g, 20 g", from: "100 kg" },
] as const;

const STEPS = [
  { title: "We look at your menu", text: "What sells, what is missing, which milk and equipment you have. You get a list of drinks to test.", give: "Your menu, number of outlets, target cost per cup" },
  { title: "You taste", text: "First with our ready bases. If one fits, you can order it at once. If not, the lab makes a new one.", give: "Honest comments from your bar team" },
  { title: "The lab develops", text: "We change taste, sweetness and texture until you approve the sample on your own bar.", give: "One person who says yes" },
  { title: "We agree the cost", text: "Dose, price per cup, pack and shelf life are fixed before production, not after the launch.", give: "Your volume for the first months" },
  { title: "We produce", text: "The factory makes and packs the batch. Launch from 15 days after you approve the sample.", give: "Your logo and label texts" },
  { title: "Your team learns", text: "Recipe cards for the bar and training for baristas, so the drink tastes the same on every shift.", give: "A date before the launch" },
] as const;

// Real recipes from the line pages, made from one flavour of each base.
const drinks = (line: string, count = 3) => LINE_PAGES[line].recipes.slice(0, count).map((recipe) => recipe.name);
const SHELF = [
  { pack: "Chocolate Classic", line: "chocolate", drinks: drinks("chocolate") },
  { pack: "Matcha Classic", line: "matcha", drinks: drinks("matcha", 2) },
  { pack: "Iced Tea Lemon", line: "iced-tea", drinks: drinks("iced-tea") },
] as const;
const SHELF_DRINKS = SHELF.reduce((sum, item) => sum + item.drinks.length, 0);

const RESULT = [
  { title: "A tasted and approved drink", text: "You sign off the sample made on your own equipment." },
  { title: "Cost of one cup", text: "Dose and price are written down before the first delivery." },
  { title: "Recipe cards for the bar", text: "One page per drink: dose, milk, time, serving." },
  { title: "Specification", text: "Ingredients, allergens, nutrition, storage and shelf life." },
  { title: "Training", text: "We show your team how to make each drink." },
  { title: "A formula that is yours", text: "What we develop for you belongs to you after sign-off." },
] as const;

const FAQ = [
  { q: "What is the minimum order?", a: "Ready bases: one pack. Our base in your pack: 300 pouches per flavour with your sticker. A new flavour made only for you: 500 kg." },
  { q: "How much does development cost?", a: "Samples of ready bases are free. Development of a new formula is a paid service, and we credit the fee to your first production order." },
  { q: "How long does it take?", a: "Production takes from 15 days after you approve the sample. The time before that depends on how many rounds of tasting you need." },
  { q: "Who owns the formula?", a: "You do, after sign-off." },
  { q: "Are your products certified?", a: "Our factory in the UAE is certified to HACCP, ISO 22000, Halal and BRCGS." },
  { q: "Do you make ready-to-drink cans?", a: "Our lab develops the formula, and a partner line fills the cans. For a café or a chain a base for the bar is usually the quicker start: you can test the drink before you pay for cans." },
];

export function PrivateLabelPage() {
  return (
    <main id="main" className={`${base.page} ${styles.page}`}>
      <section className={base.hero} aria-labelledby="pl-title">
        <div className={base.intro}>
          <h1 id="pl-title">Drink development and private label for cafés and chains</h1>
          <p className={base.lead}>We look at your menu, develop the drinks in our Dubai lab, make the bases in our UAE factory and train your team.</p>
          <div className={base.acts}>
            <PageAnchor route={ROUTE} target="brief" className={`${base.act} ${base.dark}`}>Tell us about your menu</PageAnchor>
            <PageAnchor route={ROUTE} target="batch" className={`${base.act} ${base.light}`}>Check your volume</PageAnchor>
          </div>
        </div>
        <picture>
          <source media="(max-width: 899px)" srcSet="/images/hero/own-phone.webp" />
          <img src="/images/hero/own.webp" alt="The Base pouches in a beverage laboratory" fetchPriority="high" decoding="async" />
        </picture>
      </section>

      <section className={`${base.made} ${styles.first}`} aria-labelledby="pl-clients">
        <h2 id="pl-clients">Where do you start?</h2>
        <div className={base.cards}>
          {CLIENTS.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.need}</p>
              <ul className={styles.ticks}>{item.items.map((text) => <li key={text}>{text}</li>)}</ul>
              <SiteLink href={item.link.href} className={base.more}>{item.link.label}</SiteLink>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="pl-shelf">
        <div className={styles.head}>
          <h2 id="pl-shelf">A wide menu from a short shelf</h2>
          <p>We build the menu around bases that work in several drinks. Here are {SHELF.length} pouches and {SHELF_DRINKS} drinks. Your barista learns {SHELF.length} doses.</p>
        </div>
        <ul className={styles.shelf}>
          {SHELF.map((item) => (
            <li key={item.line}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout */}
              <img src={`/images/pack-${item.line}.webp`} alt="" width={400} height={540} loading="lazy" decoding="async" />
              <div><h3>{item.pack}</h3><ul>{item.drinks.map((name) => <li key={name}>{name}</li>)}</ul><SiteLink href={`/${item.line}`} className={base.more}>See the recipes</SiteLink></div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="pl-lab">
        <div className={styles.head}>
          <h2 id="pl-lab">What our lab can make for you</h2>
          <p>Our technologists have 20 years of experience in drinks. You decide how it should taste and work at the bar.</p>
        </div>
        <div className={styles.table}>
          <table>
            <thead><tr><th scope="col">Group</th><th scope="col">Products</th><th scope="col">What you choose</th></tr></thead>
            <tbody>{LAB.map((row) => <tr key={row.title}><th scope="row">{row.title}</th><td>{row.make}</td><td>{row.choose}</td></tr>)}</tbody>
          </table>
        </div>
        <SiteLink href="/rnd" className={base.more}>More about the lab</SiteLink>
      </section>

      <section className={`${base.band} ${styles.steps}`} data-wave aria-labelledby="pl-steps">
        <h2 id="pl-steps">From your menu to the first cup</h2>
        <ol className={base.path}>
          {STEPS.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p><p className={styles.give}><span>From you:</span> {step.give}</p></li>)}
        </ol>
      </section>

      <section className={styles.section} id="batch" aria-labelledby="pl-batch">
        <div className={styles.head}>
          <h2 id="pl-batch">Do you need your own flavour yet?</h2>
          <p>There is a smaller step before it: our ready base in your pack. Count how long each order will last you.</p>
        </div>
        <BatchCheck />
      </section>

      <section className={styles.section} id="packs" aria-labelledby="pl-packs">
        <div className={styles.head}>
          <h2 id="pl-packs">Your pack: sizes and first order</h2>
          <p>For our ready bases under your brand. The quantity is for one flavour.</p>
        </div>
        <div className={styles.table}>
          <table>
            <thead><tr><th scope="col">Pack</th><th scope="col">Sizes</th><th scope="col">First order from</th></tr></thead>
            <tbody>{PACKS.map((row) => <tr key={row.pack}><th scope="row">{row.pack}</th><td>{row.sizes}</td><td>{row.from}</td></tr>)}</tbody>
          </table>
        </div>
        <p className={styles.after}>Need another size or your own printed pack? Write to us, we will count it for you.</p>
      </section>

      <section className={styles.section} aria-labelledby="pl-result">
        <div className={styles.head}><h2 id="pl-result">What you have at the end</h2></div>
        <dl className={styles.result}>{RESULT.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>
      </section>

      <section className={styles.section} aria-labelledby="pl-proof">
        <div className={styles.proof}>
          <h2 id="pl-proof">12+ large chains in the Middle East built their menu with us</h2>
          <p>We work on two things at once: what the guest orders and what each cup costs the chain.</p>
          <SiteLink href="/showroom" className={base.more}>Taste the drinks in our Dubai showroom</SiteLink>
        </div>
      </section>

      <section className={`${styles.section} ${styles.apply}`} id="brief" aria-labelledby="pl-brief">
        <div className={styles.head}>
          <h2 id="pl-brief">Tell us about your menu</h2>
          <p>A few lines are enough. We will ask for the details ourselves.</p>
          <a href={SITE_FACTS.whatsapp.href} target="_blank" rel="noopener noreferrer" className={base.more} data-track="whatsapp">Or send your menu on WhatsApp</a>
        </div>
        <MenuBrief />
      </section>

      <FaqAccordion id="pl-faq" items={FAQ} title="Before you write" />
    </main>
  );
}
