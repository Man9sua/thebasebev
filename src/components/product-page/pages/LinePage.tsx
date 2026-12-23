import type { CSSProperties } from "react";
import { HomeAddToCart } from "@/components/home/HomeAddToCart";
import { FaqAccordion, type FaqItem } from "@/components/site/FaqAccordion";
import { Calendar, Clock, Cup, Leaf } from "@/components/site/Icons";
import { ProductAbout } from "@/components/site/ProductAbout";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { CLIENT_LOGOS, CLIENT_REVIEW, LINE_PAGES, type StepPicture } from "@/data/line-pages";
import { LINE_HERO } from "@/data/line-hero";
import { LINE_NUTRITION } from "@/data/line-nutrition";
import { getProductPackshot } from "@/data/product-packshots";
import { formatShopMoney, withVat } from "@/lib/shop-payment";
import { skuPagesForLine, type SkuPage } from "@/lib/sku-pages";
import { cx } from "../blocks";
import { StickyFlavourLink } from "../StickyFlavourLink";
import type { ProductPageProps } from "../types";
import styles from "./LinePage.module.css";

// The one page every drink line shares. What differs per line is in src/data/line-pages.ts.

const SAMPLES = "/contacts?type=samples";
const PICTURES = "/images/line-pages";
const FACT_ICONS = [Clock, Cup, Leaf, Calendar] as const;
const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

const STEP_SIZE: Record<StepPicture, readonly [number, number]> = {
  milk: [65, 133], base: [63, 110], steam: [111, 139], espresso: [104, 96], ice: [104, 106],
  water: [64, 134], sparkling: [64, 134], blend: [86, 136], stir: [70, 134],
};

const certificates = [
  { file: "haccp", alt: "HACCP registered, EIAC", width: 360, height: 208 },
  { file: "iso22000", alt: "ISO 22000 registered, EIAC", width: 360, height: 208 },
  { file: "halal", alt: "Halal UAE", width: 219, height: 219 },
  { file: "brcgs", alt: "BRCGS Food Safety", width: 346, height: 82 },
];

function lineView(line: string) {
  const data = LINE_PAGES[line];
  const pages = skuPagesForLine(line);
  const byFlavour = new Map(pages.map((page) => [page.content.flavour, page]));
  const featured = data.featured.flatMap((item) => {
    const page = byFlavour.get(item.flavour);
    return page ? [{ ...item, label: item.label ?? item.flavour, page }] : [];
  });
  const leading = new Set(featured.map((item) => item.page));
  const rest = pages.filter((page) => !leading.has(page));

  // Without groups of its own a line splits by price. A flavour added to the
  // catalogue but not to a group still gets its row.
  const grouped = new Set(data.groups?.flatMap((group) => group.flavours));
  const groups = (data.groups
    ? [
      ...data.groups.map((group) => ({ title: group.title, pages: group.flavours.flatMap((flavour) => byFlavour.get(flavour) ?? []) })),
      { title: "More", pages: rest.filter((page) => !grouped.has(page.content.flavour)) },
    ]
    : [
      { title: "Price incl. VAT", pages: rest.filter((page) => page.unitAmount !== null) },
      { title: "Price on request", pages: rest.filter((page) => page.unitAmount === null) },
    ]).filter((group) => group.pages.length);

  const cupsIn = (page: SkuPage) => (
    data.cupPrice === false || data.ownDose?.includes(page.content.flavour)
      ? null
      : Number.parseInt(page.content.numbers.cupsPerPack ?? "", 10) || null
  );
  const cupPrice = (page: SkuPage) => {
    const cups = cupsIn(page);
    return page.unitAmount === null || !cups ? null : formatShopMoney(Math.round(withVat(page.unitAmount) / cups));
  };
  const cheapest = pages.reduce<SkuPage | null>((best, page) => (
    page.sellable && page.unitAmount !== null && page.unitAmount < (best?.unitAmount ?? Infinity) ? page : best
  ), null);
  const onlineCount = pages.filter((page) => page.sellable).length;

  return { data, featured, groups, cupsIn, cupPrice, cheapest, onlineCount, allOnline: onlineCount === pages.length };
}

