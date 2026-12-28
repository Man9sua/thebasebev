import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { Money } from "@/components/shop/Money";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { PRODUCTS } from "@/data/products";
import { cupPrice } from "@/lib/cup-cost";
import { marketContacts } from "@/lib/market-contacts";
import { withVat } from "@/lib/shop-payment";
import { skuPagesForLine } from "@/lib/sku-pages";
import { UAE_DELIVERY_TERMS } from "@/lib/uae-terms";
import styles from "./Business.module.css";

// Every product with a price in the shop, by line: the pack, and the base for one cup where the
// product has a dose. The numbers are read from the products, so this page cannot drift from the shop.
function priceLines() {
  return PRODUCTS.flatMap((product) => {
    const rows = skuPagesForLine(product.slug).filter((sku) => sku.sellable && sku.unitAmount !== null).map((sku) => {
      const pack = withVat(sku.unitAmount ?? 0);
      const cups = Number.parseInt(sku.content.numbers.cupsPerPack ?? "", 10) || null;
      return { name: sku.content.name, href: sku.path, pack, yield: sku.content.numbers.cupsPerPack ?? null, perCup: cups ? cupPrice(sku.unitAmount ?? 0, cups) : null };
    });
    return rows.length ? [{ slug: product.slug, name: product.name, route: product.route, rows }] : [];
  });
}

const PRICE_COUNT = priceLines().reduce((sum, line) => sum + line.rows.length, 0);

/** market: a country with its own distributor. UAE prices are not its prices, so it gets the way to ask instead of the table. */
export function PricesPage({ market = null }: { market?: string | null }) {
  const lines = priceLines();
  if (market) {
    const local = marketContacts(market);
    return (
      <main id="main" className={`${base.page} ${shared.page} ${styles.downloads}`}>
        <section className={styles.top} aria-labelledby="pr-title">
          <h1 id="pr-title">Prices in {local.country}</h1>
          <p>The price list on this site is for the UAE. In {local.country} the price comes from our distributor{local.company ? `, ${local.company}` : ""}.</p>
          <a href={local.whatsapp.href} target="_blank" rel="noopener noreferrer" className={`${base.act} ${base.dark}`} data-track="whatsapp">Ask for the price on WhatsApp</a>
        </section>
      </main>
    );
  }
  return (
    <main id="main" className={`${base.page} ${shared.page} ${styles.downloads}`}>
      <section className={styles.top} aria-labelledby="pr-title">
        <h1 id="pr-title">Price list for cafés in the UAE</h1>
        <p>{PRICE_COUNT} products you can order today: the price of a pack, incl. VAT, and the cost of the base for one cup, ex VAT first. {UAE_DELIVERY_TERMS}. {SITE_FACTS.minimumOrder}.</p>
      </section>
      <nav className={`${styles.jump} ${styles.priceJump}`} aria-label="Product lines">
        {lines.map((line) => <a key={line.slug} href={`#pr-${line.slug}`}>{line.name}</a>)}
      </nav>

      {lines.map((line) => (
        <section key={line.slug} id={`pr-${line.slug}`} className={`${shared.section} ${styles.prices}`} aria-labelledby={`pr-${line.slug}-title`}>
          <div className={shared.head}><h2 id={`pr-${line.slug}-title`}><SiteLink href={line.route}>{line.name}</SiteLink></h2></div>
          <div className={shared.table}>
            <table>
              <thead><tr><th scope="col">Product</th><th scope="col">Pack, incl. VAT</th><th scope="col">From one pack</th><th scope="col">One cup costs you, ex VAT</th></tr></thead>
              <tbody>
                {line.rows.map((row) => (
                  <tr key={row.href}>
                    <th scope="row"><SiteLink href={row.href} className="ds-link">{row.name}</SiteLink></th>
                    <td data-label="Pack, incl. VAT"><Money minor={row.pack} /></td>
                    <td data-label="From one pack">{row.yield ?? "See the product page"}</td>
                    <td data-label="One cup costs you, ex VAT">{row.perCup ? <><Money minor={row.perCup.exVat} /> <span className={styles.vat}>(<Money minor={row.perCup.inclVat} /> incl. VAT)</span></> : "See the product page"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="pr-more">
        <div className={shared.proof}>
          <h2 id="pr-more">Buying a box, a pallet or for several outlets?</h2>
          <p>Send us the products and the volume. We reply with the wholesale price within one business day.</p>
          <SiteLink href="/contacts?type=order" className={base.more}>Ask for a wholesale price</SiteLink>
          <SiteLink href="/quick-order" className={base.more}>Order from one page</SiteLink>
          <SiteLink href="/resources/tools" className={base.more}>Count the full cost of a cup with milk and cup</SiteLink>
        </div>
      </section>
    </main>
  );
}
