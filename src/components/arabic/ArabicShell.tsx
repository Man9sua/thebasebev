import Link from "next/link";

import { SITE_FACTS } from "@/content/site-facts";
import { marketContacts } from "@/lib/market-contacts";
import { ARABIC_PAGES, arabicPath, arabicUrl, type ArabicPage } from "@/lib/arabic-pages";
import { jsonLd, ORGANIZATION_ID } from "@/lib/structured-data";
import styles from "./ArabicShell.module.css";

export const SAUDI = marketContacts("SA");

/** The distributor as a Saudi buyer reads it, next to the registration the law expects. */
export const SAUDI_AR = {
  company: "شركة مصدر التوريدات المتنوعة",
  address: "شارع العليا، مبنى رقم 8730، الرياض، المملكة العربية السعودية",
  registration: "سجل تجاري 7052444614، الرقم الضريبي 314374298500003",
};

export function ArabicShell({
  slug,
  children,
}: {
  slug: ArabicPage["slug"];
  children: React.ReactNode;
}) {
  const current = ARABIC_PAGES.find((page) => page.slug === slug);

  return (
    <div className={styles.shell} lang="ar" dir="rtl">
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href={arabicPath("")} className={styles.brand}>
            THE BASE
          </Link>

          <nav className={styles.nav} aria-label="القائمة الرئيسية">
            {ARABIC_PAGES.map((page) => (
              <Link
                key={page.slug}
                href={arabicPath(page.slug)}
                aria-current={page.slug === slug ? "page" : undefined}
              >
                {page.nav}
              </Link>
            ))}
          </nav>

          {/* The English site is the whole catalogue; this section is six
              pages, so the way back to it belongs in the header. */}
          <Link className={styles.langLink} href={`/sa${current?.english === "/" ? "" : (current?.english ?? "")}`}>
            English
          </Link>
        </div>
      </header>

      <main id="main" className={`${styles.main} ${styles.container}`}>{children}</main>
      {/* The Saudi Arabic pages are built apart from the rest of the site, so they name the maker and
          their place in the section themselves, as every other page does. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
        "@graph": [
          { "@type": ["Organization", "Manufacturer"], "@id": ORGANIZATION_ID, name: "The Base Beverage LLC", alternateName: "ذا بيس", url: arabicUrl("") },
          { "@type": "WebPage", "@id": `${arabicUrl(slug)}#page`, url: arabicUrl(slug), name: current?.title, inLanguage: "ar-SA", publisher: { "@id": ORGANIZATION_ID } },
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: "ذا بيس", item: arabicUrl("") },
            ...(slug ? [{ "@type": "ListItem", position: 2, name: current?.nav, item: arabicUrl(slug) }] : []),
          ] },
        ],
      }) }} />

      <footer className={styles.footer}>
        <div className={`${styles.footerInner} ${styles.container}`}>
          <div>
            <p className={styles.p}>
              <strong>{SAUDI_AR.company}</strong>
              <br />
              الموزع المعتمد لمنتجات ذا بيس في المملكة العربية السعودية
            </p>
            <p className={styles.p}>{SAUDI_AR.address}</p>
            <p className={styles.footerNote}>{SAUDI_AR.registration}</p>
          </div>

          <div>
            <p className={styles.p}>
              الهاتف والواتساب:{" "}
              <a className={styles.ltr} href={`tel:${SAUDI.phone.e164}`}>
                {SAUDI.phone.label}
              </a>
            </p>
            <p className={styles.p}>
              البريد الإلكتروني:{" "}
              <a className={styles.ltr} href={`mailto:${SAUDI.email}`}>
                {SAUDI.email}
              </a>
            </p>
            <p className={styles.footerNote}>
              التصنيع: <span className={styles.ltr}>{SITE_FACTS.legalName}</span>، دبي، الإمارات
              العربية المتحدة. الشهادات:{" "}
              <span className={styles.ltr}>{SITE_FACTS.certificates.join(", ")}</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// The card grid every Arabic page uses for its short "what we offer" lists.
export function ArabicCards({ items }: { items: readonly { title: string; body: React.ReactNode }[] }) {
  return (
    <div className={styles.cards}>
      {items.map((item) => (
        <article key={item.title} className={styles.card}>
          <h3 className={styles.h3}>{item.title}</h3>
          <p className={styles.p}>{item.body}</p>
        </article>
      ))}
    </div>
  );
}

export { styles as arabicStyles };
