import { lineRoute } from "@/lib/line-routes";
import Image from "next/image";
import { ContactFields } from "@/components/forms/ContactFields";
import base from "@/components/about/AboutPage.module.css";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { translator, type LanguageCode } from "@/i18n/translate";
import { SITE_FACTS } from "@/content/site-facts";
import { CUP_EXAMPLE } from "@/lib/cup-example";
import { ShareBrief } from "./ShareBrief";
import styles from "./DistributorsPage.module.css";

const CALL = "https://calendly.com/thebasebev/the-base-presentation";
const { cartons, pouchesPerCarton, cartonKg } = SITE_FACTS.pallet;
const pouches = cartons * pouchesPerCarton;
const whole = (value: number) => Math.round(value).toLocaleString("en-US");

// Several people agree to a new supplier. Each one gets an answer to their own question.
const PEOPLE = [
  { who: "Owner", text: `Up to 40% margin on a range cafés reorder. We already work with ${SITE_FACTS.distributorCountriesLabel}.` },
  { who: "Finance", text: "Start from one pack and mix any lines. Drink bases keep for 18 months, so you order around your season, not around expiry dates." },
  { who: "Warehouse", text: "Drink bases ship and store at room temperature. No cold room." },
  { who: "Sales team", text: "Sample kit, recipe cards, training for your staff and help with the first clients." },
  { who: "Import and quality", text: "Halal and HACCP certificates, certificate of origin, invoice and packing list with every shipment." },
];

// What one client is worth: a consumable is bought again. The numbers follow the product, 30 days a month.
const MONTH_POUCHES = CUP_EXAMPLE.pouches * 30;
const CAFE = { pouches: MONTH_POUCHES, cartons: MONTH_POUCHES / pouchesPerCarton, perPallet: Math.floor(pouches / MONTH_POUCHES) };

// A distributor signs for the help after the first pallet, not for the pallet.
const HELP = [
  { what: "Sample kit", text: "Packs to taste with your clients before they order." },
  { what: "Recipe cards", text: "Doses for each cup size, ready to print for a café." },
  { what: "Training", text: "We train your sales team on the products and the drinks." },
  { what: "Marketing kit", text: "Menu photos, delivery app formats and descriptions in English and Arabic." },
  { what: "Menu help for your key clients", text: "Our team develops drinks for a chain you want to win." },
  { what: "Buyers from your market", text: "On our site, buyers outside the UAE are sent to the distributor in their country." },
];

// Said before the form, so the wrong visitor finds the right page and the right one feels chosen.
const FIT = [
  { title: "A good fit", items: ["You already supply cafés, hotels or restaurants.", "You have a warehouse and people who visit clients.", "You sell coffee, syrups, dairy or packaging and want one more line in the same delivery."] },
  { title: "Not a fit yet", items: ["You buy for one café. The shop is faster for that.", "You sell only on a retail shelf. That is a different offer.", "You want only your own brand. That is private label, from 500 kg per new product."] },
];

const STEPS = [
  { title: "Apply", text: "Tell us your country and company. We reply within one business day." },
  { title: "Taste and count", text: "You get wholesale prices and, once the application is approved, a sample kit." },
  { title: "First order", text: "Pick the lines that fit your market. No need to take all of them." },
  { title: "Launch", text: "We send the sales materials and train your team. You supply cafés, hotels and restaurants." },
];

const TIERS = [
  { name: "Starter", entry: "Order from one pack", items: ["Wholesale prices", "Digital brochures", "Sample kit"] },
  { name: "Regional", entry: "Orders on a volume plan", items: ["Volume prices", "Full set of sales materials", "Staff training"] },
  { name: "Strategic", entry: "Your own sales department", items: ["Best wholesale prices", "Territory rights by agreement", "Priority production", "Dedicated manager"] },
];

