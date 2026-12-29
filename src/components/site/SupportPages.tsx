import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { SiteLink } from "@/components/site/SiteLink";
import { hasLocalDistributor, marketContacts } from "@/lib/market-contacts";
import { COMPANY } from "@/lib/site-config";
import styles from "./SupportPages.module.css";
import { SITE_FACTS } from "@/content/site-facts";
import { ChevronRight } from "@/components/site/Icons";
import { SampleRequestForm } from "@/components/site/SampleRequestForm";
import business from "@/components/business/Business.module.css";
import table from "@/components/private-label/PrivateLabelPage.module.css";
import { CERTIFICATES, CERTIFIED_SITE } from "@/content/certificates";

const SAMPLE_FACTS = [
  { title: "What arrives", text: "Sample sachets of the bases you choose, with dosage and a recipe card for each one, so your barista can serve the drink the same day." },
  { title: "Who it is for", text: "Cafés, restaurants, hotels, chains and distributors. Tell us the format and the volume you work with and we match the lines to it." },
  { title: "How long it takes", text: "Dubai and the UAE in two to three working days. For other markets we send the samples with your nearest distributor or by courier." },
];

/** market: the country built as its own site, when a distributor answers there. Then the page says who sends the samples and how to reach them. */
export function RequestSamplesPage({ market = null }: { market?: string | null }) {
  const local = hasLocalDistributor(market) ? marketContacts(market) : null;
  const facts = local
    ? [
      SAMPLE_FACTS[0],
      { title: "Who it is for", text: "Cafés, restaurants, hotels and chains. Tell us the format and the volume you work with and we match the lines to it." },
      { title: "What happens next", text: `The team of our distributor in ${local.city} contacts you to confirm the address and the lines. The recipes and the dose for each drink come with the samples.` },
    ]
    : SAMPLE_FACTS;
  return <main id="main" className={styles.page}>
    <h1>{local ? `Request free samples in ${local.country}` : "Request free samples"}</h1>
    <p className={styles.intro}>{local
      ? `Tell us which lines you want to taste in your café. Samples are free, and in ${local.country} they come from our distributor in ${local.city}.`
      : "Tell us which lines you want to taste. Samples are free; you pay nothing for the products and nothing for the recipes that come with them."}</p>
    <div className={`${styles.cards} ${styles.trio}`}>{facts.map(({ title, text }) => <section key={title} className={styles.card}><h2>{title}</h2><p>{text}</p></section>)}</div>
    {/* Proof right above the form (Cialdini, Influence): real numbers and certificates, no testimonials until clients approve them. */}
    <p className={styles.proof}>Used at {SITE_FACTS.pointsOfSaleLabel} in {SITE_FACTS.countriesLabel}. {SITE_FACTS.certificatesLine}.</p>
    <SampleRequestForm />
    {local ? (
      <div className={styles.copy}>
        <h2>Or write to the distributor</h2>
        <p>{local.company} answers in {local.country}. Message them on WhatsApp <a href={`${local.whatsapp.href}?text=${encodeURIComponent("Hello, I would like samples of The Base")}`} target="_blank" rel="noopener noreferrer">{local.phone.label}</a> or write to <a href={`mailto:${local.email}?subject=Free%20samples`}>{local.email}</a>.</p>
      </div>
    ) : (
      <div className={styles.copy}>
        <h2>Or taste the whole range in Al Quoz</h2>
        <p>Our showroom in Al Quoz Industrial Area 2, Dubai is open Monday to Saturday, 9:00 to 18:00. Our team prepares any drink from the range with you and works through your menu on the spot. Write to <a href={`mailto:${COMPANY.email}?subject=Free%20samples`}>{COMPANY.email}</a> or <SiteLink href="/showroom" className="ds-link">book a visit</SiteLink>.</p>
      </div>
    )}
    <div className={styles.links}>
      <SiteLink href="/rnd#rnd-form" className={styles.cta}>Develop my own flavour</SiteLink>
      <SiteLink href="/shop">Explore the range <ChevronRight className="ds-chevron" /></SiteLink>
    </div>
  </main>;
}

