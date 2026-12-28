import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import styles from "./Business.module.css";

const { cartons, pouchesPerCarton, cartonKg } = SITE_FACTS.pallet;

const BATCH = [
  { title: "Raw materials", text: "Cocoa, matcha, tea, coffee, milk powder and flavourings are checked before they enter the factory." },
  { title: "Mixing", text: "The batch is made to the recipe our lab approved. The process is checked on the line." },
  { title: "Check against the sample", text: "The finished product is compared with the sample the client approved." },
  { title: "Packing", text: "Pouches, sachets, sticks or tins. The box is checked before it ships." },
];

const MADE = [
  { title: "Milk drink bases", text: "Matcha, chocolate, chai, raf and cream latte" },
  { title: "Cold drink bases", text: "Frappe, milkshake, iced tea and cordial" },
  { title: "Cold Foam and powder syrups", text: "For finishing and flavouring drinks" },
  { title: "One-cup formats", text: "Tea and sugar-free sachets, sticks" },
  { title: "Vending powders", text: "For machines that prepare a drink with hot water" },
  { title: "Products for other brands", text: "Our bases or a new recipe in the client\u2019s pack" },
];

const FREIGHT = [
  ["Pouch", "500 g"],
  ["Carton", `${pouchesPerCarton} pouches, 357 × 257 × 275 mm, ${cartonKg} kg gross`],
  ["Pallet", `${cartons} cartons, ${(cartons * pouchesPerCarton).toLocaleString("en-US")} pouches, 1,200 × 800 × 1,900 mm`],
  ["Shelf life", "18 months in the closed pack"],
  ["Storage", "Cool, dry place below 25 °C"],
  ["Lead time", "Stock ships the next day in the UAE. Production from 15 days"],
] as const;

const CERTS = [{ file: "haccp", alt: "HACCP certified" }, { file: "iso22000", alt: "ISO 22000 certified" }, { file: "halal", alt: "Halal certified" }, { file: "brcgs", alt: "BRCGS Food Safety certified" }];

export function FactoryPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={base.hero} aria-labelledby="fa-title">
        <div className={base.intro}>
          <h1 id="fa-title">Our own drink ingredients factory in the UAE</h1>
          <p className={base.lead}>We develop, mix and pack in one company. {SITE_FACTS.annualProductionValue} of drink bases a year for {SITE_FACTS.countriesLabel}.</p>
          <div className={base.acts}>
            <SiteLink href="/contacts?type=order" className={`${base.act} ${base.dark}`}>Ask for a price</SiteLink>
            <SiteLink href="/downloads" className={`${base.act} ${base.light}`}>Specifications</SiteLink>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/warehouse-1400.webp" srcSet="/images/about/warehouse-960.webp 960w, /images/about/warehouse-1400.webp 1400w" sizes="(max-width: 899px) 100vw, 56vw"
          width={1400} height={1050} alt="The Base cartons ready to ship from our UAE warehouse" fetchPriority="high" decoding="async" />
      </section>

      <section className={shared.section} aria-labelledby="fa-made">
        <div className={shared.head}><h2 id="fa-made">What we make here</h2></div>
        <dl className={shared.result}>{MADE.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>
      </section>

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby="fa-batch">
        <h2 id="fa-batch">Every batch is checked four times</h2>
        <ol className={`${base.path} ${styles.four}`}>{BATCH.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section className={shared.section} aria-labelledby="fa-freight">
        <div className={shared.head}><h2 id="fa-freight">How the goods travel</h2><p>Numbers for a 500 g pouch, so you can count the freight before you write to us.</p></div>
        <div className={shared.table}>
          <table className={styles.pairs}><tbody>{FREIGHT.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table>
        </div>
      </section>

      <section className={shared.section} aria-labelledby="fa-certs">
        <div className={shared.proof}>
          <h2 id="fa-certs">Certified for food safety and Halal</h2>
          <p className={styles.certs}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small pre-sized marks */}
            {CERTS.map((cert) => <img key={cert.file} src={`/images/line-pages/shared/cert-${cert.file}.webp`} alt={cert.alt} loading="lazy" decoding="async" />)}
          </p>
          <SiteLink href="/certificates" className={base.more}>Ask for the certificates</SiteLink>
        </div>
      </section>

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="fa-next">
        <div className={shared.head}><h2 id="fa-next">Where to go next</h2></div>
        <div className={`${base.cards} ${styles.files}`}>
          <article><h3>Lab</h3><p>Technologists with 20 years in drinks write the recipes.</p><SiteLink href="/rnd" className={base.more}>See the lab</SiteLink></article>
          <article><h3>Private label</h3><p>Pack sizes and first order for your brand.</p><SiteLink href="/private-labeling" className={base.more}>See the minimums</SiteLink></article>
          <article><h3>Distributors</h3><p>We have {SITE_FACTS.distributorCountriesLabel} and look for more.</p><SiteLink href="/distributors" className={base.more}>Become a distributor</SiteLink></article>
        </div>
      </section>
    </main>
  );
}
