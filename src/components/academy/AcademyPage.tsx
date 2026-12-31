import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import certified from "@/data/certified-baristas.json";
import { MENU_KITS, menuKitPrice } from "@/data/menu-kits";
import { RECIPES } from "@/lib/recipes";
import { AcademyTest } from "./AcademyTest";
import styles from "./Academy.module.css";

const ROUTE = "/academy";
const KIT = MENU_KITS[0];
const CERTIFIED: readonly { name: string; cafe: string; city: string; level: string; year: number }[] = certified;

const LEVELS = [
  { title: "Barista", text: "Doses, milk, foam and the same drink every time.", learn: ["Work from a recipe in grams", "Milk drinks at the right temperature", "Cold Foam and iced drinks"], state: "The written test is open now." },
  { title: "Mixologist, drinks without alcohol", text: "Lemonades, mojitos, iced tea and coffee mocktails for a café menu.", learn: ["Balance sweet, sour and aroma", "Several drinks from one base", "Garnish, glass and cost of a cup"], state: "We are collecting the first group." },
  { title: "Drink technologist", text: "How a drink goes from a glass on the bar to a product made at a factory.", learn: ["Dry blends, acidity and sweetness", "Working with flavours and a brief for a flavour house", "Stability, label and cost"], state: "We are collecting the first group in Dubai." },
];

const HOW = [
  { title: "Written test", text: "10 questions on this page. You see your result at once." },
  { title: "Practical test", text: "You film how you make a drink from our recipe. Our technologist watches the video." },
  { title: "Certificate", text: "After both tests you receive a certificate of The Base Academy with your name." },
];

const FAQ = [
  { q: "Is this an SCA certificate?", a: "No. It is a certificate of The Base Academy. It shows that you passed our written and practical tests." },
  { q: "Will I become a flavourist after the technologist level?", a: "No. Flavourists train for years inside a flavour house. We teach you to work with ready flavours: to dose them, describe a taste and write a brief." },
  { q: "Can I come to a class?", a: "Yes. We run free masterclasses in Dubai. Leave your topic on the masterclasses page and we write to you with the date." },
  { q: "Can my whole team take the test?", a: "Yes. Each barista opens this page and takes the test. In the form, write the name of your café and how many people you have." },
];

export function AcademyPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={base.hero} aria-labelledby="ac-title">
        <div className={base.intro}>
          <h1 id="ac-title">The Base Academy for baristas</h1>
          <p className={base.lead}>Learn from tested recipes, take the test and get a certificate with your name.</p>
          <div className={base.acts}>
            <PageAnchor route={ROUTE} target="test" className={`${base.act} ${base.dark}`}>Take the test</PageAnchor>
            <SiteLink href="/recipes" className={`${base.act} ${base.light}`}>Open the recipes</SiteLink>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/story/coffee-show-barista-1200.webp" srcSet="/images/story/coffee-show-barista-640.webp 640w, /images/story/coffee-show-barista-1200.webp 1200w" sizes="(max-width: 899px) 100vw, 56vw"
          width={1200} height={900} alt="A barista pours a drink in front of shelves with The Base packs" fetchPriority="high" decoding="async" />
      </section>

      <section className={`${base.made} ${shared.first}`} aria-labelledby="ac-levels">
        <h2 id="ac-levels">Three levels</h2>
        <div className={base.cards}>
          {LEVELS.map((level) => (
            <article key={level.title}><h3>{level.title}</h3><p>{level.text}</p><ul className={shared.ticks}>{level.learn.map((item) => <li key={item}>{item}</li>)}</ul><p className={styles.state}>{level.state}</p></article>
          ))}
        </div>
      </section>

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby="ac-how">
        <h2 id="ac-how">How you get the certificate</h2>
        <ol className={base.path}>{HOW.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <AcademyTest levels={LEVELS.map((level) => level.title)}>
        <section className={shared.section} aria-labelledby="ac-recipes">
          <div className={shared.head}><h2 id="ac-recipes">Recipes to learn from</h2></div>
          <div className={base.cards}>
            <article><h3>{RECIPES.length} recipes on the site</h3><p>Grams, steps and photos. Open to everyone, no registration.</p><SiteLink href="/recipes" className={base.more}>Open the recipes</SiteLink></article>
            <article><h3>{KIT.title}</h3><p>{KIT.drinks?.length} cold drinks in 12, 16 and 20 oz in one PDF. {menuKitPrice(KIT)}, download after payment.</p><SiteLink href="/menu-kits" className={base.more}>See the kit</SiteLink></article>
            <article><h3>Barista guide</h3><p>Grams of base, ml of milk, ice and method for every drink. Learn it, then print it for your station.</p><SiteLink href="/barista-guide" className={base.more}>Open the guide</SiteLink></article>
          </div>
        </section>
      </AcademyTest>

      {/* Sutherland, Alchemy: a name on a public list is worth more to a barista than a PDF. Only with their consent. */}
      <section className={shared.section} aria-labelledby="ac-certified">
        <div className={shared.head}>
          <h2 id="ac-certified">Certified baristas</h2>
          {CERTIFIED.length
            ? <p>Baristas who passed both tests and agreed to be listed.</p>
            : <p>Baristas who pass both tests and agree to be listed appear here with their city and café.</p>}
        </div>
        {CERTIFIED.length > 0 && <ul className={shared.ticks}>{CERTIFIED.map((person) => <li key={`${person.name}-${person.year}`}>{person.name}, {person.cafe}, {person.city}, {person.level} {person.year}</li>)}</ul>}
      </section>

      <FaqAccordion id="ac-faq" items={FAQ} title="Questions" />
    </main>
  );
}
