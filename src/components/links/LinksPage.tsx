"use client";

// Our own link-in-bio page for Instagram, in place of a paid Linktree.
// One column, big tap targets, the shop on top, contacts at the bottom.
import { useCart } from "@/components/cart/useCart";
import { RepeatOrder } from "@/components/quick-order/RepeatOrder";
import { BrandMarkVertical } from "@/components/site/BrandMarkVertical";
import { ArrowRight, WhatsAppIcon } from "@/components/site/Icons";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { useCountryCode } from "@/components/site/useCountryCode";
import { MEGA_MENU } from "@/lib/site-config";
import styles from "./LinksPage.module.css";

const LINES = MEGA_MENU.slice(0, 2).flatMap((group) => group.items).filter((item) => item.thumb).slice(0, 6);

const MAIN: readonly { label: string; href: string }[] = [
  { label: "Request free samples", href: "/request-samples" },
  { label: "Price list", href: "/prices" },
  { label: "Recipes for your menu", href: "/recipes" },
  { label: "Download the 2026 catalogue", href: "/downloads" },
  { label: "Visit our showroom in Al Quoz", href: "/showroom" },
];

const BUSINESS: readonly { label: string; href: string }[] = [
  { label: "Become a distributor", href: "/distributors" },
  { label: "Start your private label brand", href: "/private-labeling" },
  { label: "Drink cost calculator for chains", href: "/chain-calculator" },
  { label: "Contact form", href: "/contacts" },
];

const wa = (digits: string, text: string) => `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

const SOCIAL: readonly { label: string; href: string }[] = [
  { label: "Instagram", href: "https://instagram.com/thebasebev" },
  { label: "TikTok", href: "https://tiktok.com/@thebasebev" },
  { label: "YouTube", href: "https://www.youtube.com/@thebasebev" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/the-base-beverage-llc/" },
];

export function LinksPage() {
  const cart = useCart();
  const country = useCountryCode();
  const uae = country === "AE";
  return (
    <main id="main" className={styles.page}>
      <header className={styles.head}>
        <span className={styles.mark}><BrandMarkVertical /></span>
        <h1>The Base</h1>
        <p>Drink ingredients made in our factory in the UAE. {SITE_FACTS.flavoursLabel}, {SITE_FACTS.countriesLabel}.</p>
      </header>

      {uae && <RepeatOrder cart={cart.items} ready={cart.ready} compact />}

      <section aria-labelledby="links-shop">
        <h2 id="links-shop">Shop</h2>
        <ul className={styles.lines}>
          {LINES.map((item) => (
            <li key={item.href}>
              <SiteLink href={item.href} className={styles.line}>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized pack cutouts */}
                <img src={item.thumb} alt="" width={240} height={240} loading="lazy" decoding="async" />
                <span>{item.label}</span>
              </SiteLink>
            </li>
          ))}
        </ul>
        <SiteLink href="/shop" className={`${styles.button} ${styles.primary}`}>Shop all products</SiteLink>
      </section>

      <nav aria-label="Main links" className={styles.list}>
        {MAIN.map((item) => <SiteLink key={item.href} href={item.href} className={styles.button}>{item.label}<ArrowRight size={18} aria-hidden="true" /></SiteLink>)}
      </nav>

      <section aria-labelledby="links-business">
        <h2 id="links-business">For distributors and brands</h2>
        <nav aria-label="Business links" className={styles.list}>
          {BUSINESS.map((item) => <SiteLink key={item.href} href={item.href} className={styles.button}>{item.label}<ArrowRight size={18} aria-hidden="true" /></SiteLink>)}
        </nav>
      </section>

      <section aria-labelledby="links-talk">
        <h2 id="links-talk">Talk to us</h2>
        <div className={styles.list}>
          <a className={styles.button} href={wa(SITE_FACTS.whatsapp.digits, "Hi, I'd like to request free samples")} target="_blank" rel="noopener noreferrer"><span><WhatsAppIcon /> Samples in the UAE</span><ArrowRight size={18} aria-hidden="true" /></a>
          <a className={styles.button} href={wa(SITE_FACTS.exportWhatsapp.digits, "Hi, I'm interested in distributing The Base products")} target="_blank" rel="noopener noreferrer"><span><WhatsAppIcon /> Export and distributors</span><ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </section>

      <ul className={styles.social}>
        {SOCIAL.map((item) => <li key={item.label}><a href={item.href} target="_blank" rel="noopener noreferrer">{item.label}</a></li>)}
      </ul>
    </main>
  );
}