const LINES = [
  { slug: "matcha", name: "Matcha" }, { slug: "chocolate", name: "Chocolate" }, { slug: "chai-latte", name: "Chai Latte" },
  { slug: "frappe", name: "Frappe" }, { slug: "milkshake", name: "Milkshake" }, { slug: "iced-tea", name: "Iced Tea" },
];

const FAQ = [
  { q: "We already sell syrups. Why add drink bases?", a: "A base makes the drink itself: a matcha latte, a hot chocolate, a karak. A syrup only flavours a drink. They sit next to each other on the bar, so a base adds a line to your delivery and does not replace the syrup." },
  { q: "Do we have to take the whole range?", a: "No. Pick the lines that fit your market and add others later." },
  { q: "What is the minimum first order?", a: "Catalogue products have no minimum: you order from one pack and mix any product lines. A minimum of 500 kg applies only to a new product we develop under your brand." },
  { q: "Do you offer exclusive territory rights?", a: "Territory rights may be agreed on the Strategic tier after a pilot. We agree the territory, channels and product lines, alongside sales commitments and regular performance reviews." },
  { q: "Which documents come with a shipment?", a: "Halal and HACCP certificates, certificate of origin, invoice and packing list for every shipment." },
  { q: "How long does delivery take?", a: "It depends on your market. We confirm production and delivery time together with your wholesale quote." },
  { q: "Can we sell under our own brand?", a: "Yes. We make private label products. The minimum is 500 kg per new product." },
  { q: "Can we get samples before committing?", a: "Yes. Every approved application receives a sample kit before the first order." },
];

const BRIEF = [
  "The Base, drink ingredients made in the UAE",
  "Distributor margin: up to 40%",
  "First order: from one pack, any mix of lines",
  `One pallet: ${whole(pouches)} pouches of 500 g, room temperature`,
  "Shelf life of drink bases: 18 months",
  "Documents: Halal, HACCP, certificate of origin, invoice, packing list",
  "Samples: a kit once the application is approved",
].join("\n");

