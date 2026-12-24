import type { ReactNode } from "react";
import { CartAddedPanel } from "@/components/cart/CartAddedPanel";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { FieldErrors } from "@/components/forms/FieldErrors";
import { CurrencyToggle } from "@/components/shop/CurrencyToggle";
import { BrandMarkStacked } from "@/components/site/BrandMarkStacked";
import { BrandMarkVertical } from "@/components/site/BrandMarkVertical";
import { FooterContacts } from "@/components/site/FooterContacts";
import { MarketSwitcher } from "@/components/site/MarketSwitcher";
import { PaymentMethods } from "@/components/site/PaymentMethods";
import footer from "@/components/site/SiteFooter.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { CART_PANEL_TEXT, FIELD_ERROR_TEXT } from "@/i18n/client-text";
import { CONSENT_TEXT } from "@/i18n/consent-text";
import { languageOf } from "@/i18n/languages";
import { translator, type TranslatedLanguage } from "@/i18n/translate";
import { COMPANY } from "@/lib/site-config";
import { DocumentLanguage } from "./DocumentLanguage";
import { LanguageCart } from "./LanguageCart";
import { LanguageLinks } from "./LanguageLinks";
import styles from "./LanguageShell.module.css";

const NAV = [
  { label: "Products", href: "/shop" },
  { label: "Free samples", href: "/request-samples" },
  { label: "Distributors", href: "/distributors" },
  { label: "Private label", href: "/private-labeling" },
  { label: "Contacts", href: "/contacts" },
];

// Pages that exist only in English say so before the visitor opens them.
const COLUMNS = [
  { title: "Shop", links: [NAV[0], NAV[1], { label: "Delivery and returns", href: "/delivery-returns" }, { label: "FAQ", href: "/faq" }] },
  { title: "For business", links: [NAV[2], NAV[3], NAV[4]] },
  { title: "In English", links: [{ label: "Recipes", href: "/recipes" }, { label: "Blog", href: "/resources/blog" }, { label: "Certificates", href: "/certificates" }, { label: "Privacy Policy", href: "/privacy" }, { label: "Terms", href: "/terms" }] },
];

/** Header, footer and page wrapper of a translated page. */
export function LanguageShell({ lang, route, children }: { lang: TranslatedLanguage; route: string; children: ReactNode }) {
  const t = translator(lang);
  const links = NAV.map((item) => (
    <SiteLink key={item.href} href={t.href(item.href)} aria-current={item.href === route ? "page" : undefined}>{t(item.label)}</SiteLink>
  ));
  return (
    <div className={`tbb ${styles.shell}`} lang={lang} dir={t.dir}>
      <DocumentLanguage lang={lang} />
      <a href="#main" className={styles.skip} data-not-a-button>{t("Skip to content")}</a>
      <header className={styles.header} data-header-theme="light">
        <SiteLink href={t.href("/")} className={styles.logo} aria-label="The Base"><BrandMarkVertical /></SiteLink>
        <nav className={styles.nav} aria-label={t("Menu")} data-not-a-button>{links}</nav>
        <div className={styles.actions}>
          {/* Seven languages do not fit beside the menu: the header names the current one, the list opens under it. */}
          <details className={styles.languages}>
            <summary aria-label={`${t("Language")}: ${languageOf(lang)!.name}`}>{languageOf(lang)!.name}</summary>
            <LanguageLinks label={t("Language")} />
          </details>
          <LanguageCart label={t("Cart")} />
          <details className={styles.menu}>
            <summary aria-label={t("Menu")}><span /><span /><span /></summary>
            <div>
              <nav aria-label={t("Menu")} data-not-a-button>{links}</nav>
              <LanguageLinks label={t("Language")} />
            </div>
          </details>
        </div>
      </header>

      {children}

      <footer data-surface="dark" data-wave className={`${footer.footer} ${styles.footer}`}>
        <div className={footer.inner}>
          <div className={footer.columns}>
            {COLUMNS.map((column) => (
              <nav key={column.title} className={footer.column} aria-label={t(column.title)}>
                <span className={footer.title}>{t(column.title)}</span>
                {column.links.map((item) => <SiteLink key={item.href} href={t.href(item.href)}>{t(item.label)}</SiteLink>)}
              </nav>
            ))}
            <div className={`${footer.column} ${styles.contacts}`}>
              <span className={footer.title}>{t("Contact")}</span>
              <FooterContacts className={footer.contact} text={{ place: `${t(SITE_FACTS.showroom.address)}\n${t(SITE_FACTS.showroom.hours)}`, export: t("Export") }} />
            </div>
          </div>
          <PaymentMethods text={{ title: t("Payment methods"), note: t("Secure card payments via Stripe. Bank transfer available for invoices.") }} />
          <div className={footer.bottom}>
            <div className={footer.mark} aria-hidden="true"><BrandMarkStacked className={footer.wordmark} /></div>
            <div className={footer.meta}>
              <span className={footer.copyright}>{new Date().getFullYear()} © {COMPANY.legalName}. {t("All rights reserved.")}</span>
              <CookieSettingsButton label={CONSENT_TEXT[lang].title} />
            </div>
            <div className={footer.controls}>
              <LanguageLinks label={t("Language")} />
              <MarketSwitcher label={t("Country")} />
              <CurrencyToggle />
            </div>
          </div>
        </div>
      </footer>
      <CartAddedPanel text={mapText(CART_PANEL_TEXT, t)} />
      <FieldErrors text={mapText(FIELD_ERROR_TEXT, t)} />
    </div>
  );
}

function mapText<T extends Record<string, string>>(text: T, t: (value: string) => string): T {
  return Object.fromEntries(Object.entries(text).map(([key, value]) => [key, t(value)])) as T;
}
