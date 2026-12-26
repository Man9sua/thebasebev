import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { MENU_KITS, menuKitPrice } from "@/data/menu-kits";
import { BuyKitButton, KitDownload } from "./MenuKitsClient";
import styles from "./MenuKitsPage.module.css";

const SUMMER = MENU_KITS[0];
const WHATSAPP = "https://wa.me/971529660133";

const WHY = [
  { title: "Three cup sizes", text: "Every drink in 12, 16 and 20 oz. No maths at the bar." },
  { title: "Grams, not spoons", text: "Each dose is weighed, so the tenth cup tastes like the first." },
  { title: "Cost per cup", text: "The cost of the base in every size, at our online price." },
  { title: "Tested in our lab", text: "Made and tasted by our beverage technologists in Dubai." },
];

const PAGES = [
  { src: "/images/menu-kits/summer-2027-cover.webp", width: 720, height: 1019, alt: "Cover of the Summer Menu Kit 2027" },
  { src: "/images/menu-kits/summer-2027-iced-tea.webp", width: 720, height: 720, alt: "Iced Tea tech card with doses for 12, 16 and 20 oz" },
  { src: "/images/menu-kits/summer-2027-mojito.webp", width: 720, height: 720, alt: "Mango Passion Fruit Mojito tech card with doses and cost per cup" },
];

const FAQ = [
  { q: "How do I get the file?", a: "Right after payment you come back to this page and download the PDF. The page keeps working as your download link." },
  { q: "Do I need The Base ingredients?", a: "The doses are written for The Base bases. With other brands the drink works, but sweetness and dose will differ, so test first. Samples of our bases are free for cafés." },
  { q: "Can I use the drinks on my menu?", a: "Yes, in your own cafés and for training your team. The file itself is not for resale." },
  { q: "How do I pay?", a: "By card on a secure Stripe page, in AED. You get a receipt by email." },
  { q: "The file does not open. What do I do?", a: "Write to sales@thebasebev.com or WhatsApp +971 52 966 0133 with your receipt and we send it again." },
];

export function MenuKitsPage() {
  const price = menuKitPrice(SUMMER);
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero} aria-labelledby="kits-title">
        <div className={styles.intro}>
          <h1 id="kits-title">Drink menus <b>ready for your bar</b></h1>
          <p className={styles.lead}>Tech cards from our lab: every drink in three cup sizes, with grams, method, garnish and the cost of the base per cup. Pay once and download the PDF.</p>
          <div className={styles.acts}>
            <BuyKitButton kit={SUMMER.slug} label={`Buy Summer Kit, ${price}`} />
            <a className={`${styles.btn} ${styles.light}`} href="#inside">See inside</a>
          </div>
          <p className={styles.small}>About USD 9. Card payment by Stripe. PDF, 17 pages.</p>
        </div>
        <div className={styles.visual}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
          <img className={styles.photo} src={SUMMER.image} width={1200} height={900} alt="Iced lemonade made with The Base cordial" fetchPriority="high" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized page */}
          <img className={styles.sheet} src={PAGES[0].src} width={PAGES[0].width} height={PAGES[0].height} alt={PAGES[0].alt} decoding="async" />
        </div>
      </section>

      <KitDownload />

      <section className={styles.section} id="inside" aria-labelledby="inside-title">
        <h2 id="inside-title">Look inside the Summer Kit</h2>
        <p className={styles.sub}>One page per drink: ingredients by cup size, method, garnish and cost.</p>
        <div className={styles.pages}>
          {PAGES.map((page) => (
            // eslint-disable-next-line @next/next/no-img-element -- pre-sized page
            <img key={page.src} src={page.src} width={page.width} height={page.height} alt={page.alt} loading="lazy" decoding="async" />
          ))}
        </div>
      </section>

      <section className={styles.band} aria-labelledby="why-title">
        <h2 id="why-title">Why a tech card and not a free recipe</h2>
        <ul className={styles.why}>{WHY.map((item) => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}</ul>
      </section>

      <section className={styles.section} aria-labelledby="drinks-title">
        <h2 id="drinks-title">14 drinks in the Summer Kit</h2>
        <ol className={styles.drinks}>{SUMMER.drinks?.map((drink) => <li key={drink}>{drink}</li>)}</ol>
        <div className={styles.acts}><BuyKitButton kit={SUMMER.slug} label={`Buy for ${price}`} /></div>
      </section>

      <section className={styles.section} id="kits" aria-labelledby="all-title">
        <h2 id="all-title">All kits</h2>
        <p className={styles.sub}>A new theme every month. Tell us which one you need first.</p>
        <div className={styles.grid}>
          {MENU_KITS.map((kit) => (
            <article key={kit.slug} className={styles.kit}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
              <img src={kit.image} width={600} height={450} alt="" loading="lazy" decoding="async" />
              <div className={styles.kitBody}>
                <h3>{kit.title}</h3>
                <p>{kit.short}</p>
                {kit.price !== null
                  ? <BuyKitButton kit={kit.slug} label={`Buy, ${menuKitPrice(kit)}`} />
                  : <><span className={styles.soon}>Coming soon</span><a className={styles.ask} href={`${WHATSAPP}?text=${encodeURIComponent(`Tell me when the ${kit.title} is ready`)}`}>Tell me when it is ready</a></>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="chain-title">
        <h2 id="chain-title">Need a menu made for your café or chain?</h2>
        <p className={styles.sub}>Our technologists build the drinks, the doses and the cost of the whole menu for your equipment. <SiteLink href="/for-chains" className={styles.link}>Menu development for chains</SiteLink></p>
      </section>

      <FaqAccordion id="kits-faq" items={FAQ} title="Questions" />
    </main>
  );
}
