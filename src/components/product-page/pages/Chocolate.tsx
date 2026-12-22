import { HomeAddToCart } from "@/components/home/HomeAddToCart";
import { FaqAccordion, type FaqItem } from "@/components/site/FaqAccordion";
import { Calendar, Clock, Cup, Leaf } from "@/components/site/Icons";
import { ProductAbout } from "@/components/site/ProductAbout";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import {
  CHOCOLATE_RECIPES, CLIENT_LOGOS, CLIENT_REVIEW, FEATURED_FLAVOURS, FLAVOUR_GROUPS, LAB_FACTS,
} from "@/data/chocolate-page";
import { LINE_HERO } from "@/data/line-hero";
import { LINE_NUTRITION } from "@/data/line-nutrition";
import { formatInclVat, formatShopMoney, withVat } from "@/lib/shop-payment";
import { skuPagesForLine, type SkuPage } from "@/lib/sku-pages";
import { cx } from "../blocks";
import { StickyFlavourLink } from "../StickyFlavourLink";
import type { ProductPageProps } from "../types";
import styles from "./Chocolate.module.css";

const LINE = "chocolate";
const SAMPLES = "/contacts?type=samples";
const pages = skuPagesForLine(LINE);
const byFlavour = new Map(pages.map((page) => [page.content.flavour, page]));

const featured = FEATURED_FLAVOURS.flatMap((item) => {
  const page = byFlavour.get(item.flavour);
  return page ? [{ ...item, page }] : [];
});
const shortName = (flavour: string) => flavour.replace(/^Hot Chocolate /, "");
const cupsIn = (page: SkuPage) => Number.parseInt(page.content.numbers.cupsPerPack ?? "", 10) || null;

function cupPrice(page: SkuPage) {
  const cups = cupsIn(page);
  return page.unitAmount === null || !cups ? null : formatShopMoney(Math.round(withVat(page.unitAmount) / cups));
}

// A flavour added to the catalogue but not to a group still gets its row.
const known = new Set([...FEATURED_FLAVOURS.map((item) => item.flavour as string), ...FLAVOUR_GROUPS.flatMap((group) => group.flavours)]);
const groups = [
  ...FLAVOUR_GROUPS.map((group) => ({ title: group.title, pages: group.flavours.flatMap((flavour) => byFlavour.get(flavour) ?? []) })),
  { title: "More", pages: pages.filter((page) => !known.has(page.content.flavour)) },
].filter((group) => group.pages.length);
const someUnpriced = groups.some((group) => group.pages.some((page) => page.unitAmount === null));

const facts = [
  { Icon: Clock, title: "Ready in 40 seconds", text: "Two ingredients: base and milk" },
  { Icon: Cup, title: "Hot or iced", text: "One pouch for both menus" },
  { Icon: Leaf, title: "Works with plant milk", text: "Oat and almond steam well" },
  { Icon: Calendar, title: "18 months shelf life", text: "Store below 25 °C" },
];

const steps = [
  { image: "milk", width: 65, height: 133, value: "200 ml milk", text: "Any fat content, or plant milk" },
  { image: "base", width: 63, height: 110, value: "35 g base", text: "Straight into the pitcher" },
  { image: "steam", width: 111, height: 139, value: "65 °C", text: "Steam, froth, pour. Makes one 8\u00a0oz cup" },
];

const certificates = [
  { file: "haccp", alt: "HACCP registered, EIAC", width: 360, height: 208 },
  { file: "iso22000", alt: "ISO 22000 registered, EIAC", width: 360, height: 208 },
  { file: "halal", alt: "Halal UAE", width: 219, height: 219 },
  { file: "brcgs", alt: "BRCGS Food Safety", width: 346, height: 82 },
];

const serving = LINE_NUTRITION[LINE]?.[0];
const labText = LAB_FACTS && [`Ingredients: ${LAB_FACTS.ingredients}.`, `Contains: ${LAB_FACTS.contains}.`, LAB_FACTS.traces && `May contain traces of: ${LAB_FACTS.traces}.`].filter(Boolean).join(" ");

const questions: FaqItem[] = [
  { q: "How fast is delivery?", a: SITE_FACTS.delivery.uae },
  ...(labText ? [{ q: "Ingredients and allergens", a: labText }] : []),
  { q: "Can I taste it first?", a: `Yes. Samples are free. Or come to our showroom in ${SITE_FACTS.showroom.area}, ${SITE_FACTS.showroom.city}: ${SITE_FACTS.showroom.hours}.` },
  ...(serving ? [{ q: "What is in one serving?", a: `${serving.rows.map((row) => `${row.label}: ${row.value}`).join(", ")}. Classic, 35 g of base, without milk.` }] : []),
  { q: "How do I store it?", a: "In a cool, dry place below 25 °C, away from direct sunlight. Shelf life is 18 months." },
  { q: "Can I use it in vending machines?", a: "Yes. The powder flows freely and does not clump in hoppers. Ask your distributor for the vending dosage." },
  { q: "Where can I buy it in my country?", a: `Through our distributors in ${SITE_FACTS.distributorCountries} countries. Find yours on the Distributors page.` },
];

