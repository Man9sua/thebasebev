import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";
import { SiteLink } from "@/components/site/SiteLink";
import { hasLocalDistributor, marketContacts } from "@/lib/market-contacts";
import { COMPANY } from "@/lib/site-config";
import styles from "./SupportPages.module.css";
import { ChevronRight } from "@/components/site/Icons";
import { SampleRequestForm } from "@/components/site/SampleRequestForm";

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

const QUALITY_ITEMS = [
  { title: "HACCP", text: "Every base is made under a HACCP food safety plan: hazards are identified at each step from raw material intake to packing, and each critical control point is monitored and recorded batch by batch." },
  { title: "ISO 22000", text: "Our food safety management system is certified to ISO 22000, the international standard that covers supplier approval, traceability, hygiene and recall procedures across the whole production chain." },
  { title: "Halal", text: "The range is Halal certified, so cafés, hotels and chains across the UAE, the GCC and other Muslim markets can list our products without extra checks. Certificates are sent on request." },
  { title: "Product specifications", text: "Request ingredients, allergens, nutrition, shelf life and handling information for the exact product and flavour you need." },
];

export function CertificatesPage() {
  return <main id="main" className={styles.page}>
    <h1>Quality and certificates</h1>
    <p className={styles.intro}>The right documentation for your product, your business and your market. Contact The Base for current certificates and product specifications.</p>
    <div className={styles.cards}>{QUALITY_ITEMS.map(({ title, text }) => <section key={title} className={styles.card}><h2>{title}</h2><p>{text}</p></section>)}</div>
    <div className={styles.copy}>
      <h2>Made in our own UAE factory</h2>
      <p>The Base produces its dry beverage bases in its own factory in the UAE, so formulation, production and quality control stay under one roof. The same certified process supplies more than 5,000 points of sale in 26 countries, from single cafés to international chains and distributors.</p>
      <h2>Documents for your market</h2>
      <p>Specifications with ingredients and allergens are ready to download on the <SiteLink href="/downloads">catalogue and specifications</SiteLink> page. Import rules differ between markets. Tell us the products, the flavours and the destination country, and we send the matching set: HACCP and ISO 22000 certificates, Halal certificate and product specifications.</p>
      <h2>Ask our team or visit the showroom</h2>
      <p>Write to <a href={`mailto:${COMPANY.email}?subject=Product%20certificates%20and%20specifications`}>{COMPANY.email}</a> for current certificates. You can also see and taste the range at our showroom in Al Quoz Industrial Area 2, Dubai, open Monday to Saturday, 9:00 to 18:00, closed on Sunday.</p>
    </div>
    <a className={styles.cta} href={`mailto:${COMPANY.email}?subject=Product%20certificates%20and%20specifications`}>Request documentation</a>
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
      <p>Optional analytics and marketing are controlled separately in cookie settings. The site starts with both categories disabled until you make a choice. When enabled, the configured analytics provider may use its own cookies.</p>
      <h2>Form attribution</h2>
      <p>The website remembers your initial referral and campaign information so that a request retains its source. This information accompanies a form submission, including the landing page, current page and referrer.</p>
      <h2>Change your choice</h2>
      <p>You can reopen settings using the button below or the footer. Clearing browser data also removes stored preferences.</p>
      <div className={styles.links}><CookieSettingsButton className={styles.cta} /><SiteLink href="/privacy">Privacy policy <ChevronRight className="ds-chevron" /></SiteLink></div>
      <h2>Contact</h2><p>Questions about website data: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.</p>
    </div>
  </main>;
}
