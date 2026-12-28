import base from "@/components/about/AboutPage.module.css";
import { MenuBrief } from "@/components/private-label/MenuBrief";
import { briefText } from "@/components/private-label/client-text";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { OBJECTIONS } from "@/content/objections";
import { FaqAccordion } from "@/components/site/FaqAccordion";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { getProduct } from "@/data/products";
import { translator } from "@/i18n/translate";
import { cupPrice, cupPriceLabel } from "@/lib/cup-cost";
import { withoutUaePrices } from "@/lib/uae-prices";
import { formatInclVat } from "@/lib/shop-payment";
import { skuPagesForLine } from "@/lib/sku-pages";
import styles from "./Business.module.css";
import type { Segment } from "./segments";

/** The numbers of a line for the table: its first product on sale, with the dose and the price from the product itself. */
function lineRow(line: string, sku?: string) {
  const page = skuPagesForLine(line).find((item) => item.sellable && item.unitAmount !== null && (!sku || item.path.endsWith(`/${sku}`)));
  const product = getProduct(line);
  if (!page || !product) return null;
  const cups = Number.parseInt(page.content.numbers.cupsPerPack ?? "", 10) || null;
  return {
    name: product.name,
    href: sku ? page.path : product.route,
    example: page.content.name,
    // The pack says Cold Foam; the dose in the product data still calls it a topping base.
    dose: page.content.numbers.dose?.replace("topping base", "cold foam base"),
    cups: page.content.numbers.cupsPerPack,
    pack: formatInclVat(page.unitAmount ?? 0),
    perCup: cups ? cupPriceLabel(cupPrice(page.unitAmount ?? 0, cups)) : null,
  };
}

// Doses are the ones on each line page. No prices here: the price list and the menu builder show them.
const SWAPS = [
  { now: "Bottles of flavoured syrup", line: "Sugar Syrup powder", href: "/sugar-syrup", dose: "5 g into the coffee or the milk pitcher" },
  { now: "Lemonade syrup cooked in the kitchen", line: "Cordial", href: "/cordial", dose: "15 g and 150 ml sparkling water" },
  { now: "Iced tea brewed in batches", line: "Iced Tea", href: "/iced-tea", dose: "20 g and 150 ml cold water" },
  { now: "Ice cream for milkshakes", line: "Milkshake", href: "/milkshake", dose: "30 g, 200 ml milk and 100 g ice" },
  { now: "Fresh cream for foam", line: "Cold Foam", href: "/cold-foam", dose: "50 g and 250 ml cold milk make 6 servings" },
] as const;

