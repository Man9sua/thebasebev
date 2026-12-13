import { HomeAddToCart } from "@/components/home/HomeAddToCart";
import { HomeHero, type HeroSlide } from "@/components/home/HomeHero";
import { RecipeCard } from "@/components/recipes/RecipeCard";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { BESTSELLER_SLUGS } from "@/data/products";
import { getShopProduct } from "@/data/shop";
import { getLegacyStructuredData } from "@/lib/legacy-structured-data";
import { recipeCards } from "@/lib/recipes";
import { formatShopMoney, SHOP_PAYMENT_PRICING, UAE_DELIVERY_TIMING } from "@/lib/shop-payment";
import { SKU_PAGES, type SkuPage } from "@/lib/sku-pages";
import styles from "./HomeRelaunch.module.css";

const glass = (line: string, alt: string, width: number, height: number) => ({ src: `/images/glass-${line}.webp`, alt, width, height });

// Drink photos only (no packs) until the new hero shots arrive.
const SLIDES: readonly HeroSlide[] = [
  {
    key: "hot",
    eyebrow: "Hot drinks",
    heading: "Beverage Ingredients Manufacturer in the UAE",
    text: "Chocolate, matcha and chai bases for cafés, chains and hotels.",
    shopHref: "/shop",
    background: "#5A3A30",
    glasses: [glass("matcha", "Matcha latte", 655, 1069), glass("chocolate", "Hot chocolate with marshmallows", 658, 1074), glass("chai-latte", "Chai latte", 578, 944)],
  },
  {
    key: "cold",
    eyebrow: "Cold drinks",
    heading: "Frappe, iced tea and milkshakes",
    text: "Blended and iced drinks from powder bases. Add milk or water and ice.",
    shopHref: "/shop",
    background: "#2F5277",
    glasses: [glass("iced-tea", "Iced tea with lemon", 642, 1048), glass("frappe", "Caramel frappe", 609, 994), glass("milkshake", "Strawberry milkshake", 602, 983)],
  },
  {
    key: "syrups",
    eyebrow: "Syrups, sauces & toppings",
    heading: "Syrups, sauces and toppings",
    text: "Powder syrups, foam toppings and fruit jams for drinks and desserts.",
    shopHref: "/shop",
    background: "#6E5C9E",
    glasses: [glass("jam", "Fruit jam drink", 639, 1043), glass("topping", "Drink with foam topping", 622, 1015), glass("sugar-syrup", "Drink sweetened with powder syrup", 658, 1074)],
  },
  {
    key: "own",
    eyebrow: "Your own drink",
    heading: "Your own drink, R&D and private label",
    text: "Our lab develops a signature drink for your menu or your brand, then our factory makes it.",
    shopHref: "/rnd",
    background: "#B5652F",
    glasses: [glass("cordial", "Fruit cordial lemonade", 638, 1041), glass("cream-latte", "Cream latte", 772, 1179), glass("raf-coffee", "Raf coffee", 628, 960)],
  },
];

const TRUST = [...SITE_FACTS.certificates.slice().sort((a, b) => (a === "Halal" ? -1 : b === "Halal" ? 1 : 0)), SITE_FACTS.pointsOfSaleLabel, SITE_FACTS.countriesLabel];

const DRINKS = [
  { line: "matcha", name: "Matcha", bg: "#4E9A5F", w: 655, h: 1069 },
  { line: "chocolate", name: "Chocolate", bg: "#5A3A30", w: 658, h: 1074 },
  { line: "chai-latte", name: "Chai Latte", bg: "#B5652F", w: 578, h: 944 },
  { line: "raf-coffee", name: "Raf Coffee", bg: "#8A5A3C", w: 628, h: 960 },
  { line: "frappe", name: "Frappe", bg: "#2F5277", w: 609, h: 994 },
  { line: "milkshake", name: "Milkshake", bg: "#D9668A", w: 602, h: 983 },
  { line: "iced-tea", name: "Iced Tea", bg: "#E8A928", w: 642, h: 1048 },
  { line: "cordial", name: "Cordial", bg: "#D9472F", w: 638, h: 1041 },
] as const;

const WHY = [
  { title: "Own factory", text: `${SITE_FACTS.factory}. Every base is made and packed by us, not resold.` },
  { title: "Our own lab", text: "Beverage technologists build and test every recipe on a working bar before it goes to production." },
  { title: "From 15 days", text: "Production lead time starts from 15 days, including private label runs." },
  { title: "No minimum order", text: "Order one pack or a full pallet. The price list is the same for everyone." },
] as const;

