import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { DistributorNote } from "@/components/site/DistributorNote";
import { CurrencyToggle } from "@/components/shop/CurrencyToggle";
import { FooterContacts } from "@/components/site/FooterContacts";
import { ArabicLink } from "@/components/site/ArabicLink";
import { MarketSwitcher } from "@/components/site/MarketSwitcher";
import { BrandMarkStacked } from "@/components/site/BrandMarkStacked";
import { SiteLink } from "@/components/site/SiteLink";
import { COMPANY, FOOTER_LINKS, SHOP_URL, SOCIAL_LINKS } from "@/lib/site-config";
import styles from "./SiteFooter.module.css";
import { RevealOnScroll } from "@/components/site/RevealOnScroll";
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

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.5 20v-7h2.4l.4-2.8h-2.8V8.4c0-.8.2-1.4 1.4-1.4h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H9V13h2.5v7" />
    </svg>
  );
}

const COMPANY_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: SHOP_URL },
  { label: "About Us", href: "/about-us" },
  { label: "Wholesale & Distributors", href: "/distributors" },
] as const;

const SUPPORT_LINKS = [
  { label: "Contact Us", href: "/contacts" },
  { label: "Get a Sample", href: "/contacts?type=samples" },
  { label: "R&D and Private Label", href: "/rnd" },
  { label: "Recipes", href: "/recipes" },
] as const;

const CERTIFICATES = [
  { src: "/images/certs/haccp.png", alt: "HACCP registered, EIAC", width: 146 },
  { src: "/images/certs/halal.png", alt: "Halal UAE", width: 86 },
  { src: "/images/certs/brcgs.png", alt: "BRCGS Food Safety", width: 168 },
  { src: "/images/certs/iso22000.png", alt: "ISO 22000 registered, EIAC", width: 146 },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <>
    <footer data-surface="dark" className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.wordmarkWrap} aria-hidden="true">
          <BrandMarkStacked className={styles.wordmark} />
        </div>

        <div className={styles.body}>
          <div className={styles.columns}>
            {[{ title: "Company", links: COMPANY_LINKS }, { title: "Support", links: SUPPORT_LINKS }].map((column) => (
              <nav key={column.title} className={styles.column} aria-label={column.title}>
                <span className={styles.title}>{column.title}</span>
                {column.links.map((item) => (
                  <SiteLink key={item.href} href={item.href}>{item.label}</SiteLink>
                ))}
              </nav>
            ))}
            <div className={styles.column}>
              <span className={styles.title}>Contact Info</span>
              <FooterContacts className={styles.contact} />
            </div>
          </div>

          <ul className={styles.certs} aria-label="Certificates">
            {CERTIFICATES.map((item) => (
              // eslint-disable-next-line @next/next/no-img-element -- small certificate badges
              <li key={item.src}><img src={item.src} alt={item.alt} width={item.width} height={104} loading="lazy" decoding="async" /></li>
            ))}
          </ul>

          <div className={styles.bottom}>
            <div className={styles.meta}>
              <span className={styles.copyright}>{year} © All rights reserved by {COMPANY.legalName}</span>
              <DistributorNote className={styles.copyright} />
              {FOOTER_LINKS.legal.map((item) => (
                <SiteLink key={item.href} href={item.href}>{item.label}</SiteLink>
              ))}
              <CookieSettingsButton />
              <ArabicLink />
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
      </div>
    </footer>
    {/* Site-wide V2 behaviour: sections fade in once; a side panel opens after Add to cart. */}
    <RevealOnScroll />
    <CartAddedPanel />
    <FieldErrors />
    </>
  );
}
