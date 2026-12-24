import { FaqAccordion } from "@/components/site/FaqAccordion";
import { HomeAddToCart } from "@/components/home/HomeAddToCart";
import { LeadForm } from "@/components/forms/LeadForm";
import { HomeHero, type HeroSlide } from "@/components/home/HomeHero";
import { HomeDrinkRow } from "./HomeDrinkRow";
import { PRODUCTS } from "@/data/products";
import { LINE_ORDER, NO_PHOTO_LINES, SHORT_LINE_NAMES } from "@/lib/line-order";
import { RecipeCard } from "@/components/recipes/RecipeCard";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteLink } from "@/components/site/SiteLink";
import { UaePrice } from "@/components/site/UaePrice";
import { OBJECTIONS } from "@/content/objections";
import { SITE_FACTS } from "@/content/site-facts";
import { BESTSELLER_SLUGS } from "@/data/products";
import skuFronts from "@/data/sku-fronts.json";
import { getShopProduct } from "@/data/shop";
import { getLegacyStructuredData } from "@/lib/legacy-structured-data";
import { marketContacts } from "@/lib/market-contacts";
import { recipeCards } from "@/lib/recipes";
import { formatShopMoney, SHOP_PAYMENT_PRICING, UAE_DELIVERY_TIMING } from "@/lib/shop-payment";
import { Money } from "@/components/shop/Money";
import { SKU_PAGES, type SkuPage } from "@/lib/sku-pages";
import { Timeline } from "@/components/site/Timeline";
import styles from "./HomeRelaunch.module.css";
import { ArrowRight, Store, Globe } from "@/components/site/Icons";
import type { CSSProperties } from "react";

const tint = (line: string) => ({ "--tint": `var(--line-${line}-tint, var(--ds-cream))` }) as CSSProperties;

// Drink photos only (no packs) until the new hero shots arrive.
const SLIDES: readonly HeroSlide[] = [
  {
    key: "hot",
    eyebrow: "Hot drinks",
    heading: "Beverage Ingredients Manufacturer in the UAE",
    text: "Drink bases, purées, sauces and Cold Foam for cafés, chains and hotels. Free samples and help with your menu.",
    link: { label: "Shop all products", href: "/shop" },
    background: "linear-gradient(#6d8995, #b3c1ca 50%, #e9edf0)",
    ink: "var(--ds-ink)",
    photo: { src: "/images/hero/hot.webp", phone: "/images/hero/hot-phone.webp", floor: "#e8ecef", alt: "The Base chocolate, matcha and chai latte pouches" },
    glasses: [],
  },
  {
    key: "cold",
    eyebrow: "Cold drinks",
    heading: "Frappe, iced tea and milkshakes",
    text: "Blended and iced drinks from one base. Add milk or water and ice.",
    link: { label: "See frappe", href: "/frappe" },
    background: "linear-gradient(#77897b, #afbbb1 50%, #d8dfd7)",
    ink: "var(--ds-ink)",
    photo: { src: "/images/hero/cold.webp", phone: "/images/hero/cold-phone.webp", floor: "#d8dfd8", alt: "The Base iced tea, frappe and milkshake pouches" },
    glasses: [],
  },
  {
    key: "syrups",
    eyebrow: "Syrups, sauces & Cold Foam",
    heading: "Syrups, sauces and Cold Foam",
    text: "Powder syrups, Cold Foam and fruit purees for drinks and desserts.",
    link: { label: "See Cold Foam", href: "/cold-foam" },
    background: "linear-gradient(#ae9a99, #b09b98 40%, #e7dddb)",
    ink: "var(--ds-ink)",
    photo: { src: "/images/hero/syrups.webp", phone: "/images/hero/syrups-phone.webp", floor: "#eae0df", alt: "The Base passion fruit puree, Cold Foam pouch and salted caramel sauce" },
    glasses: [],
  },
  {
    key: "own",
    eyebrow: "Your own drink",
    heading: "Your own drink, R&D and private label",
    text: "Our lab develops a signature drink for your menu or your brand, then our factory makes it.",
    link: { label: "How private label works", href: "/private-labeling" },
    background: "#e9eae9",
    ink: "var(--ds-ink)",
    photo: { src: "/images/hero/own.webp", phone: "/images/hero/own-phone.webp", floor: "#e4e4e3", wash: true, alt: "The Base cordial, cream latte and raf coffee pouches in a beverage laboratory" },
    glasses: [],
  },
];

