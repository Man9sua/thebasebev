import { UaePrice } from "@/components/site/UaePrice";
import { ProductPackshot } from "@/components/product/ProductPackshot";
import { SiteLink } from "@/components/site/SiteLink";
import { getProductPackshot } from "@/data/product-packshots";
import { PRODUCTS } from "@/data/products";
import { HIDDEN_LINES, LINE_GROUPS } from "@/lib/line-order";
import { getShopStartingPriceLabel } from "@/lib/shop-payment";
import { skuPagesForLine } from "@/lib/sku-pages";
import { ReadAlso } from "@/components/resources/ReadAlso";
import styles from "./LineExtras.module.css";

// Shared lower blocks of every line page: custom flavour, four more lines, then the newest articles.

function related(line: string) {
  const group = LINE_GROUPS.find((items) => items.includes(line)) ?? [];
  const others = [...group.filter((slug) => slug !== line), ...LINE_GROUPS.flat().filter((slug) => !group.includes(slug))];
  return others.filter((slug) => !HIDDEN_LINES.has(slug)).slice(0, 4).flatMap((slug) => PRODUCTS.filter((product) => product.slug === slug));
}

export function LineExtras({ line, name, customFlavour = true }: { line: string; name: string; customFlavour?: boolean }) {
  return (
    <div className={styles.wrap}>
      {customFlavour && <section className={`${styles.section} ${styles.custom}`} aria-labelledby={`custom-${line}`}>
        <div>
          <h2 id={`custom-${line}`} className={styles.title}>Need your own {name.toLowerCase()} flavour?</h2>
          <p>Our lab develops a custom flavour for your menu or your brand, then our factory makes it. Production from 15 days after you approve the sample, minimum order from 300 doypacks per flavour, about 150 kg in 500 g packs.</p>
        </div>
        <SiteLink href="/rnd#rnd-form" className="ds-btn-primary">Develop a drink with our lab</SiteLink>
      </section>}

      <section className={`${styles.section} ${styles.menu}`} aria-labelledby={`related-${line}`}>
        <h2 id={`related-${line}`} className={styles.title}>More for your menu</h2>
        <ul className={styles.related}>
          {related(line).map((product) => {
            const price = getShopStartingPriceLabel(product.slug);
            const front = skuPagesForLine(product.slug)[0]?.gallery[0].src?.replace(/01\.webp$/, "01-400.webp");
            return (
              <li key={product.slug}>
                <SiteLink href={product.route}>
                  {getProductPackshot(product.slug)
                    ? <ProductPackshot slug={product.slug} sizes="(max-width: 767px) 44vw, 270px" alt={`${product.name} by The Base`} />
                    // eslint-disable-next-line @next/next/no-img-element -- pre-sized front photo of the line's first flavour
                    : front && <img src={front} alt={`${product.name} by The Base`} width={400} height={400} loading="lazy" decoding="async" />}
                  <h3>{product.name}</h3>
                  <span>{price === "-" ? "Get price" : <UaePrice otherwise="Get price">{price}</UaePrice>}</span>
                </SiteLink>
              </li>
            );
          })}
        </ul>
      </section>

      <div className={styles.section}><ReadAlso line={line} title={`Read next about ${name.toLowerCase()}`} flush /></div>
    </div>
  );
}
