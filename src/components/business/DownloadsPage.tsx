import base from "@/components/about/AboutPage.module.css";
import { lineTitle } from "@/lib/line-title";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { MENU_DRINKS } from "@/data/menu-drinks";
import { CATALOGUE_FILE, SPEC_COUNT, SPEC_LINES } from "@/lib/spec-sheets";
import styles from "./Business.module.css";

const ASK = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, please send me the specification for: ")}`;

export function DownloadsPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page} ${styles.downloads}`}>
      <section className={styles.top} aria-labelledby="dl-title">
        <h1 id="dl-title">Catalogue and specifications</h1>
        <p>PDF files for your bar, purchasing and quality team. No registration.</p>
      </section>

      <section className={`${shared.section} ${styles.main}`} aria-label="Main files">
        <div className={`${base.cards} ${styles.files}`}>
          <article><h2>Product catalogue</h2><p>All products you can order now: flavours, codes, packs and cups from one pack.</p><a href={CATALOGUE_FILE} download className={`${base.act} ${base.dark}`}>Download, PDF, 1 MB</a></article>
          <article><h2>Barista guide</h2><p>Doses and methods for every drink, plus flavour pairing. Look it up on the page or print a sheet for each station.</p><SiteLink href="/barista-guide" className={`${base.act} ${base.light}`}>Open the guide</SiteLink></article>
          <article><h2>Bar recipe cards</h2><p>{MENU_DRINKS.length} drinks, one card each: cup, amounts and method. Print it for the station.</p><a href="/files/the-base-bar-recipe-cards.pdf" download className={`${base.act} ${base.light}`}>Download, PDF, 75 KB</a></article>
          <article><h2>Certificates</h2><p>Numbers, issuers and dates of our ISO 22000, HACCP and Halal certificates. We send PDF copies for your country.</p><SiteLink href="/certificates" className={`${base.act} ${base.light}`}>See the certificates</SiteLink></article>
        </div>
      </section>

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="dl-specs">
        <div className={shared.head}>
          <h2 id="dl-specs">{SPEC_COUNT} product specifications</h2>
          <p>Ingredients, allergens, nutrition, dose, storage and packing on one page. For a supplier file, take the whole line in one PDF: company data, certificates, packing and all specifications.</p>
        </div>
        <div className={styles.lines}>
          {SPEC_LINES.map((line) => (
            <section key={line.name} aria-label={line.name}>
              <h3>{line.name}</h3>
              {line.pack && <a href={line.pack} download className={styles.whole} aria-label={`Whole line in one file: ${line.name}, PDF`}>Whole line in one file</a>}
              <ul>{line.sheets.map((sheet) => <li key={sheet.file}><a href={sheet.file} download aria-label={`${lineTitle(line.name, sheet.name)}, ${sheet.pack}, specification, PDF`}>{sheet.name}</a></li>)}</ul>
            </section>
          ))}
        </div>
        <p className={styles.ask}>Not on the list? <a href={ASK} target="_blank" rel="noopener noreferrer" className="ds-link" data-track="whatsapp">Ask us on WhatsApp</a> and the lab will send it.</p>
      </section>
    </main>
  );
}