const showPhotos = CHOCOLATE_RECIPES.every((recipe) => recipe.photo);

export function ChocolatePage({ product }: ProductPageProps) {
  const classic = featured[0]?.page;
  const price = classic?.unitAmount ?? null;
  const perCup = classic && cupPrice(classic);

  return (
    <main id="main" className={styles.page}>
      <section id="chocolate-hero" className={styles.hero} aria-labelledby="product-title" data-product-shop-hero={LINE}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <SiteLink href="/">Home</SiteLink><span aria-hidden="true">›</span>
          <SiteLink href="/shop">Products</SiteLink><span aria-hidden="true">›</span>
          <SiteLink href={product.route} aria-current="page">{product.name}</SiteLink>
        </nav>
        <div className={styles.scene}>
          <span className={styles.markThe} aria-hidden="true" />
          <span className={styles.markWord} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout with its own shadow */}
          <img src="/images/chocolate/hero-1280.webp" srcSet="/images/chocolate/hero-720.webp 720w, /images/chocolate/hero-1280.webp 1280w"
            sizes="(max-width: 767px) 100vw, 53vw" width={1280} height={1384} fetchPriority="high" decoding="async"
            alt="The Base Chocolate, 500 g pouch, and a glass of hot chocolate with marshmallows" />
        </div>
        <div className={styles.intro}>
          <p className={styles.name}>{product.name}</p>
          <h1 className={styles.keyword} id="product-title">{LINE_HERO[LINE].h1}</h1>
          <p className={styles.lead}>Add milk, steam and serve. Hot or iced.</p>
          {price !== null && perCup && (
            <div className={styles.price}>
              <p className={styles.priceNote}>Price from, incl. VAT</p>
              <dl className={styles.plaque}>
                <div><dt>Pouch, {cupsIn(classic)} cups</dt><dd>{formatShopMoney(withVat(price))}</dd></div>
                <div><dt>One cup</dt><dd>{perCup}</dd></div>
              </dl>
            </div>
          )}
          <div className={styles.acts}>
            <SiteLink href={`${product.route}#flavours`} className={cx(styles.act, styles.dark)} data-location="line_hero">Choose a flavour</SiteLink>
            <SiteLink href={SAMPLES} className={cx(styles.act, styles.glass)} data-location="line_hero">Get a free sample</SiteLink>
          </div>
        </div>
      </section>

      <section className={styles.facts} aria-label="Made for service">
        <ul>
          {facts.map(({ Icon, title, text }) => (
            <li key={title}><span className={styles.icon}><Icon size={30} /></span><h2>{title}</h2><p>{text}</p></li>
          ))}
        </ul>
      </section>

      <section className={styles.trusted} aria-label="Who uses The Base">
        <p>{SITE_FACTS.pointsOfSaleLabel} in {SITE_FACTS.countriesLabel} make drinks with {SITE_FACTS.brand}</p>
        {CLIENT_LOGOS.length > 0 && (
          <ul>
            {CLIENT_LOGOS.map((logo) => (
              // eslint-disable-next-line @next/next/no-img-element -- logos ship pre-sized
              <li key={logo.name}><img src={logo.src} alt={logo.name} width={logo.width} height={logo.height} loading="lazy" decoding="async" /></li>
            ))}
          </ul>
        )}
      </section>

      <section id="flavours" className={styles.section} aria-labelledby="flavours-title">
        <h2 id="flavours-title" className={styles.title}>Choose a flavour</h2>
        <p className={styles.sub}>{someUnpriced ? "Order two of them now. For the rest, open the flavour and ask us for a price." : "Every flavour comes in a 500 g pouch."}</p>
        <div className={styles.flavours}>
          {featured.map(({ page, label, note, flavour }) => {
            const front = page.gallery[0].src;
            const cup = cupPrice(page);
            return (
              <article key={flavour} className={styles.card}>
                <SiteLink href={page.path} className={styles.cardMain}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- the flavour's own pack front */}
                  {front && <img src={front} srcSet={`${front.replace(/01\.webp$/, "01-400.webp")} 400w, ${front} 1200w`} sizes="(max-width: 767px) 130px, 360px" width={1200} height={1200} alt={`${label}, 500 g pouch`} loading="lazy" decoding="async" />}
                  <h3>{label}</h3>
                  <p>{note}</p>
                  <strong>{page.unitAmount === null ? "Price on request" : formatShopMoney(withVat(page.unitAmount))}</strong>
                  {cup && <small>{cup} per cup, incl. VAT</small>}
                </SiteLink>
                {page.sellable
                  ? <HomeAddToCart line={LINE} flavour={flavour} name={page.content.name} source="line_flavours" className={cx(styles.act, styles.dark)} label="Add to cart" />
                  : <SiteLink href={page.path} className={cx(styles.act, styles.dark)}>Get price</SiteLink>}
              </article>
            );
          })}
          <div className={styles.more}>
            <h3>{groups.reduce((sum, group) => sum + group.pages.length, 0)} more flavours</h3>
            {groups.map((group) => (
              <div key={group.title}>
                <h4>{group.title}</h4>
                <ul>
                  {group.pages.map((page) => (
                    <li key={page.path}>
                      <SiteLink href={page.path}><span>{shortName(page.content.flavour)}</span><span>{page.unitAmount === null ? "Get price" : formatInclVat(page.unitAmount)}</span></SiteLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-to-prepare" className={styles.section} aria-labelledby="prepare-title">
        <h2 id="prepare-title" className={styles.title}>How to make one cup</h2>
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step.image}>
              {/* eslint-disable-next-line @next/next/no-img-element -- line drawing */}
              <img src={`/images/chocolate/prep-${step.image}.svg`} alt="" width={step.width} height={step.height} loading="lazy" />
              <div><h3>{step.value}</h3><p>{step.text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section} aria-labelledby="recipes-title">
        <h2 id="recipes-title" className={styles.title}>Three drinks from one pouch</h2>
        <p className={styles.sub}>You stock one base and sell three drinks.</p>
        <div className={styles.recipes}>
          {CHOCOLATE_RECIPES.map((recipe) => (
            <article key={recipe.name}>
              {showPhotos && recipe.photo && (
                <div className={cx(styles.photo, recipe.photo.cutout && styles.cutout)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized drink photo */}
                  <img src={recipe.photo.src} alt={recipe.photo.alt} loading="lazy" decoding="async" />
                </div>
              )}
              <div className={styles.recipe}>
                <h3>{recipe.name}</h3>
                <p>{recipe.serve}</p>
                <dl>{recipe.rows.map(([item, dose]) => <div key={item}><dt>{item}</dt><dd>{dose}</dd></div>)}</dl>
                <p>{recipe.method}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {CLIENT_REVIEW && (
        <section className={styles.section} aria-label="What a client says">
          <figure className={styles.review}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized portrait */}
            {CLIENT_REVIEW.photo && <img src={CLIENT_REVIEW.photo} alt="" width={144} height={144} loading="lazy" decoding="async" />}
            <div>
              <blockquote>{CLIENT_REVIEW.quote}</blockquote>
              <figcaption>{CLIENT_REVIEW.person}<br />{CLIENT_REVIEW.place}</figcaption>
            </div>
          </figure>
        </section>
      )}

      <section className={styles.section} aria-labelledby="own-title">
        <div className={styles.own}>
          <div>
            <h2 id="own-title" className={styles.title}>Your own flavour</h2>
            <p>Describe the drink. Our technologists develop the base, you taste it, and our UAE factory makes it. {SITE_FACTS.newProductMinimum}.</p>
            <SiteLink href="/rnd#rnd-form" className={cx(styles.act, styles.glass)}>Describe your flavour</SiteLink>
          </div>
          <div className={styles.blank} aria-hidden="true">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout */}
              <img src="/images/chocolate/pouch-blank.webp" alt="" width={524} height={857} loading="lazy" decoding="async" />
              <span>Your flavour</span>
            </div>
          </div>
        </div>
      </section>

      <FaqAccordion
        id="product-faq" title="Before you order" className={styles.questions} items={questions}
        intro="Made in our own factory in the UAE. Certified to HACCP, ISO 22000, Halal and BRCGS."
        link={(
          <>
            <span className={styles.certs}>
              {certificates.map((item) => (
                // eslint-disable-next-line @next/next/no-img-element -- certificate marks ship pre-sized
                <span key={item.file}><img src={`/images/chocolate/cert-${item.file}.webp`} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" /></span>
              ))}
            </span>
            <a href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I have a question about ${product.name}.\nhttps://thebasebev.com/ae${product.route}?utm_source=whatsapp&utm_medium=line_questions`)}`}
              className={cx(styles.act, styles.dark)} target="_blank" rel="noopener noreferrer" data-location="line_questions">Ask on WhatsApp</a>
          </>
        )}
      />
      <div className={styles.about}><ProductAbout line={LINE} /></div>
      <StickyFlavourLink route={product.route} after="chocolate-hero" flavours="flavours" />
    </main>
  );
}
