import { SiteLink } from "@/components/site/SiteLink";
import { FLAVOUR_PAIRING, GUIDE_SECTIONS } from "@/data/barista-guide";
import styles from "./BaristaGuidePage.module.css";

// The barista guide as a page, so a barista who searches "RAF base dose" lands on the answer.
// Each drink has its own anchor, each name links to its line. Numbers come from one data file.
export function BaristaGuidePage() {
  return (
    <main id="main" className={styles.page}>
      <header className={styles.top}>
        <h1>Barista guide</h1>
        <p>Doses and methods for every drink made with The Base. Find your drink here, or print a sheet for each station.</p>
        <nav className={styles.jump} aria-label="Guide sections">
          {GUIDE_SECTIONS.map((section) => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}
          <a href="#pairing">Flavour pairing</a>
        </nav>
      </header>

      {GUIDE_SECTIONS.map((section) => {
        const extra = Boolean(section.extraHead);
        return (
          <section key={section.id} id={section.id} className={styles.section} aria-labelledby={`${section.id}-title`}>
            <h2 id={`${section.id}-title`}>{section.title}</h2>
            <p className={styles.rule}>{section.rule}</p>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{section.nameHead}</th>
                  <th scope="col">{section.doseHead}</th>
                  <th scope="col">{section.liquidHead}</th>
                  {extra && <th scope="col">{section.extraHead}</th>}
                  <th scope="col">Method</th>
                </tr>
              </thead>
              {section.groups.map((group, index) => (
                <tbody key={index}>
                  {group.label && <tr className={styles.group}><th scope="rowgroup" colSpan={extra ? 5 : 4}>{group.label}</th></tr>}
                  {group.rows.map((row) => (
                    <tr key={row.id} id={row.id}>
                      <th scope="row" data-label={section.nameHead}>{row.line ? <SiteLink href={row.line}>{row.name}</SiteLink> : row.name}</th>
                      <td data-label={section.doseHead} className={styles.dose}>{row.dose}</td>
                      <td data-label={section.liquidHead}>{row.liquid}</td>
                      {extra && <td data-label={section.extraHead}>{row.extra}</td>}
                      <td data-label="Method" className={styles.method}>{row.method ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
            <div className={styles.notes}>
              {section.notes.map(([label, text]) => <p key={label}><strong>{label}</strong> {text}</p>)}
            </div>
          </section>
        );
      })}

      <section id="pairing" className={styles.section} aria-labelledby="pairing-title">
        <h2 id="pairing-title">Flavour pairing</h2>
        <p className={styles.rule}>What goes well with each base. Never more than two flavour accents in one drink.</p>
        <table className={`${styles.table} ${styles.pairing}`}>
          <thead><tr><th scope="col">Base</th><th scope="col">Pairs with</th></tr></thead>
          <tbody>
            {FLAVOUR_PAIRING.map((row) => (
              <tr key={row.base}><th scope="row" data-label="Base"><SiteLink href={row.line}>{row.base}</SiteLink></th><td data-label="Pairs with">{row.pairs}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={styles.section} aria-label="Print and more">
        <p className={styles.more}>
          <a href="/files/barista-guide.pdf" download className="ds-btn-primary">Download the guide, PDF</a>
          <SiteLink href="/recipes" className="ds-link">Full drink recipes</SiteLink>
          <SiteLink href="/my-menu" className="ds-link">Print recipe cards for your team</SiteLink>
          <SiteLink href="/request-samples" className="ds-link">Free samples</SiteLink>
        </p>
      </section>
    </main>
  );
}