function lineQuestions(line: string): FaqItem[] {
  const { lab, serving, questions } = LINE_PAGES[line];
  const nutrition = LINE_NUTRITION[line]?.[0];
  const labText = lab && [`Ingredients: ${lab.ingredients}.`, `Contains: ${lab.contains}.`, lab.traces && `May contain traces of: ${lab.traces}.`].filter(Boolean).join(" ");
  return [
    { q: "How fast is delivery?", a: SITE_FACTS.delivery.uae },
    ...(labText ? [{ q: "Ingredients and allergens", a: labText }] : []),
    { q: "Can I taste it first?", a: `Yes. Samples are free. Or come to our showroom in ${SITE_FACTS.showroom.area}, ${SITE_FACTS.showroom.city}: ${SITE_FACTS.showroom.hours}.` },
    ...questions,
    ...(nutrition && serving ? [{ q: "What is in one serving?", a: `${nutrition.rows.map((row) => `${row.label}: ${row.value}`).join(", ")}. ${serving}.` }] : []),
    { q: "How do I store it?", a: "In a cool, dry place below 25 °C, away from direct sunlight. Shelf life is 18 months." },
    { q: "Where can I buy it in my country?", a: `Through our distributors in ${SITE_FACTS.distributorCountries} countries. Find yours on the Distributors page.` },
  ];
}

