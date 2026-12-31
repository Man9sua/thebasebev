import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { MENU_KITS, menuKitPrice } from "@/data/menu-kits";
import { BuyKitButton, KitDownload } from "./MenuKitsClient";
import styles from "./MenuKitsPage.module.css";

const SUMMER = MENU_KITS[0];
const WHATSAPP = "https://wa.me/971529660133";

// What the buyer gets, in the words a café owner uses.
const INCLUDED = [
  "14 cold drinks, one page each",
  "Doses for 12, 16 and 20 oz cups",
  "Grams, method and garnish",
  "Cost of the base per cup",
  "PDF, download right after payment",
];

const PAGES = [
  { src: "/images/menu-kits/summer-2027-iced-tea.webp", alt: "Iced Tea page: ingredients for 12, 16 and 20 oz" },
  { src: "/images/menu-kits/summer-2027-mojito.webp", alt: "Mango Passion Fruit Mojito page: ingredients, method and garnish" },
];

const FAQ = [
  { q: "How do I get the file?", a: "After payment you come back to this page and press Download PDF. Bookmark that page to download the file again." },
  { q: "Do I need The Base ingredients?", a: "The doses are for The Base bases. With other brands, sweetness and doses differ, so test first. Samples of our bases are free for cafés." },
  { q: "Can I put these drinks on my menu?", a: "Yes, in your own cafés and for training your team. Do not resell the file." },
  { q: "How do I pay?", a: "By card on a secure Stripe page, in AED. The receipt comes by email." },
  { q: "The file does not open", a: "Send your receipt to sales@thebasebev.com or WhatsApp +971 52 966 0133 and we send the file again." },
];

export function MenuKitsPage() {
  const price = menuKitPrice(SUMMER);
  return (
    <main id="main" className={styles.page}>
      <KitDownload />

      <section className={styles.product} aria-labelledby="kit-title">
        <div className={styles.gallery}>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized page */}
          <img className={styles.cover} src="/images/menu-kits/summer-2027-cover.webp" width={720} height={1019} alt="Cover of the Summer Menu Kit 2027 PDF" fetchPriority="high" decoding="async" />
          {PAGES.map((page) => (
            // eslint-disable-next-line @next/next/no-img-element -- pre-sized page
            <img key={page.src} className={styles.page2} src={page.src} width={720} height={720} alt={page.alt} loading="lazy" decoding="async" />
          ))}
        </div>
        <div className={styles.buy}>
          <p className={styles.kind}>Recipe kit for cafés, PDF</p>
          <h1 id="kit-title">{SUMMER.title}</h1>
          <p className={styles.lead}>14 tested cold drinks for your summer menu, ready to give to your baristas.</p>
          <p className={styles.price}>{price} <span>about USD 9</span></p>
          <BuyKitButton kit={SUMMER.slug} label="Buy and download" />
          <p className={styles.note}>Secure card payment by Stripe. The PDF opens on this page after payment.</p>
          <ul className={styles.ticks}>{INCLUDED.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="drinks-title">
        <h2 id="drinks-title">The 14 drinks</h2>
        <ol className={styles.drinks}>{SUMMER.drinks?.map((drink) => <li key={drink}>{drink}</li>)}</ol>
      </section>

      <section className={styles.section} id="kits" aria-labelledby="all-title">
        <h2 id="all-title">More recipe kits</h2>
        <div className={styles.grid}>
          {MENU_KITS.slice(1).map((kit) => (
            <article key={kit.slug} className={styles.kit}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
              <img src={kit.image} width={600} height={450} alt="" loading="lazy" decoding="async" />
              <div className={styles.kitBody}>
                <h3>{kit.title}</h3>
                <p>{kit.short}</p>
                {kit.price === null ? (
                  <>
                    <span className={styles.soon}>Coming soon</span>
                    <a className={styles.ask} href={`${WHATSAPP}?text=${encodeURIComponent(`Tell me when the ${kit.title} is ready`)}`}>Notify me on WhatsApp</a>
                  </>
                ) : (
                  <>
                    {kit.drinks && <p className={styles.kitDrinks}>{kit.drinks.join(", ")}</p>}
                    <p className={styles.kitPrice}>{menuKitPrice(kit)}</p>
                    <BuyKitButton kit={kit.slug} label="Buy and download" />
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="chain-title">
        <h2 id="chain-title">A menu made for your café</h2>
        <p className={styles.sub}>Our technologists build drinks, doses and costs for your equipment. <SiteLink href="/for-chains" className={styles.link}>Menu development</SiteLink></p>
        <p className={styles.sub}>Want new drinks every month? <SiteLink href="/menu-club" className={styles.link}>Menu of the month</SiteLink></p>
      </section>

      <FaqAccordion id="kits-faq" items={FAQ} title="Questions" />
    </main>
  );
}
