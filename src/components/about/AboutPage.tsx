import { AboutFaq } from "@/components/about/AboutFaq";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { CUP_EXAMPLE } from "@/lib/cup-example";
import { formatShopMoney } from "@/lib/shop-payment";
import styles from "./AboutPage.module.css";

const SAMPLES = "/contacts?type=samples";

// The order a recipe really moves in. The ids keep the links from the site map working.
const PATH = [
  { title: "Brief", text: "You tell us the drink, the equipment you have and the price per cup you need." },
  { id: "laboratory", title: "Lab", text: "Technologists with 20 years in drinks write the recipe and test its taste, texture and shelf life." },
  { title: "Bar", text: "We make the drink on a working bar in our Dubai showroom. You taste it and ask for changes." },
  { id: "manufacturing", title: "Factory", text: "The approved recipe goes to our own factory in the UAE. Every batch is matched to the sample you tasted." },
  { title: "Your bar", text: "Your team gets the pouch, the dose and the recipe. Catalogue products reach you the next day in the UAE." },
];

const MADE = [
  { title: "Drink bases", text: "Matcha, chocolate, chai, frappe, milkshake, iced tea and more. Add milk or water.", href: "/shop", link: "See all drinks", packs: ["/images/pack-matcha.webp", "/images/pack-chocolate.webp", "/images/pack-chai-latte.webp"] },
  { title: "Purées and sauces", text: "Fruit purées, chocolate and caramel sauces for drinks and desserts.", href: "/puree", link: "See our purées", packs: ["/images/products/purees-strawberry-950ml/01-400.webp", "/images/products/purees-passion-fruit-950ml/01-400.webp", "/images/products/sauces-caramel-1-89l/01-400.webp"] },
  { title: "Your own product", text: `We develop a recipe for you and pack it under your brand. ${SITE_FACTS.newProductMinimum}.`, href: "/private-labeling", link: "How private label works", packs: ["/images/line-pages/chocolate/pouch-blank.webp"] },
];

const CHECKS = ["Raw materials, before they enter the factory", "The process, on the production line", "The finished product, against the approved sample", "The box, before it ships"];

// The size of each logo file, so the row keeps its place while the logos load.
export const CERTS = [
  { file: "haccp", alt: "HACCP certified", width: 360, height: 208 },
  { file: "iso22000", alt: "ISO 22000 certified", width: 360, height: 208 },
  { file: "halal", alt: "Halal certified", width: 219, height: 219 },
  { file: "brcgs", alt: "BRCGS Food Safety certified", width: 346, height: 82 },
];

