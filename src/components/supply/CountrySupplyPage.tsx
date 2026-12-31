import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { COUNTRY_SUPPLY, supplyRoute, type CountrySupply } from "@/data/country-supply";
import { getProduct } from "@/data/products";
import { languageOf, languagePath } from "@/i18n/languages";
import { marketContacts } from "@/lib/market-contacts";
import styles from "./CountrySupplyPage.module.css";

// The bases a café abroad usually tastes first. Doses for cups per kilogram are our barista standards.
const START_LINES = ["chai-latte", "frappe", "iced-tea", "chocolate", "matcha", "milkshake", "raf-coffee", "cream-latte", "topping"] as const;
const YIELDS = [
  { line: "chai-latte", dose: "25 g in an 8 oz cup", cups: 40 },
  { line: "frappe", dose: "35 g in a 14 oz cup", cups: 28 },
  { line: "iced-tea", dose: "20 g in a 12 oz cup", cups: 50 },
] as const;

const lineOf = (slug: string) => {
  const product = getProduct(slug);
  if (!product) throw new Error(`Unknown line ${slug}`);
  return product;
};

/**
 * A page for buyers in one export country: who answers, how an order goes and what
 * that country's border asks for. The border part is the reason the page exists;
 * everything else is the same offer, said once.
 */
export function CountrySupplyPage({ country }: { country: CountrySupply }) {
  const desk = marketContacts(country.code);
  const text = `Hello The Base, I am writing from ${country.name} about drink bases.`;
  const whatsapp = `${desk.whatsapp.href}?text=${encodeURIComponent(text)}`;
  const others = COUNTRY_SUPPLY.filter((item) => item.slug !== country.slug);

  return (
    <main id="main" className={styles.page}>
      <section className={styles.top} aria-labelledby="cs-title">
        <h1 id="cs-title">Drink ingredients for cafés {country.where}</h1>
        <p>
          The Base makes drink bases, purées and sauces in its own factory in the UAE. Cafés, chains and distributors {country.where} order
          from our export desk in Dubai: {SITE_FACTS.leadTime.toLowerCase()}, free samples first.
        </p>
        <div className={styles.acts}>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="ds-btn-primary" data-track="whatsapp" data-location="country-supply">
            Write to the export desk
          </a>
          <SiteLink href="/request-samples" className="ds-btn-secondary">Get free samples</SiteLink>
        </div>
        <p className={styles.small}>Export desk: {SITE_FACTS.phones.export.label}, WhatsApp and calls, {SITE_FACTS.email}</p>
      </section>

      <section className={styles.part} aria-labelledby="cs-border">
        <h2 id="cs-border">What the border asks for {country.where}</h2>
        <p>{country.authority}</p>
        <ul className={styles.list}>
          {country.rules.map((rule) => <li key={rule}>{rule}</li>)}
        </ul>
        <h3>Label</h3>
        <p>{country.label}</p>
        <h3>What we send</h3>
        <p>{country.ourAnswer}</p>
        <p className={styles.small}>Rules change. Confirm the current list with your clearing agent before each new product.</p>
        <SiteLink href={country.guide.href} className="ds-link">Read the full guide: {country.guide.label}</SiteLink>
      </section>

      <section className={styles.part} aria-labelledby="cs-order">
        <h2 id="cs-order">How an order goes</h2>
        <ol className={styles.steps}>
          <li><strong>Taste.</strong> Free samples of the bases you pick, with recipes and doses.</li>
          <li><strong>Price.</strong> We quote for your volume. Catalogue products: {SITE_FACTS.minimumOrder.toLowerCase()}.</li>
          <li><strong>Documents.</strong> Specification, label file and certificates for each SKU before the first shipment.</li>
          <li><strong>Production and shipping.</strong> {SITE_FACTS.leadTime}, shipped from the UAE by air or on a <SiteLink href="/worldwide-shipping" className="ds-link">mixed pallet</SiteLink>.</li>
        </ol>
        <p>Your own brand on the pack: the minimum depends on the pack, for example 300 doypacks per flavour. <SiteLink href="/private-labeling" className="ds-link">Private label</SiteLink></p>
      </section>

      <section className={styles.part} aria-labelledby="cs-lines">
        <h2 id="cs-lines">Bases cafés start with</h2>
        <ul className={styles.lines}>
          {START_LINES.map((slug) => {
            const line = lineOf(slug);
            return <li key={slug}><SiteLink href={line.route}>{line.name}</SiteLink></li>;
          })}
        </ul>
        <div className={styles.table}>
          <table>
            <caption>Cups from 1 kg at our standard doses</caption>
            <thead><tr><th scope="col">Base</th><th scope="col">Dose</th><th scope="col">Cups per kg</th></tr></thead>
            <tbody>
              {YIELDS.map((row) => <tr key={row.line}><th scope="row">{lineOf(row.line).name}</th><td>{row.dose}</td><td className={styles.num}>{row.cups}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p>Supplying several cafés? <SiteLink href="/chain-calculator" className="ds-link">Count packs, cartons and budget for all outlets</SiteLink></p>
      </section>

      <section className={styles.part} aria-labelledby="cs-trust">
        <h2 id="cs-trust">Certificates</h2>
        <p>{SITE_FACTS.certificatesLine}. {SITE_FACTS.pointsOfSaleLabel} in {SITE_FACTS.countriesLabel}.</p>
        <SiteLink href="/certificates" className="ds-link">See the certificates</SiteLink>
      </section>

      <section className={styles.part} aria-labelledby="cs-lang">
        <h2 id="cs-lang">This site in your language</h2>
        <ul className={styles.inline}>
          {country.languages.map((code) => (
            <li key={code}><SiteLink href={languagePath("/", code)} lang={code}>{languageOf(code)?.name}</SiteLink></li>
          ))}
        </ul>
      </section>

      <nav className={styles.part} aria-labelledby="cs-more">
        <h2 id="cs-more">Other countries</h2>
        <ul className={styles.inline}>
          {others.map((item) => <li key={item.slug}><SiteLink href={supplyRoute(item.slug)}>{item.name}</SiteLink></li>)}
          <li><SiteLink href="/distributors">Become a distributor</SiteLink></li>
        </ul>
      </nav>
    </main>
  );
}
