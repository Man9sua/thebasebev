import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { DistributorNote } from "@/components/site/DistributorNote";
import { CurrencyToggle } from "@/components/shop/CurrencyToggle";
import { FooterContacts } from "@/components/site/FooterContacts";
import { LanguageSelect } from "@/components/lang/LanguageSelect";
import { MarketSwitcher } from "@/components/site/MarketSwitcher";
import { BrandMarkStacked } from "@/components/site/BrandMarkStacked";
import { PaymentMethods } from "@/components/site/PaymentMethods";
import { SiteLink } from "@/components/site/SiteLink";
import { COMPANY, FOOTER_LINKS, SHOP_URL, SOCIAL_LINKS } from "@/lib/site-config";
import styles from "./SiteFooter.module.css";
import { RevealOnScroll } from "@/components/site/RevealOnScroll";
import { InstagramFeed } from "@/components/site/InstagramFeed";
import { CartAddedPanel } from "@/components/cart/CartAddedPanel";
import { FieldErrors } from "@/components/forms/FieldErrors";

function SocialIcon({ label }: { label: string }) {
  if (label === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.7"
          r="0.8"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    );
  }

  if (label === "LinkedIn") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="6.1" cy="6.2" r="1.3" fill="currentColor" stroke="none" />
        <path d="M5 9.2v9.5M10 18.7v-9.5m0 4.2c.7-2.8 6.8-3.8 6.8 1.6v3.7" />
      </svg>
    );
  }

  if (label === "YouTube") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 7.3c-.2-1-1-1.8-2-2-1.7-.5-10.3-.5-12 0-1 .2-1.8 1-2 2-.5 1.8-.5 7.6 0 9.4.2 1 1 1.8 2 2 1.7.5 10.3.5 12 0 1-.2 1.8-1 2-2 .5-1.8.5-7.6 0-9.4Z" />
        <path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Threads: an at sign in the same line weight as the other icons.
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.3" />
      <path d="M15.3 8.7v4.9a2.3 2.3 0 0 0 4.5.5A8 8 0 1 0 16.2 19" />
    </svg>
  );
}

// Grouped by what the visitor came to do, in columns of seven or eight so pairs on a phone end level.
// Whoever scrolls this far did not find it above.
const COLUMNS = [
  { title: "Shop", links: [
    { label: "All products", href: SHOP_URL },
    { label: "Your first order", href: "/first-order" },
    { label: "Quick order", href: "/quick-order" },
    { label: "Price list", href: "/prices" },
    { label: "Free samples", href: "/request-samples" },
    { label: "Track order", href: "/order/track" },
    { label: "Delivery and returns", href: "/delivery-returns" },
  ] },
  { title: "Recipes and training", links: [
    { label: "Recipes", href: "/recipes" },
    { label: "Barista guide", href: "/barista-guide" },
    { label: "Menu builder", href: "/my-menu" },
    { label: "Recipe kits", href: "/menu-kits" },
    { label: "Calculators", href: "/resources/tools" },
    { label: "Academy", href: "/academy" },
    { label: "Masterclasses", href: "/masterclasses" },
    { label: "Showroom", href: "/showroom" },
  ] },
  { title: "Who we work with", links: [
    { label: "Cafés, hotels, restaurants", href: "/horeca" },
    { label: "Coffee shops", href: "/for-coffee-shops" },
    { label: "Restaurants", href: "/for-restaurants" },
    { label: "Bubble tea shops", href: "/for-bubble-tea-shops" },
    { label: "Hotels", href: "/for-hotels" },
    { label: "Café chains", href: "/for-chains" },
    { label: "Retail", href: "/retail" },
    { label: "Distributors", href: "/distributors" },
  ] },
  { title: "Services", links: [
    { label: "What we do for you", href: "/solutions" },
    { label: "Worldwide shipping", href: "/worldwide-shipping" },
    { label: "Private label", href: "/private-labeling" },
    { label: "Private label matcha", href: "/private-label-matcha" },
    { label: "Karak premix", href: "/karak-premix" },
    { label: "Less sugar", href: "/less-sugar" },
    { label: "R&D", href: "/rnd" },
    { label: "Flavour House", href: "/flavour-house" },
  ] },
  { title: "Company", links: [
    { label: "About us", href: "/about-us" },
    { label: "Our story", href: "/our-story" },
    { label: "Factory", href: "/factory" },
    { label: "Certificates", href: "/certificates" },
    { label: "Catalogue and specs", href: "/downloads" },
    { label: "Blog", href: "/resources/blog" },
    { label: "Careers", href: "/careers" },
    { label: "FAQ", href: "/faq" },
  ] },
] as const;

const CERTIFICATES = [
  { src: "/images/certs/haccp.png", width: 146 },
  { src: "/images/certs/halal.png", width: 86 },
  { src: "/images/certs/brcgs.png", width: 168 },
  { src: "/images/certs/iso22000.png", width: 146 },
] as const;

export function SiteFooter() {
  // "2023-2027": founded 2023; pages are built ahead of time, so the end year is at least 2027 (owner, 29 Dec 2026) and moves on with later builds.
  const year = Math.max(new Date().getFullYear(), 2027);

  return (
    <>
    <InstagramFeed />
    <footer data-surface="dark" data-wave className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          {COLUMNS.map((column) => (
            <nav key={column.title} className={styles.column} aria-label={column.title}>
              <span className={styles.title}>{column.title}</span>
              {column.links.map((item) => <SiteLink key={item.href} href={item.href}>{item.label}</SiteLink>)}
            </nav>
          ))}
          <div className={styles.column}>
            <span className={styles.title}>Contact</span>
            <FooterContacts className={styles.contact} />
          </div>
        </div>

        <SiteLink href="/certificates" className={styles.certs} aria-label="Our certificates: HACCP, Halal, BRCGS, ISO 22000">
          {CERTIFICATES.map((item) => (
            // eslint-disable-next-line @next/next/no-img-element -- small certificate badges
            <img key={item.src} src={item.src} alt="" width={item.width} height={104} loading="lazy" decoding="async" />
          ))}
        </SiteLink>

        <PaymentMethods />

        <div className={styles.bottom}>
          <div className={styles.mark} aria-hidden="true"><BrandMarkStacked className={styles.wordmark} /></div>
          <div className={styles.meta}>
            <span className={styles.copyright}>2023-{year} © {COMPANY.legalName}. All rights reserved.</span>
            <DistributorNote className={styles.copyright} />
            {FOOTER_LINKS.legal.map((item) => <SiteLink key={item.href} href={item.href}>{item.label}</SiteLink>)}
            <CookieSettingsButton />
          </div>
          <div className={styles.controls}>
            <LanguageSelect className={styles.language} />
            <MarketSwitcher />
            <CurrencyToggle />
          </div>
          <span className={styles.social}>
            {SOCIAL_LINKS.map((item) => (
              <a key={item.href} className={styles.socialLink} href={item.href} target="_blank" rel="noreferrer noopener" aria-label={item.label}>
                <SocialIcon label={item.label} />
              </a>
            ))}
          </span>
        </div>
      </div>
    </footer>
    {/* Site-wide V2 behaviour: sections fade in once; a side panel opens after Add to cart. */}
    <RevealOnScroll />
    <CartAddedPanel />
    <FieldErrors />
    </>
  );
}