// Client logos under the banner: add only logos the company has approved.
const CLIENTS: { name: string; logo: string }[] = [];

const TRUST = [
  { label: SITE_FACTS.pointsOfSaleLabel, Icon: Store },
  { label: SITE_FACTS.countriesLabel, Icon: Globe },
];

const DRINKS = LINE_ORDER.filter((slug) => !NO_PHOTO_LINES.has(slug)).flatMap((slug) => PRODUCTS.filter((product) => product.slug === slug));

// "Why a manufacturer": four big numbers, no cards.
const NUMBERS = [
  { value: "3,000", unit: "t", caption: "Annual production in our own UAE factory" },
  { value: "15", unit: "days", caption: "From brief to production, private label included" },
  { value: String(SITE_FACTS.productLines), unit: "lines", caption: `${SITE_FACTS.flavoursLabel} made and packed by us, not resold` },
  { value: "26", unit: "countries", caption: `Supplied by us, ${SITE_FACTS.distributorCountriesLabel}` },
] as const;

const BUSINESS = [
  { title: "Coffee shops", text: "Menu development, free samples and recipes for your bar", href: "/for-coffee-shops" },
  { title: "Chains", text: "A brand barista for your chain: signature drinks that taste the same in every branch", href: "/for-chains" },
  { title: "Hotels", text: "One supplier for hot and cold drinks, syrups and Cold Foam", href: "/for-hotels" },
  { title: "Distributors", text: `Supply in ${SITE_FACTS.countriesLabel}, up to 40% margin`, href: "/distributors" },
] as const;

const STEPS = [
  { title: "Brief", body: "Tell us the drink, the market and the target cost per cup." },
  { title: "Samples", body: "The lab sends samples to taste on your bar." },
  { title: "Pilot batch", body: "A small run to test with your team and guests." },
  { title: "Production", body: "Full production in our factory in the UAE, from 15 days." },
] as const;

// The path of the main client. The other STEPS describe the lab, which a single café does not need.
const CAFE_STEPS = [
  { title: "Get free samples", body: "Choose the drinks you want to taste. We send the bases with recipe cards." },
  { title: "Try them on your bar", body: "Your milk, your cups, your team. We help with doses and with the menu." },
  { title: "Order from one pack", body: `${SITE_FACTS.stockDelivery}. No contract.` },
] as const;

const delivery = SHOP_PAYMENT_PRICING.uaeDelivery!;
const FAQ = [
  { q: "Is there a minimum order?", a: `Catalogue products ship from one pack. ${SITE_FACTS.newProductMinimum} that our lab develops for you. Production lead time starts from 15 days.` },
  { q: "Are your products certified?", a: `Everything is made in our own factory in the UAE under ${SITE_FACTS.certificates.join(", ")} certification.` },
  { q: "Can I try the products before ordering?", a: "Yes. Request free samples through the contact form, or book a tasting at our showroom in Al Quoz, Monday to Saturday, 9:00 to 18:00." },
  { q: "Do you make private label and custom drinks?", a: "Yes. Our R&D lab develops signature drinks for chains and private label products for brands, and our factory produces them." },
  { q: "How much is delivery in the UAE?", a: `Delivery in the UAE costs ${formatShopMoney(delivery.amount)} and is free from a ${formatShopMoney(delivery.freeFromSubtotal)} subtotal. ${UAE_DELIVERY_TIMING}` },
  { q: "Where do you supply?", a: `The Base supplies cafés, chains, hotels, retail and distributors in ${SITE_FACTS.countriesLabel} through ${SITE_FACTS.pointsOfSaleLabel}.` },
] as const;


const VAT_BPS = SHOP_PAYMENT_PRICING.vatRateBps ?? 0;
const inclVat = (minor: number) => minor + Math.floor((minor * VAT_BPS + 5000) / 10000);

// Eight priced SKUs: the first sellable flavour of each bestseller line, then other lines.
function bestsellers(count = 8): SkuPage[] {
  const priced = SKU_PAGES.filter((page) => page.unitAmount !== null && page.sellable);
  const lines = [...BESTSELLER_SLUGS, ...new Set(priced.map((page) => page.content.line))];
  const picked: SkuPage[] = [];
  for (const line of lines) {
    if (picked.length >= count) break;
    if (picked.some((page) => page.content.line === line)) continue;
    const ofLine = priced.filter((item) => item.content.line === line);
    // Prefer a flavour with its own pack photo: the card then shows the flavour name on the pack.
    const page = ofLine.find((item) => `${line}|${item.content.flavour}` in skuFronts) ?? ofLine[0];
    if (page) picked.push(page);
  }
  return picked;
}