const BUSINESS = [
  { title: "Coffee shops", text: "Menu development, free samples and recipes for your bar.", href: "/contacts?type=samples", cta: "Get samples" },
  { title: "Chains", text: "Signature drinks that taste the same in every branch.", href: "/rnd", cta: "Talk to R&D" },
  { title: "Hotels", text: "One supplier for hot and cold drinks, syrups and toppings.", href: "/contacts?type=order", cta: "Request a quote" },
  { title: "Distributors", text: `Supply in ${SITE_FACTS.countriesLabel}, ${SITE_FACTS.distributorCountriesLabel}.`, href: "/distributors", cta: "Become a distributor" },
] as const;

const STEPS = [
  { title: "Brief", text: "Tell us the drink, the market and the target cost per cup." },
  { title: "Samples", text: "The lab sends samples to taste on your bar." },
  { title: "Pilot batch", text: "A small run to test with your team and guests." },
  { title: "Production", text: "Full production in our factory in the UAE, from 15 days." },
] as const;

const delivery = SHOP_PAYMENT_PRICING.uaeDelivery!;
const FAQ = [
  { q: "Is there a minimum order?", a: `No. ${SITE_FACTS.minimumOrder}, and production lead time starts from 15 days.` },
  { q: "Are your products certified?", a: `Everything is made in our own factory in the UAE under ${SITE_FACTS.certificates.join(", ")} certification.` },
  { q: "Can I try the products before ordering?", a: "Yes. Request free samples through the contact form, or book a tasting at our showroom in Al Quoz, Monday to Saturday, 9:00 to 18:00." },
  { q: "Do you make private label and custom drinks?", a: "Yes. Our R&D lab develops signature drinks for chains and private label products for brands, and our factory produces them." },
  { q: "How much is delivery in the UAE?", a: `Delivery in the UAE costs ${formatShopMoney(delivery.amount)} and is free from a ${formatShopMoney(delivery.freeFromSubtotal)} subtotal. ${UAE_DELIVERY_TIMING}` },
  { q: "Where do you supply?", a: `The Base supplies cafés, chains, hotels, retail and distributors in ${SITE_FACTS.countriesLabel} through ${SITE_FACTS.pointsOfSaleLabel}.` },
] as const;

const REQUEST_TYPES = ["Order", "Samples", "R&D", "Private label", "Distribution", "Showroom"] as const;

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
    const page = priced.find((item) => item.content.line === line);
    if (page) picked.push(page);
  }
  return picked;
}

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
};