/** market: a country with its own distributor, where the UAE price list is not the price. */
export function AboutPage({ market = null }: { market?: string | null } = {}) {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.intro}>
          <h1 id="about-title">About The Base</h1>
          <p className={styles.lead}>We make drink ingredients for cafés, restaurants and hotels, so a drink tastes the same at 8 am and 8 pm, whoever is behind the bar.</p>
          <div className={styles.acts}>
            <SiteLink href="/showroom" className={`${styles.act} ${styles.dark}`} data-location="about_hero">Book a tasting</SiteLink>
            <SiteLink href={SAMPLES} className={`${styles.act} ${styles.light}`} data-location="about_hero">Get a free sample</SiteLink>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/showroom-1312.webp" srcSet="/images/about/showroom-750.webp 750w, /images/about/showroom-1312.webp 1312w, /images/about/showroom-1920.webp 1920w"
          sizes="(max-width: 899px) 100vw, 56vw" width={1312} height={984} alt="The Base showroom in Dubai with a working bar" fetchPriority="high" decoding="async" />
      </section>

      <section className={styles.story} aria-labelledby="about-founder">
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/founder-team-1424.webp" srcSet="/images/about/founder-team-800.webp 800w, /images/about/founder-team-1424.webp 1424w" sizes="(max-width: 899px) 100vw, 54vw"
          width={1424} height={977} alt="Azamat Zhumagul, founder of The Base, with the team in the Dubai showroom" loading="lazy" decoding="async" />
        <div>
          <h2 id="about-founder">Our founder started as a barista</h2>
          <p>I know the bar from the inside. At a busy hour the same drink, made by three people, can come out three different ways.</p>
          <p>So we moved the recipe from the barista&apos;s memory into the pouch. Matcha is 20 g of base, 200 ml of milk and 30 seconds.</p>
          <p>Today The Base is in {SITE_FACTS.countries} countries and {SITE_FACTS.pointsOfSale}+ points of sale.</p>
          <p className={styles.signed}><strong>Azamat Zhumagul</strong><span>Founder, The Base Beverage</span></p>
        </div>
      </section>

      <section className={styles.band} data-wave aria-labelledby="about-path">
        <h2 id="about-path">From your idea to your bar</h2>
        <ol className={styles.path}>
          {PATH.map((step) => <li key={step.title} id={step.id}><h3>{step.title}</h3><p>{step.text}</p></li>)}
        </ol>
      </section>

      <section className={styles.chains} aria-labelledby="about-chains">
        <div>
          <h2 id="about-chains">12+ large chains in the Middle East built their menu with us</h2>
          <p>We work on two things at once: what the guest orders and what each cup costs the chain. The recipe, the dose and the price per cup are agreed before the first delivery.</p>
          <p>Running one café? Order from one pouch. The recipe and the dose are the same.</p>
          <SiteLink href="/for-chains" className={styles.more}>How we work with chains</SiteLink>
        </div>
        <div className={styles.sum}>
          <h3>Example: {CUP_EXAMPLE.cupsADay} matcha lattes a day</h3>
          <dl>
            <div><dt>Matcha Classic pouches</dt><dd>{CUP_EXAMPLE.pouches}</dd></div>
            {!market && ([["Base for one cup", CUP_EXAMPLE.sums.perCup], ["Base for the day", CUP_EXAMPLE.sums.perDay]] as const).map(([label, sum]) => (
              <div key={label}><dt>{label}</dt><dd>{formatShopMoney(sum.exVat)} ex VAT<small>{formatShopMoney(sum.inclVat)} incl. VAT</small></dd></div>
            ))}
          </dl>
          <p>{market ? "Our distributor in your country names the price of a pouch." : "From the shop price list, before milk."}</p>
        </div>
      </section>

      <section id="quality-control" className={styles.quality} aria-labelledby="about-quality">
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/warehouse-1400.webp" srcSet="/images/about/warehouse-960.webp 960w, /images/about/warehouse-1400.webp 1400w" sizes="(max-width: 899px) 100vw, 50vw"
          width={1400} height={1050} alt="The Base cartons in our UAE warehouse" loading="lazy" decoding="async" />
        <div>
          <h2 id="about-quality">Every batch is checked four times</h2>
          <ol>{CHECKS.map((check) => <li key={check}>{check}</li>)}</ol>
          <p className={styles.certs}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized marks */}
            {CERTS.map((cert) => <img key={cert.file} src={`/images/line-pages/shared/cert-${cert.file}.webp`} alt={cert.alt} width={cert.width} height={cert.height} loading="lazy" decoding="async" />)}
          </p>
          <SiteLink href="/factory" className={styles.more}>See how the factory works</SiteLink>
        </div>
      </section>

      <section className={styles.made} aria-labelledby="about-made">
        <h2 id="about-made">What we make</h2>
        <p className={styles.sub}>{SITE_FACTS.flavoursLabel} in {SITE_FACTS.productLinesLabel}. One pouch of Matcha Classic makes {CUP_EXAMPLE.cups} cups.</p>
        <div className={styles.cards}>
          {MADE.map((item) => (
            <article key={item.title}>
              <div className={styles.packs}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized packs */}
                {item.packs.map((src) => <img key={src} src={src} alt="" loading="lazy" decoding="async" />)}
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <SiteLink href={item.href} className={styles.more}>{item.link}</SiteLink>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.visit} aria-labelledby="about-visit">
        <div>
          <h2 id="about-visit">Come and make one yourself</h2>
          <p>Our showroom is in {SITE_FACTS.showroom.area}, {SITE_FACTS.showroom.city}. {SITE_FACTS.showroom.hours}.</p>
        </div>
        <SiteLink href="/showroom" className={`${styles.act} ${styles.light}`} data-location="about_visit">Book a tasting</SiteLink>
      </section>

      <AboutFaq />
    </main>
  );
}
