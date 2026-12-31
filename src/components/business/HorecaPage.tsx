import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { SPEC_COUNT } from "@/lib/spec-sheets";
import styles from "./Business.module.css";

// One door for every kind of HoReCa buyer. Each card leads to the page written for that buyer.
const WHO = [
  { title: "Coffee shops", text: "Matcha, chocolate, frappe, karak and iced tea from one base and one dose. Free samples and recipes for your bar.", href: "/for-coffee-shops", label: "For coffee shops" },
  { title: "Bubble tea shops", text: "Fruit purées, cheese foam and milk tea bases from one factory in the UAE.", href: "/for-bubble-tea-shops", label: "For bubble tea shops" },
  { title: "Restaurants", text: "Lemonades, mocktails, iced tea and hot drinks without a bartender on shift.", href: "/for-restaurants", label: "For restaurants" },
  { title: "Hotels", text: "One supplier for the breakfast machine, the lobby café, the pool bar and the room tray.", href: "/for-hotels", label: "For hotels" },
  { title: "Chains", text: "A signature drink that tastes the same in every branch, at a cost agreed before the launch.", href: "/for-chains", label: "For chains" },
] as const;

const SAME = [
  { title: "One factory", text: `${SITE_FACTS.factory}. ${SITE_FACTS.flavoursLabel} in ${SITE_FACTS.productLinesLabel}.` },
  { title: "One dose", text: "Flavour and sweetness are already in the base. The team weighs one dose and adds milk or water." },
  { title: "From one pack", text: `${SITE_FACTS.minimumOrder}. ${SITE_FACTS.stockDelivery}.` },
  { title: "Documents ready", text: `${SITE_FACTS.certificates.join(", ")}. ${SPEC_COUNT} specifications with ingredients and allergens online.` },
] as const;

export function HorecaPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page} ${styles.downloads}`}>
      <section className={styles.top} aria-labelledby="hr-title">
        <h1 id="hr-title">HoReCa supplier in the UAE</h1>
        <p>Drink ingredients: bases, syrups, sauces, purées and cold foam for cafés, restaurants and hotels, made in our own factory in the UAE. Choose your kind of business.</p>
      </section>

      <section className={`${shared.section} ${styles.main}`} aria-label="Who we supply">
        <div className={`${base.cards} ${styles.files} ${styles.four}`}>
          {WHO.map((item) => (
            <article key={item.href}><h2>{item.title}</h2><p>{item.text}</p><SiteLink href={item.href} className={`${base.act} ${base.light}`}>{item.label}</SiteLink></article>
          ))}
        </div>
      </section>

      <section className={shared.section} aria-labelledby="hr-range">
        <div className={shared.head}><h2 id="hr-range">Twelve of our {SITE_FACTS.productLines} product lines</h2><p>These twelve come in the same 500 g pouch, so the shelf behind the bar stays in order.</p></div>
        <div className={styles.life}>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized picture */}
            <img src="/images/story/range-1-1312.webp" srcSet="/images/story/range-1-750.webp 750w, /images/story/range-1-1312.webp 1312w" sizes="(max-width: 899px) 100vw, 46vw" width={1312} height={984} alt="The Base pouches: Milkshake, Sugar Syrup, Chocolate, Cordial, Matcha and Raf" loading="lazy" decoding="async" />
            <figcaption>Milkshake, Sugar Syrup, Chocolate, Cordial, Matcha and Raf</figcaption>
          </figure>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized picture */}
            <img src="/images/story/range-2-1312.webp" srcSet="/images/story/range-2-750.webp 750w, /images/story/range-2-1312.webp 1312w" sizes="(max-width: 899px) 100vw, 46vw" width={1312} height={984} alt="The Base pouches: Chai Latte, Iced Tea, Frappe, Cream Latte, Jam and Vending" loading="lazy" decoding="async" />
            <figcaption>Chai Latte, Iced Tea, Frappe, Cream Latte, Jam and Vending</figcaption>
          </figure>
        </div>
        <SiteLink href="/shop" className={base.more}>See all {SITE_FACTS.productLines} product lines</SiteLink>
      </section>

      <section className={shared.section} aria-labelledby="hr-same">
        <div className={shared.head}><h2 id="hr-same">What every kitchen and bar gets</h2></div>
        <div className={`${base.cards} ${styles.files} ${styles.four}`}>
          {SAME.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
        </div>
      </section>

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="hr-next">
        <div className={shared.proof}>
          <h2 id="hr-next">Taste before you order</h2>
          <p>Samples are free. Or make the drinks yourself at our showroom bar in Dubai, {SITE_FACTS.showroom.hoursSentence}.</p>
          <SiteLink href="/request-samples" className={`${base.act} ${base.dark}`}>Get free samples</SiteLink>
          <SiteLink href="/showroom" className={base.more}>Book a tasting in the showroom</SiteLink>
          <SiteLink href="/prices" className={base.more}>See the price list</SiteLink>
          <SiteLink href="/distributors" className={base.more}>You sell to HoReCa yourself? Terms for distributors</SiteLink>
        </div>
      </section>
    </main>
  );
}