export function HomePage() {
  const structuredData = getLegacyStructuredData("page62361237.html");
  const products = bestsellers();
  const recipes = recipeCards().slice(0, 6);

  return (
    <div className="tbb">
      {structuredData.map((block, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: block }} />
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />

      <SiteHeader />
      <main className={styles.home}>
        <HomeHero slides={SLIDES} />

        <section className={styles.trust} aria-label="Certificates and reach">
          <ul className={styles.trustList}>
            {TRUST.map((item) => <li key={item}>{item}</li>)}
          </ul>
          {/* Client logos go here once approved logos are supplied. */}
        </section>

        <section className={styles.section} aria-labelledby="drinks-title">
          <div className={styles.head}>
            <h2 id="drinks-title" className={styles.title}>Shop by drink</h2>
            <SiteLink href="/shop" className={styles.more}>All {SITE_FACTS.productLines} lines</SiteLink>
          </div>
          <ul className={styles.drinkGrid}>
            {DRINKS.map((drink) => (
              <li key={drink.line}>
                <SiteLink href={`/${drink.line}`} className={styles.drinkTile} style={{ background: drink.bg }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- images ship pre-sized (unoptimized export) */}
                  <img src={`/images/glass-${drink.line}.webp`} alt="" width={drink.w} height={drink.h} loading="lazy" decoding="async" />
                  <span>{drink.name}</span>
                </SiteLink>
              </li>
            ))}
          </ul>
        </section>

        <section id="bestsellers" className={styles.section} aria-labelledby="bestsellers-title">
          <div className={styles.head}>
            <h2 id="bestsellers-title" className={styles.title}>Bestsellers</h2>
            <SiteLink href="/shop" className={styles.more}>Shop all</SiteLink>
          </div>
          <ul className={styles.productGrid}>
            {products.map((page) => {
              const shop = getShopProduct(page.content.line);
              const amount = page.unitAmount as number;
              return (
                <li key={page.content.id} className={styles.product}>
                  <SiteLink href={page.path} className={styles.productImage} style={{ background: shop?.backgroundColor }} tabIndex={-1} aria-hidden="true">
                    {shop && <ShopPackImage product={shop} sizes="(max-width: 719px) 46vw, 280px" />}
                  </SiteLink>
                  <SiteLink href={page.path} className={styles.productName}>{page.content.name}</SiteLink>
                  <span className={styles.productPrice}>{formatShopMoney(inclVat(amount))} incl. VAT</span>
                  <span className={styles.productExcl}>{formatShopMoney(amount)} excl. VAT</span>
                  <HomeAddToCart line={page.content.line} flavour={page.content.flavour} name={page.content.name} sku={page.content.sku ?? page.content.id} />
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.paper}`} aria-labelledby="why-title">
          <h2 id="why-title" className={styles.title}>Why a manufacturer</h2>
          <ul className={styles.cards4}>
            {WHY.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="business-title">
          <h2 id="business-title" className={styles.title}>For your business</h2>
          <ul className={styles.cards4}>
            {BUSINESS.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <SiteLink href={item.href} className={styles.cardLink}>{item.cta} →</SiteLink>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.dark}`} aria-labelledby="rnd-title">
          <div className={styles.head}>
            <h2 id="rnd-title" className={styles.title}>R&amp;D and private label</h2>
            <SiteLink href="/rnd#rnd-form" className={styles.btnPrimaryLight}>Brief our lab</SiteLink>
          </div>
          <ol className={styles.steps}>
            {STEPS.map((step, stepIndex) => (
              <li key={step.title}><span className={styles.stepNo}>{stepIndex + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>
            ))}
          </ol>
        </section>

        {recipes.length > 0 && (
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

        <section className={`${styles.section} ${styles.paper}`} aria-labelledby="showroom-title">
          <div className={styles.showroom}>
            <div>
              <h2 id="showroom-title" className={styles.title}>Book a tasting in Al Quoz</h2>
              <p>Taste the bases on a working bar and leave with recipes for your menu. {SITE_FACTS.showroom.address}. Monday to Saturday, 9:00 to 18:00.</p>
            </div>
            <SiteLink href="/showroom" className={styles.btnPrimary}>Book a tasting</SiteLink>
          </div>
        </section>

        {/* Customer reviews go here once real reviews are approved. */}

        <section className={styles.section} aria-labelledby="faq-title">
          <h2 id="faq-title" className={styles.title}>FAQ</h2>
          <div className={styles.faq}>
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.dark}`} aria-labelledby="lead-title">
          <div className={styles.lead}>
            <div>
              <h2 id="lead-title" className={styles.title}>Tell us what you need</h2>
              <p>Products, market and volume. A commercial or production specialist answers, not an autoresponder.</p>
            </div>
            <form id="form-home-lead" className={`t-form js-form-proccess ${styles.leadForm}`} data-success-url="/thank-you-form">
              <input type="hidden" name="tildaspec-formname" value="Contact Us" />
              <div className="t-form__inputsbox">
                <label><span>Request type</span>
                  <select name="product" defaultValue="Order">
                    {REQUEST_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </label>
                <label><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
                <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
                <label><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required /></label>
                <label><span>Country</span><input name="country" type="text" autoComplete="country-name" required /></label>
                <label className={styles.full}><span>Your request</span><textarea name="text" rows={3} required placeholder="Product, monthly volume, market and timing." /></label>
                <label className={styles.consent}><input name="privacy-consent" type="checkbox" required /><span>I agree to the <SiteLink href="/privacy">Privacy Policy</SiteLink>.</span></label>
                <div className="js-errorbox-all t-form__errorbox-wrapper" style={{ display: "none" }}><span className="js-rule-error js-rule-error-all" /></div>
                <button type="submit" className={styles.btnPrimaryLight}>Send enquiry</button>
              </div>
              <div className="js-successbox t-form__successbox" style={{ display: "none" }}>Thank you. Your enquiry has been sent to The Base team.</div>
            </form>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