const CERTIFICATE_MAIL = `mailto:${COMPANY.email}?subject=${encodeURIComponent("Certificates and specifications")}`;

export function CertificatesPage() {
  return <main id="main" className={styles.page}>
    <h1>Quality and certificates</h1>
    <p className={styles.intro}>Our bases are made in our own factory in the UAE. Below are the numbers, issuers and dates of our certificates, so your quality team can check them before the first order.</p>
    <div className={`${table.table} ${business.compare}`}>
      <table>
        <thead><tr><th scope="col">Certificate</th><th scope="col">Number</th><th scope="col">Issued by</th><th scope="col">Valid until</th></tr></thead>
        <tbody>{CERTIFICATES.map((item) => (
          <tr key={item.name}>
            <th scope="row">{item.name}<span className={styles.note}>{item.standard}</span></th>
            <td data-label="Number">{item.number ?? "Copy on request"}</td>
            {/* Without a number we only have the copy: one cell says so, instead of "On the copy" twice. */}
            {item.number ? <>
              <td data-label="Issued by">{item.issuer}{item.verify && <> <a className="ds-link" href={item.verify.href} target="_blank" rel="noopener noreferrer">Check on {item.verify.label}</a></>}</td>
              <td data-label="Valid until">{item.validUntil}</td>
            </> : <td data-label="Issued by and valid until" colSpan={2}>On the copy we send</td>}
          </tr>
        ))}</tbody>
      </table>
    </div>
    <div className={styles.copy}>
      <h2>What the certificates cover</h2>
      <p>ISO 22000 and HACCP cover receiving, storage, processing, packing and dispatch of flavoured premix for hot and cold beverages. The Halal certificates cover the manufacturing of our base premix powders. The certified site is {CERTIFIED_SITE}.</p>
      <h2>Copies for your market</h2>
      <p>Import rules differ between countries. Tell us the products and the destination, and we send PDF copies of the certificates with the product specifications: ingredients, allergens, nutrition, storage and shelf life. Specifications are also on the <SiteLink href="/downloads" className="ds-link">catalogue and specifications</SiteLink> page.</p>
      <h2>See the range in Dubai</h2>
      <p>Our showroom in Al Quoz Industrial Area 2, Dubai is open Monday to Saturday, 9:00 to 18:00, closed on Sunday.</p>
    </div>
    <a className={styles.cta} href={CERTIFICATE_MAIL}>Request copies</a>
  </main>;
}

export function CookiePolicyPage() {
  return <main id="main" className={styles.page}>
    <h1>Cookie policy</h1>
    <div className={styles.copy}>
      <p>This page describes storage used by The Base website. Your browser can also control or remove cookies and website data.</p>
      <h2>Necessary storage</h2>
      <p>The first-party <code>tbb-consent</code> cookie remembers your analytics and marketing choices for twelve months. It records both acceptance and refusal. Necessary storage also keeps forms and browsing preferences working. After an order, the products and quantities of your last five orders stay on your device so you can repeat them.</p>
      <h2>Analytics and marketing</h2>
      <p>Optional analytics and marketing are controlled separately in cookie settings. The site starts with both categories disabled until you make a choice. When enabled, the configured analytics provider may use its own cookies. With analytics allowed, Microsoft Clarity also records how pages are used (clicks, scrolling, page views) so we can fix confusing pages; text typed into forms is masked and not recorded.</p>
      <h2>Form attribution</h2>
      <p>The website remembers your initial referral and campaign information so that a request retains its source. This information accompanies a form submission, including the landing page, current page and referrer.</p>
      <h2>Change your choice</h2>
      <p>You can reopen settings using the button below or the footer. Clearing browser data also removes stored preferences.</p>
      <div className={styles.links}><CookieSettingsButton className={styles.cta} /><SiteLink href="/privacy">Privacy policy <ChevronRight className="ds-chevron" /></SiteLink></div>
      <h2>Contact</h2><p>Questions about website data: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.</p>
    </div>
  </main>;
}
