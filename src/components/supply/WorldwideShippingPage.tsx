import { FaqAccordion } from "@/components/site/FaqAccordion";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { COUNTRY_SUPPLY, supplyRoute } from "@/data/country-supply";
import { MIXED_PALLET } from "@/data/mixed-pallet";
import { getProduct } from "@/data/products";
import styles from "./CountrySupplyPage.module.css";

const { cartons: PALLET_CARTONS, pouchesPerCarton, cartonKg } = SITE_FACTS.pallet;
const whole = (value: number) => Math.round(value).toLocaleString("en-US");

const ROWS = MIXED_PALLET.map((row) => {
  const pouches = row.cartons * pouchesPerCarton;
  return { ...row, name: getProduct(row.line)!.name, pouches, cups: pouches * Math.floor(500 / row.dose) };
});

const TEXT = "Hello The Base, please send a price with shipping.\nCountry and city: \nProducts and quantity: ";
const WHATSAPP = `${SITE_FACTS.exportWhatsapp.href}?text=${encodeURIComponent(TEXT)}`;

const QUESTIONS = [
  { q: "How much does shipping cost?", a: "It depends on the country, the weight and the route. Send us the country, the city and the products, and we reply with one price for the goods and the shipping." },
  { q: "How long does delivery take?", a: `${SITE_FACTS.leadTime} for production. The transit time depends on the route, and we give it in the quote before you pay.` },
  { q: "Can I mix flavours on one pallet?", a: `Yes. A pallet takes ${PALLET_CARTONS} cartons, and each carton can be a different flavour or line.` },
  { q: "Which documents come with the goods?", a: "Commercial invoice, packing list, certificate of origin, product specifications and copies of our certificates. Import rules differ, so we check what your country asks for before the order." },
  { q: "You have a distributor in my country. Who do I buy from?", a: `We have ${SITE_FACTS.distributorCountriesLabel}. If there is one in yours, the stock is closer to you, so we connect you first.` },
];

export function WorldwideShippingPage() {
  const total = (key: "cartons" | "pouches" | "cups") => ROWS.reduce((sum, row) => sum + row[key], 0);
  return (
    <main id="main" className={styles.page}>
      <section className={styles.top} aria-labelledby="ws-title">
        <h1 id="ws-title">We ship worldwide from the UAE</h1>
        <p>Tell us the country and the products. We make the order in our own factory in the UAE, prepare the export documents and send it by air or on a pallet.</p>
        <div className={styles.acts}>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="ds-btn-primary" data-track="whatsapp" data-location="worldwide-shipping">Ask for a price with shipping</a>
          <SiteLink href="/request-samples" className="ds-btn-secondary">Get free samples</SiteLink>
        </div>
        <p className={styles.small}>Export desk: {SITE_FACTS.phones.export.label}, WhatsApp and calls, {SITE_FACTS.email}</p>
      </section>

      <section className={styles.part} aria-labelledby="ws-ways">
        <h2 id="ws-ways">Two ways to order</h2>
        <div className={styles.ways}>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized */}
            <img src="/images/packing/carton-sealing.webp" alt="A carton being closed with The Base tape" width={1200} height={840} loading="lazy" />
            <h3>By air</h3>
            <p>For a first order or when you need the goods soon. You take a few cartons, test the drinks in your cafés and see what sells. One carton is {pouchesPerCarton} pouches of 500 g, {cartonKg} kg.</p>
          </div>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized */}
            <img src="/images/packing/pallet.webp" alt="Cartons of The Base wrapped on a pallet" width={1200} height={840} loading="lazy" />
            <h3>On a mixed pallet</h3>
            <p>For a full menu at a lower shipping cost per pack. One pallet takes {PALLET_CARTONS} cartons of different flavours and lines. It goes by sea or by road, depending on your country.</p>
          </div>
        </div>
        <p>Dry bases need no cold room. They keep for 18 months below 25 °C.</p>
      </section>

      <section className={styles.part} aria-labelledby="ws-pallet">
        <h2 id="ws-pallet">What fits on one mixed pallet</h2>
        <div className={styles.table}>
          <table>
            <caption>An example. You choose the lines and flavours.</caption>
            <thead><tr><th scope="col">Line</th><th scope="col">Cartons</th><th scope="col">Pouches</th><th scope="col">Cups</th></tr></thead>
            <tbody>
              {ROWS.map((row) => <tr key={row.line}><th scope="row"><SiteLink href={getProduct(row.line)!.route}>{row.name}</SiteLink></th><td>{row.cartons}</td><td>{whole(row.pouches)}</td><td>{whole(row.cups)}</td></tr>)}
              <tr><th scope="row">One pallet</th><td>{total("cartons")}</td><td>{whole(total("pouches"))}</td><td className={styles.num}>{whole(total("cups"))}</td></tr>
            </tbody>
          </table>
        </div>
        <p className={styles.small}>About {whole(PALLET_CARTONS * cartonKg)} kg without the pallet itself.</p>
      </section>

      <section className={styles.part} aria-labelledby="ws-order">
        <h2 id="ws-order">How an order goes</h2>
        <ol className={styles.steps}>
          <li><strong>Taste.</strong> Free samples of the bases you pick, with recipes and doses.</li>
          <li><strong>Price.</strong> You send the country, the city and the list. We reply with the price including shipping.</li>
          <li><strong>Documents.</strong> We check the import rules of your country and send the specifications and certificates.</li>
          <li><strong>Production and shipping.</strong> {SITE_FACTS.leadTime}. The goods leave from the UAE.</li>
        </ol>
      </section>

      <nav className={styles.part} aria-labelledby="ws-countries">
        <h2 id="ws-countries">Import rules by country</h2>
        <p>We supply {SITE_FACTS.countriesLabel}. For these we have written down what the border asks for:</p>
        <ul className={styles.inline}>
          {COUNTRY_SUPPLY.map((item) => <li key={item.slug}><SiteLink href={supplyRoute(item.slug)}>{item.name}</SiteLink></li>)}
        </ul>
        <p>Want to sell The Base in your country? <SiteLink href="/distributors" className="ds-link">Terms for distributors</SiteLink></p>
      </nav>

      <div className={styles.part}><FaqAccordion id="ws-faq" title="Questions about shipping" items={QUESTIONS} /></div>
    </main>
  );
}