export function DistributorsPage({ lang = "en" }: { lang?: LanguageCode } = {}) {
  const t = translator(lang);
  const [kitBefore, kitAfter] = t("Already a partner? {link}: menu photos, delivery app formats and descriptions in English and Arabic.").split("{link}");
  const [agreeBefore, agreeAfter] = t("I agree to the {privacy}.").split("{privacy}");
  return (
    <main id="main" className={`${base.page} ${styles.page}`}>
      <section className={base.hero} aria-labelledby="dist-title">
        <div className={base.intro}>
          <h1 id="dist-title">{t("Become a distributor of The Base")}</h1>
          <p className={base.lead}>{t("Drink ingredients that cafés reorder, made in our own UAE factory. Up to 40% margin. Drink bases keep for 18 months and need no cold room.")}</p>
          <p className={styles.proof}>{t("Our bases are used in {pos}+ points of sale. We supply {countries} countries and have distributors in {dist} of them.", { pos: SITE_FACTS.pointsOfSale, countries: SITE_FACTS.countries, dist: SITE_FACTS.distributorCountries })} {t("12+ large chains in the Middle East built their menu with us")}.</p>
          <div className={base.acts}>
            <PageAnchor route={t.href("/distributors")} target="distributor-form" className={`${base.act} ${base.dark}`}>{t("Apply for distribution")}</PageAnchor>
            <a href={CALL} target="_blank" rel="noreferrer noopener" className={`${base.act} ${base.light}`}>{t("Book a call")}</a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
        <img src="/images/about/warehouse-1400.webp" srcSet="/images/about/warehouse-960.webp 960w, /images/about/warehouse-1400.webp 1400w, /images/about/warehouse-2048.webp 2048w"
          sizes="(max-width: 899px) 100vw, 56vw" width={1400} height={1050} alt={t("The Base cartons in our UAE warehouse")} fetchPriority="high" decoding="async" />
      </section>

      <section className={styles.people} aria-labelledby="dist-people">
        <div>
          <h2 id="dist-people">{t("An answer for everyone who has to agree")}</h2>
          <p>{t("A new supplier is rarely one person's decision. Send your colleagues the short version with the main terms.")}</p>
          <ShareBrief text={BRIEF.split("\n").map((row) => t(row)).join("\n")} words={lang === "en" ? undefined : { button: t("Send this to your team"), copied: t("Copied. Paste it in WhatsApp or email."), copy: t("Copy this text") }} />
        </div>
        <dl>{PEOPLE.map((item) => <div key={item.who}><dt>{t(item.who)}</dt><dd>{t(item.text)}</dd></div>)}</dl>
      </section>

      <section className={base.chains} aria-labelledby="dist-cafe">
        <div>
          <h2 id="dist-cafe">{t("One café is an order every month")}</h2>
          <p>{t("A drink base is used up cup by cup, so a café that puts it on the menu buys it again. Here is one matcha latte on one menu.")}</p>
        </div>
        <div className={base.sum}>
          <h3>{t("A café that sells {n} matcha lattes a day", { n: CUP_EXAMPLE.cupsADay })}</h3>
          <dl>
            <div><dt>{t("Pouches a month")}</dt><dd>{whole(CAFE.pouches)}</dd></div>
            <div><dt>{t("Cartons a month")}</dt><dd>{whole(CAFE.cartons)}</dd></div>
            <div><dt>{t("Cafés that fill a pallet a month")}</dt><dd>{CAFE.perPallet}</dd></div>
          </dl>
          <p>{t("{cups} cups from a 500 g pouch, 30 days a month.", { cups: CUP_EXAMPLE.cups })}</p>
        </div>
      </section>

      <section className={base.chains} aria-labelledby="dist-pallet">
        <div>
          <h2 id="dist-pallet">{t("You pay freight for cups, not for water")}</h2>
          <p>{t("A syrup is mostly sugar and water. Our pouch holds a dry base, and the café adds the milk or water itself. So one pallet carries more drinks.")}</p>
          <SiteLink href="/blog/powder-premix-vs-syrup-for-cafes" className={base.more}>{t("Powder or syrup: the comparison")}</SiteLink>
        </div>
        <div className={base.sum}>
          <h3>{t("One pallet of 500 g pouches")}</h3>
          <dl>
            <div><dt>{t("Cartons")}</dt><dd>{cartons}</dd></div>
            <div><dt>{t("Pouches")}</dt><dd>{whole(pouches)}</dd></div>
            <div><dt>{t("Weight with cartons")}</dt><dd>{t(`${whole(cartons * cartonKg)} kg`)}</dd></div>
            <div><dt>{t("Cups, if it is Matcha Classic")}</dt><dd>{whole(pouches * CUP_EXAMPLE.cups)}</dd></div>
          </dl>
          <p>{t("20 g of base for one cup.")}</p>
        </div>
      </section>

      <section className={styles.people} aria-labelledby="dist-help">
        <div>
          <h2 id="dist-help">{t("We help you sell, not only ship")}</h2>
          <p>{t("Most of the work starts after the first pallet lands. This is what your team gets.")}</p>
        </div>
        <dl>{HELP.map((item) => <div key={item.what}><dt>{t(item.what)}</dt><dd>{t(item.text)}</dd></div>)}</dl>
      </section>

      <section className={`${base.band} ${styles.steps}`} aria-labelledby="dist-steps">
        <h2 id="dist-steps">{t("Four steps to your first sale")}</h2>
        <ol className={base.path}>{STEPS.map((step) => <li key={step.title}><h3>{t(step.title)}</h3><p>{t(step.text)}</p></li>)}</ol>
      </section>

      <section className={`${base.made} ${styles.tiers}`} aria-labelledby="dist-tiers">
        <h2 id="dist-tiers">{t("Terms grow with your volume")}</h2>
        <div className={base.cards}>
          {TIERS.map((tier) => (
            <article key={tier.name}>
              <h3>{t(tier.name)}</h3>
              <p>{t(tier.entry)}</p>
              <ul>{tier.items.map((item) => <li key={item}>{t(item)}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className={`${base.made} ${styles.tiers} ${styles.fit}`} aria-labelledby="dist-fit">
        <h2 id="dist-fit">{t("Who it works for")}</h2>
        <div className={base.cards}>
          {FIT.map((card) => (
            <article key={card.title}>
              <h3>{t(card.title)}</h3>
              <ul>{card.items.map((item) => <li key={item}>{t(item)}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.lines} aria-labelledby="dist-lines">
        <h2 id="dist-lines">{t("Lines you can start with")}</h2>
        <ul>
          {LINES.map((line) => (
            <li key={line.slug}><SiteLink href={t.href(lineRoute(line.slug))}><Image src={`/images/pack-${line.slug}.webp`} alt={`${t(line.name)}, The Base`} aria-hidden width={400} height={540} sizes="(max-width: 599px) 44vw, 180px" /><span>{t(line.name)}</span></SiteLink></li>
          ))}
        </ul>
        <SiteLink href={t.href("/shop")} className={base.more}>{t(`See all ${SITE_FACTS.productLines} product lines`)}</SiteLink>
      </section>

      <section className={styles.apply} id="distributor-form" aria-labelledby="dist-form-title">
        <div>
          <h2 id="dist-form-title">{t("Tell us your market")}</h2>
          <p>{t("We reply within one business day with wholesale terms and documents.")}</p>
          <div className={styles.contact}>
            <Image src="/images/gaukhar-ismailova.webp" alt="Gaukhar Ismailova, The Base" aria-hidden width={72} height={72} />
            <p><strong>Gaukhar Ismailova</strong><span>{t("Business Developer")}</span><a href={`tel:${SITE_FACTS.phones.export.e164}`} dir="ltr">{SITE_FACTS.phones.export.label}</a></p>
          </div>
          <a href={SITE_FACTS.exportWhatsapp.href} target="_blank" rel="noopener noreferrer" className={base.more}>{t("Ask on WhatsApp")}</a>
          {/* The one place the marketing kit is offered: partners only. */}
          <p className={styles.kit}>{kitBefore}<a href={`mailto:${SITE_FACTS.email}?subject=Marketing%20kit`}>{t("Ask for the marketing kit")}</a>{kitAfter}</p>
        </div>

        <form id="form861442702" className="t-form js-form-proccess" data-success-url={lang === "en" ? "/thank-you-form" : undefined}>
          <input type="hidden" name="tildaspec-formname" value="Partner with Us" />
          <div className={`t-form__inputsbox ${styles.fields}`}>
            <ContactFields company="required" t={t} />
            <label className={styles.full}><span>{t("Country or territory")}</span><input name="country" type="text" autoComplete="country-name" required /></label>
            <details className={styles.full}>
              <summary>{t("Add details (optional)")}</summary>
              <fieldset>
                <legend>{t("Terms you are interested in")}</legend>
                {TIERS.map((tier) => <label key={tier.name}><input type="radio" name="product" value={tier.name} /><span>{t(tier.name)}</span></label>)}
              </fieldset>
              <label><span>{t("Lines and expected volume")}</span><textarea name="text" rows={4} placeholder={t("Which products, the channels you supply and the volume per month.")} /></label>
            </details>
            <input type="hidden" name="product" value="Distribution" />
            <label className={`${styles.consent} ${styles.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>{agreeBefore}<SiteLink href="/privacy" className="ds-link">{t("Privacy Policy")}</SiteLink>{agreeAfter}</span></label>
            <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.error} ${styles.full}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
            <button type="submit" className={`${base.act} ${base.dark} ${styles.full}`}>{t("Apply for distribution")}</button>
          </div>
          <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">{t("Thank you. We will reply within one business day.")}</div>
        </form>
      </section>

      <FaqAccordion id="dist-faq" items={FAQ.map(({ q, a }) => ({ q: t(q), a: t(a) }))} title={t("Questions")} />
    </main>
  );
}
