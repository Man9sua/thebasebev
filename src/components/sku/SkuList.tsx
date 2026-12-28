import { getProductPackshot } from "@/data/product-packshots";
import type { CSSProperties } from "react";
import { HomeAddToCart } from "@/components/home/HomeAddToCart";
import { ProductPackshot } from "@/components/product/ProductPackshot";
import { showsOneFlavour } from "@/data/product-packshots";
import { SiteLink } from "@/components/site/SiteLink";
import { formatInclVat } from "@/lib/shop-payment";
import { UaePrice } from "@/components/site/UaePrice";
import { skuPagesForLine, type SkuPage } from "@/lib/sku-pages";
import { LineExtras } from "./LineExtras";
import styles from "./SkuList.module.css";

const getPrice = (page: SkuPage) => <SiteLink href={page.path} className="ds-btn-secondary ds-btn-sm" aria-label={`Get the price of ${page.content.name}`}>Get price</SiteLink>;

// Every flavour of a line: pack, price and Add. Sits right under the line hero, the main
// place to buy. Unpriced flavours get "Get price" (quoted on WhatsApp from the SKU page).
export function SkuGrid({ line, name }: { line: string; name: string }) {
  const pages = skuPagesForLine(line);
  if (!pages.length) return null;
  return (
    <section id="flavours" className={styles.section} aria-labelledby={`sku-list-${line}`} style={{ "--tint": `var(--line-${line}-tint, var(--ds-cream))` } as CSSProperties}>
      <h2 id={`sku-list-${line}`} className={styles.title}>{name}: all flavours</h2>
      {line === "matcha" && (
        <p className={styles.note}>
          Matcha latte base: a powder with milk protein, 20&nbsp;g with 200&nbsp;ml milk, 25 cups from a 500&nbsp;g pouch.<br />
          Pure matcha, dosed by the barista: <SiteLink href="/matcha/matcha-pure-500g">Matcha Pure 500&nbsp;g</SiteLink> and the <SiteLink href="/pure-powders">Pure Powders tin</SiteLink>.
        </p>
      )}
      <ul className={styles.grid}>
        {pages.map((page) => (
          <li key={page.path} className={styles.card}>
            <SiteLink href={page.path} className={styles.cardLink}>
              {(page.gallery[0].src || (!showsOneFlavour(line) && getProductPackshot(line))) && <span className={styles.thumb} aria-hidden="true">
                {page.gallery[0].src
                  // eslint-disable-next-line @next/next/no-img-element -- the flavour's own pack front, 400 px
                  ? <img src={page.gallery[0].src.replace(/01\.webp$/, "01-400.webp")} srcSet={`${page.gallery[0].src.replace(/01\.webp$/, "01-400.webp")} 400w, ${page.gallery[0].src} 1200w`} sizes="(max-width: 599px) 46vw, 260px" alt={`${page.content.name} by The Base`} width={400} height={400} loading="lazy" decoding="async" className={styles.packPhoto} />
                  // The line's shot fills in for a flavour still waiting for its own,
                  // unless that shot is one flavour's pack: an empty tile beats a
                  // pouch whose name contradicts the one under it.
                  : showsOneFlavour(line) ? null
                  : <ProductPackshot slug={line} sizes="(max-width: 599px) 46vw, 260px" alt={`${page.content.name} by The Base`} />}
              </span>}
              <span className={styles.name}>{page.content.flavour}</span>
              <span className={styles.meta}>{page.content.pack}</span>
              <span className={styles.price}>{page.unitAmount === null ? "Price on request" : <UaePrice otherwise="Price on request">{formatInclVat(page.unitAmount)}</UaePrice>}</span>
            </SiteLink>
            {page.sellable
              ? <UaePrice otherwise={getPrice(page)}><HomeAddToCart line={line} flavour={page.content.flavour} name={page.content.name} sku={page.content.sku ?? page.content.id} source="line_flavours" /></UaePrice>
              : getPrice(page)}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Fallback for line pages without the shared hero: grid, then the lower blocks.
export function SkuList({ line, name }: { line: string; name: string }) {
  return (
    <>
      <SkuGrid line={line} name={name} />
      <LineExtras line={line} name={name} />
    </>
  );
}