export function LinePage({ product }: ProductPageProps) {
  const line = product.slug;
  const { data, featured, groups, cupsIn, cupPrice, cheapest, onlineCount, allOnline } = lineView(line);
  const shortName = (flavour: string) => (line === "chocolate" ? flavour.replace(/^Hot Chocolate /, "") : flavour);
  const pouchCups = cheapest && cupsIn(cheapest);
  const perCup = cheapest && cupPrice(cheapest);
  const packshot = getProductPackshot(line);

  return (
    <main id="main" className={cx(styles.page, data.dark && styles.onDark)} style={{ "--deep": data.deep, "--glow": data.glow } as CSSProperties}>
      <section id="line-hero" className={styles.hero} aria-labelledby="product-title" data-product-shop-hero={line}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <SiteLink href="/">Home</SiteLink><span aria-hidden="true">›</span>
          <SiteLink href="/shop">Products</SiteLink><span aria-hidden="true">›</span>
          <SiteLink href={product.route} aria-current="page">{product.name}</SiteLink>
        </nav>
        <div className={styles.scene}>
          <span className={styles.markThe} aria-hidden="true" />
          <span className={styles.markWord} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout with its own shadow */}
          <img src={`${PICTURES}/${line}/hero-1280.webp`} srcSet={`${PICTURES}/${line}/hero-720.webp 720w, ${PICTURES}/${line}/hero-1280.webp 1280w`}
            sizes="(max-width: 767px) 100vw, 53vw" width={1280} height={1384} fetchPriority="high" decoding="async"
            alt={data.heroAlt} />
        </div>
        <div className={styles.intro}>
          <p className={styles.name}>{product.name}</p>
          <h1 className={styles.keyword} id="product-title">{LINE_HERO[line].h1}</h1>
          <p className={styles.lead}>{data.lead}</p>
          {cheapest?.unitAmount && (
            <div className={styles.price}>
              <p className={styles.priceNote}>Price from, incl. VAT</p>
              <dl className={styles.plaque}>
                <div><dt>{pouchCups ? `Pouch, ${pouchCups} cups` : "500 g pouch"}</dt><dd>{formatShopMoney(withVat(cheapest.unitAmount))}</dd></div>
                {perCup && <div><dt>One cup</dt><dd>{perCup}</dd></div>}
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
          {data.facts.map(([title, text], i) => {
            const Icon = FACT_ICONS[i];
            return <li key={title}><span className={styles.icon}><Icon size={30} /></span><h2>{title}</h2><p>{text}</p></li>;
          })}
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
        <p className={styles.sub}>{allOnline ? "Every flavour comes in a 500 g pouch." : `${NUMBERS[onlineCount] ?? onlineCount} flavours are ready to order. For the rest, open the flavour and ask us for a price.`}</p>
        <div className={styles.flavours}>
          {featured.map(({ page, label, note, flavour }) => {
            const front = page.gallery[0].src;
            const small = front?.replace(/01\.webp$/, "01-400.webp");
            const cup = cupPrice(page);
            return (
              <article key={flavour} className={styles.card}>
                <SiteLink href={page.path} className={styles.cardMain}>
                  {/* eslint-disable @next/next/no-img-element -- the flavour's own pack front, or the line's while it has none */}
{front
                    ? <img src={front} srcSet={`${small} 400w, ${front} 1200w`} sizes="(max-width: 767px) 130px, 360px" width={1200} height={1200} alt={`${label}, 500 g pouch`} loading="lazy" decoding="async" />
                    : packshot && <img className={styles.plain} src={packshot.src} srcSet={packshot.srcSet} sizes="(max-width: 767px) 112px, 240px" width={640} height={1048} alt={`${label}, 500 g pouch`} loading="lazy" decoding="async" />}
                  {/* eslint-enable @next/next/no-img-element */}
                  <h3>{label}</h3>
                  <p>{note}</p>
                  <strong>{page.unitAmount === null ? "Price on request" : formatShopMoney(withVat(page.unitAmount))}</strong>
                  {cup && <small>{cup} per cup, incl. VAT</small>}
                </SiteLink>
                {page.sellable
                  ? <HomeAddToCart line={line} flavour={flavour} name={page.content.name} source="line_flavours" className={cx(styles.act, styles.dark)} label="Add to cart" />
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
                      <SiteLink href={page.path}><span>{shortName(page.content.flavour)}</span><span>{page.unitAmount === null ? "Get price" : formatShopMoney(withVat(page.unitAmount))}</span></SiteLink>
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
        <ol className={styles.steps} data-steps={data.steps.length}>
          {data.steps.map((step) => (
            <li key={step.picture}>
              <span aria-hidden="true" className={styles.picture} style={{ "--picture": `url("${PICTURES}/shared/prep-${step.picture}.svg")`, aspectRatio: STEP_SIZE[step.picture].join(" / ") } as CSSProperties} />
              <div><h3>{step.value}</h3><p>{step.text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      {data.recipes.length > 0 && (
        <section className={styles.section} aria-labelledby="recipes-title">
          <h2 id="recipes-title" className={styles.title}>{NUMBERS[data.recipes.length]} drinks from one {data.onePouch ? "pouch" : "line"}</h2>
          <p className={styles.sub}>{data.onePouch ? `You stock one base and sell ${NUMBERS[data.recipes.length].toLowerCase()} drinks.` : "Doses for one cup. Any barista can repeat them."}</p>
          <div className={styles.recipes}>
            {data.recipes.map((recipe) => (
              <article key={recipe.name} className={styles.recipe}>
                <h3>{recipe.name}</h3>
                <p>{recipe.serve}</p>
                <dl>{recipe.rows.map(([item, dose]) => <div key={item}><dt>{item}</dt><dd>{dose}</dd></div>)}</dl>
                <p>{recipe.method}</p>
              </article>
            ))}
          </div>
        </section>
      )}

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
              <img src={`${PICTURES}/${line}/pouch-blank.webp`} alt="" width={524} height={857} loading="lazy" decoding="async" />
              <span>Your flavour</span>
            </div>
          </div>
        </div>
      </section>

      <FaqAccordion
        id="product-faq" title="Before you order" className={styles.questions} items={lineQuestions(line)}
        intro="Made in our own factory in the UAE. Certified to HACCP, ISO 22000, Halal and BRCGS."
        link={(
          <>
            <span className={styles.certs}>
              {certificates.map((item) => (
                // eslint-disable-next-line @next/next/no-img-element -- certificate marks ship pre-sized
                <span key={item.file}><img src={`${PICTURES}/shared/cert-${item.file}.webp`} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" /></span>
              ))}
            </span>
            <a href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I have a question about ${product.name}.\nhttps://thebasebev.com/ae${product.route}?utm_source=whatsapp&utm_medium=line_questions`)}`}
              className={cx(styles.act, styles.dark)} target="_blank" rel="noopener noreferrer" data-location="line_questions">Ask on WhatsApp</a>
          </>
        )}
      />
      <div className={styles.about}><ProductAbout line={line} /></div>
      <StickyFlavourLink route={product.route} after="line-hero" flavours="flavours" />
    </main>
  );
}