export function HomePage({ market }: { market?: string | null } = {}) {
  // A country with its own distributor: they take the order, so no UAE delivery terms.
  const seller = market ? marketContacts(market) : null;
  const distributor = seller?.company ? seller : null;
  const steps = distributor
    ? [...CAFE_STEPS.slice(0, 2), { title: "Order from our distributor", body: `${distributor.company} in ${distributor.city} takes the order and delivers it in ${distributor.country}.` }]
    : CAFE_STEPS;
  const faq = distributor
    ? FAQ.map((item) => (item.q === "How much is delivery in the UAE?" ? { q: `Who delivers in ${distributor.country}?`, a: `Our distributor, ${distributor.company} in ${distributor.city}. Ask them for the price, the stock and the delivery day in your city.` } : item))
    : FAQ;
  // The first slide carries the H1. There it names the country the page is for and who sells in it.
  const slides = distributor
    ? [{ ...SLIDES[0], heading: `Drink Ingredients for Cafés in ${distributor.country}`, text: `Drink bases, purées, sauces and Cold Foam for cafés, chains and hotels. In ${distributor.country} they are sold by our distributor in ${distributor.city}.` }, ...SLIDES.slice(1)]
    : SLIDES;
  const structuredData = getLegacyStructuredData("page62361237.html");
  const products = bestsellers();
  const recipes = recipeCards().filter((card) => card.image).slice(0, 6);

  return (
    <div className="tbb">
      {structuredData.map((block, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: block }} />
      ))}

      <SiteHeader />
      <main id="main" className={`${styles.home} v2`}>
        <HomeHero slides={slides} />

        <section className={styles.trust} aria-label="Who trusts us">
          {CLIENTS.length > 0 && (
            <ul className={styles.clientList}>
              {CLIENTS.map((client) => (
                // eslint-disable-next-line @next/next/no-img-element -- logos ship pre-sized
                <li key={client.name}><img src={client.logo} alt={client.name} height={48} loading="lazy" decoding="async" /></li>
              ))}
            </ul>
          )}
          <ul className={styles.trustList}>
            {TRUST.map(({ label, Icon }) => <li key={label}><Icon size={20} />{label}</li>)}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="start-title" data-reveal>
          <div className={styles.head}>
            <h2 id="start-title" className={styles.title}>How a café starts with us</h2>
          </div>
          <Timeline items={steps} />
        </section>

        <section className={styles.section} aria-labelledby="drinks-title" data-reveal>
          <div className={styles.head}>
            <h2 id="drinks-title" className={styles.title}>Shop products</h2>
            <SiteLink href="/shop" className={styles.more}>Shop all</SiteLink>
          </div>
          <p className={styles.startLine}>Start with our <SiteLink href="/chocolate">chocolate powder</SiteLink> or <SiteLink href="/matcha">matcha powder</SiteLink>, then add flavours to the same bar.</p>
          <HomeDrinkRow>
            {DRINKS.map((drink) => (
              <li key={drink.slug}>
                <SiteLink href={drink.route} className={styles.drinkLink}>
                  <span className={`${styles.drinkThumb} v2-zoom`} aria-hidden="true">
                    {NO_PHOTO_LINES.has(drink.slug) ? (
                      drink.name.slice(0, 1)
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element -- 128 px thumbnails ship pre-sized
                      <img src={`/images/line-${drink.slug}.webp`} alt={`${drink.name} drink`} width={160} height={160} loading="lazy" decoding="async" />
                    )}
                  </span>
                  <span>{SHORT_LINE_NAMES[drink.slug] ?? drink.name}</span>
                </SiteLink>
              </li>
            ))}
          </HomeDrinkRow>
        </section>

        <section id="bestsellers" className={styles.section} aria-labelledby="bestsellers-title" data-reveal>
          <div className={styles.head}>
            <h2 id="bestsellers-title" className={styles.title}>Bestsellers</h2>
            <SiteLink href="/shop" className={styles.more}>Shop all</SiteLink>
          </div>
          <ul className={styles.productGrid}>
            {products.map((page) => {
              const shop = getShopProduct(page.content.line);
              const amount = page.unitAmount as number;
              // The flavour's own pack, so the label names it; the blank line pack is only the fallback.
              const front = (skuFronts as Record<string, string>)[`${page.content.line}|${page.content.flavour}`];
              return (
                <li key={page.content.id} className={styles.product}>
                  <SiteLink href={page.path} className={`${styles.productImage} v2-zoom`} style={tint(page.content.line)} tabIndex={-1} aria-hidden="true">
                    {front
                      // eslint-disable-next-line @next/next/no-img-element -- pack fronts ship pre-sized
                      ? <img src={front.replace("-400", "")} srcSet={`${front} 400w, ${front.replace("-400", "")} 1200w`} sizes="(max-width: 719px) 46vw, 280px" alt={`${page.content.name} by The Base`} width={1200} height={1200} loading="lazy" decoding="async" className={styles.packPhoto} />
                      : shop && <ShopPackImage product={shop} sizes="(max-width: 719px) 46vw, 280px" />}
                  </SiteLink>
                  <SiteLink href={page.path} className={styles.productName}>{page.content.name}</SiteLink>
                  <UaePrice otherwise={<span className={styles.productExcl}>Price from our distributor</span>}>
                    <span className={styles.productPrice}><Money minor={inclVat(amount)} /><span className={styles.productVat}> incl. VAT</span></span>
                    <span className={styles.productExcl}><Money minor={amount} /> excl. VAT</span>
                    <HomeAddToCart line={page.content.line} flavour={page.content.flavour} name={page.content.name} sku={page.content.sku ?? page.content.id} />
                  </UaePrice>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.paper}`} aria-labelledby="why-title" data-reveal>
          <h2 id="why-title" className={styles.title}>Why a manufacturer</h2>
          <ul className={styles.numbers}>
            {NUMBERS.map((item) => <li key={item.unit}><span className="v2-num">{item.value}<span className={styles.unit}>{item.unit}</span></span><span className="v2-cap">{item.caption}</span></li>)}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="business-title" data-reveal>
          <h2 id="business-title" className={styles.title}>For your business</h2>
          <ul className={styles.rows}>
            {BUSINESS.map((item) => (
              <li key={item.title}>
                <SiteLink href={item.href} className={styles.row}>
                  <span className={styles.rowTitle}>{item.title}</span>
                  <span className={styles.rowText}>{item.text}</span>
                  <ArrowRight className={styles.rowArrow} aria-hidden="true" />
                </SiteLink>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.dark}`} aria-labelledby="rnd-title" data-reveal data-wave>
          <div className={styles.head}>
            <h2 id="rnd-title" className={styles.title}>R&amp;D and private label</h2>
            <SiteLink href="/rnd#rnd-form" className="ds-btn-primary">Brief our lab</SiteLink>
          </div>
          <Timeline items={STEPS} tone="dark" />
        </section>

        {recipes.length >= 3 && (
          <section className={`${styles.section} ${styles.recipes}`} aria-labelledby="recipes-title">
            <div className={styles.head}>
              <h2 id="recipes-title" className={styles.title}>Recipes</h2>
              <SiteLink href="/recipes" className={styles.more}>All recipes</SiteLink>
            </div>
            <ul className={styles.recipeGrid}>
              {recipes.map((card) => <li key={card.slug}><RecipeCard card={card} /></li>)}
            </ul>
          </section>
        )}

        <section className={`${styles.section} ${styles.paper}`} aria-labelledby="showroom-title" data-reveal>
          <div className={styles.showroom}>
            <div>
              <h2 id="showroom-title" className={styles.title}>Book a tasting in Al Quoz</h2>
              <p>Taste the bases on a working bar and leave with recipes for your menu. {SITE_FACTS.showroom.address}. {SITE_FACTS.showroom.hoursSentence}.</p>
            </div>
            <SiteLink href="/showroom" className="ds-btn-primary">Book a tasting</SiteLink>
          </div>
        </section>

        {/* Customer reviews go here once real reviews are approved. */}

        <FaqAccordion id="home-doubts" items={OBJECTIONS} title="Before you put a base on the bar" schema={false} />
        <FaqAccordion id="home-faq" items={faq} title="FAQ" tone="white" />

        <section className={`${styles.section} ${styles.paper}`} aria-labelledby="lead-title">
          <div className={styles.lead}>
            <div>
              <h2 id="lead-title" className={styles.title}>Tell us what you need</h2>
              <p>Products, market and volume. A commercial or production specialist answers, not an autoresponder.</p>
            </div>
            <LeadForm id="form-home-lead" title={null} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