/** market: a country with its own distributor. Its page keeps doses and pack sizes and leaves out UAE prices and UAE delivery. */
export function SegmentPage({ segment: data, market = null }: { segment: Segment; market?: string | null }) {
  const segment = market ? withoutUaePrices(data) : data;
  const id = (name: string) => `${segment.id}-${name}`;
  const rows = segment.lines.flatMap((item) => { const row = lineRow(item.line, item.sku); return row ? [{ ...row, use: item.use, ...(market ? { pack: null, perCup: null } : {}) }] : []; });
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={base.hero} aria-labelledby={id("title")}>
        <div className={base.intro}>
          <h1 id={id("title")}>{segment.h1}</h1>
          <p className={base.lead}>{segment.lead}</p>
          <div className={base.acts}>
            <SiteLink href="/request-samples" className={`${base.act} ${base.dark}`} data-location={`${segment.id}_hero`}>Get free samples</SiteLink>
            <PageAnchor route={segment.route} target="brief" className={`${base.act} ${base.light}`}>{segment.briefTitle ?? "Tell us about your menu"}</PageAnchor>
          </div>
        </div>
        <picture>
          <source media="(max-width: 899px)" srcSet={`/images/hero/${segment.image}-phone-720.webp 720w, /images/hero/${segment.image}-phone.webp 1000w`} sizes="100vw" width={1000} height={1000} />
          <img src={`/images/hero/${segment.image}.webp`} alt={segment.imageAlt} width={2400} height={1350} fetchPriority="high" decoding="async" />
        </picture>
      </section>

      <section className={shared.section} aria-labelledby={id("problems")}>
        <div className={shared.head}><h2 id={id("problems")}>{segment.problemsTitle}</h2></div>
        <div className={shared.table}>
          <table>
            <thead><tr><th scope="col">The question</th><th scope="col">What we do</th><th scope="col">What you can check</th></tr></thead>
            <tbody>{segment.problems.map((row) => <tr key={row.title}><th scope="row" className={styles.problem}>{row.title}</th><td>{row.answer}</td><td className={styles.check}>{row.proof}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className={shared.section} aria-labelledby={id("lines")}>
        <div className={shared.head}>
          <h2 id={id("lines")}>{segment.linesTitle}</h2>
          <p>{segment.linesNote}</p>
        </div>
        <div className={shared.table}>
          <table className={styles.compare}>
            <thead><tr><th scope="col">Line</th><th scope="col">Where it goes</th><th scope="col">One serving</th><th scope="col">Pack</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.href}>
                  <th scope="row"><SiteLink href={row.href} className="ds-link">{row.name}</SiteLink></th>
                  <td data-label="Where it goes">{row.use}</td>
                  <td data-label="One serving">{row.dose}{row.perCup && <>. Base for one serving: {row.perCup}</>}</td>
                  <td data-label="Pack">{row.example}{row.pack && <>, {row.pack}</>}{row.cups && <>, {row.cups}</>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SiteLink href="/shop" className={base.more}>See all lines in the shop</SiteLink>
      </section>

      <section className={`${base.band} ${shared.steps}`} data-wave aria-labelledby={id("start")}>
        <h2 id={id("start")}>{segment.startTitle}</h2>
        <ol className={`${base.path} ${styles.four}`}>{segment.start.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section className={shared.section} aria-labelledby={id("proof")}>
        <div className={shared.proof}>
          <h2 id={id("proof")}>{segment.proofTitle}</h2>
          <p>{segment.proofText}</p>
          <SiteLink href="/showroom" className={base.more}>Book a tasting in Dubai</SiteLink>
          {segment.outside && <a href={segment.outside.href} target="_blank" rel="noopener noreferrer" className={base.more}>{segment.outside.label}</a>}
        </div>
      </section>

      <section className={shared.section} aria-labelledby={id("files")}>
        <div className={shared.head}><h2 id={id("files")}>Ready to use today</h2></div>
        <div className={`${base.cards} ${styles.files}`}>
          {segment.cards.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <ul className={`${shared.ticks} ${styles.team}`}>{item.gets.map((text) => <li key={text}>{text}</li>)}</ul>
              <SiteLink href={item.link.href} className={base.more}>{item.link.label}</SiteLink>
            </article>
          ))}
        </div>
      </section>

      <section className={`${shared.section} ${shared.apply}`} id="brief" aria-labelledby={id("brief")}>
        <div className={shared.head}>
          <h2 id={id("brief")}>{segment.briefTitle ?? "Tell us about your menu"}</h2>
          <p>A few lines are enough. We will ask for the details ourselves.</p>
          <a href={SITE_FACTS.whatsapp.href} target="_blank" rel="noopener noreferrer" className={base.more} data-track="whatsapp">Or send your menu on WhatsApp</a>
        </div>
        <MenuBrief text={briefText(translator("en"))} />
      </section>

      {segment.swaps && (
        <section className={shared.section} aria-labelledby={id("swaps")}>
          <div className={shared.head}><h2 id={id("swaps")}>What a base replaces on your bar</h2><p>When a syrup gets dearer or a supplier runs out, these are the swaps cafés make first.</p></div>
          <div className={shared.table}>
            <table>
              <thead><tr><th scope="col">On the bar now</th><th scope="col">Replace with</th><th scope="col">One serving</th></tr></thead>
              <tbody>{SWAPS.map((swap) => <tr key={swap.now}><th scope="row">{swap.now}</th><td><SiteLink href={swap.href}>{swap.line}</SiteLink></td><td>{swap.dose}</td></tr>)}</tbody>
            </table>
          </div>
          <SiteLink href="/solutions" className={base.more}>More tasks: no espresso machine, less sugar, plant milk</SiteLink>
        </section>
      )}
      {segment.doubts && <FaqAccordion id={id("doubts")} items={OBJECTIONS} title="Questions before you start" schema={false} tone="white" />}
      <FaqAccordion id={id("faq")} items={[...segment.faq]} title="Before you write" schemaAlso={segment.doubts ? OBJECTIONS : undefined} />
    </main>
  );
}
