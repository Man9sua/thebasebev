import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { getShopStartingPriceLabel } from "@/lib/shop-payment";
import { SiteLink } from "@/components/site/SiteLink";
import { BESTSELLER_SLUGS } from "@/data/products";
import { SHOP_PRODUCTS, getShopProduct, type ShopProduct } from "@/data/shop";
import styles from "./HomeBestsellers.module.css";

const PRODUCTS = BESTSELLER_SLUGS.map((slug) => getShopProduct(slug)).filter(
  (product): product is ShopProduct => Boolean(product),
);

export function HomeBestsellers() {
  return (
    <section id="bestsellers" className={styles.section} aria-labelledby="bestsellers-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="bestsellers-title" className={styles.title}>
            Bestsellers
          </h2>
          <SiteLink href="/shop" className={styles.all}>
            All {SHOP_PRODUCTS.length} categories
          </SiteLink>
        </div>

        <div className={styles.grid}>
          {PRODUCTS.map((product) => (
            <article key={product.slug} className={styles.card} data-bestseller={product.slug}>
              <SiteLink
                href={product.route}
                className={styles.tile}
                style={{ backgroundColor: product.backgroundColor }}
                aria-label={`View ${product.name}`}
                tabIndex={-1}
              >
                <ShopPackImage product={product} sizes="(max-width: 719px) 46vw, (max-width: 1100px) 30vw, 300px" />
              </SiteLink>
              <div className={styles.copy}>
                <h3 className={styles.name}>
                  <SiteLink href={product.route}>{product.name}</SiteLink>
                </h3>
                <span className={styles.price}>{getShopStartingPriceLabel(product.slug)}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
