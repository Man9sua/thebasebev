"use client";

import { useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useCart } from "@/components/cart/useCart";
import { addCartItem } from "@/lib/cart-store";
import { getShopUnitAmount } from "@/lib/shop-payment";
import { whatsAppHref } from "./blog-contact";
import styles from "./BlogArticlePage.module.css";

export type BlogProductCardData = {
  slug: string;
  flavor: string;
  name: string;
  pack: string;
  line: string;
  route: string;
  image: { src: string; srcSet?: string; alt: string };
};

export function BlogProductCard({ product, article }: { product: BlogProductCardData; article: string }) {
  const country = useCountryCode();
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const inShop = country === "AE" && getShopUnitAmount(product.slug, undefined, product.flavor) !== null;
  const ask = whatsAppHref(`Hi, I'm interested in ${product.name}, ${product.pack} from your article ${article}`);

  return (
    <article className={styles.productCard} data-blog-product={`${product.slug}/${product.flavor}`}>
      <SiteLink href={product.route} className={styles.productImage} aria-label={product.name}>
        {/* eslint-disable-next-line @next/next/no-img-element -- pack shots ship their own srcSet */}
        <img src={product.image.src} srcSet={product.image.srcSet} sizes="7rem" alt={product.image.alt} width={560} height={560} loading="lazy" />
      </SiteLink>
      <div className={styles.productCopy}>
        <h3 className={styles.productName}>
          <SiteLink href={product.route}>{product.name}</SiteLink>
        </h3>
        <p className={styles.productPack}>{product.pack}</p>
        <p className={styles.productLine}>{product.line}</p>
        <div className={styles.productActions}>
          {inShop ? (
            <button
              type="button"
              className={styles.productPrimary}
              disabled={!cart.ready}
              onClick={() => setAdded(addCartItem(product.slug, product.flavor, 1))}
            >
              {added ? "Added to cart" : "Add to cart"}
            </button>
          ) : (
            <a className={styles.productPrimary} href={ask} target="_blank" rel="noreferrer noopener">
              Get price
            </a>
          )}
          <a className={styles.productSecondary} href={ask} target="_blank" rel="noreferrer noopener">
            Ask on WhatsApp
          </a>
        </div>
        {added && (
          <p className={styles.productAdded} role="status">
            <SiteLink href="/checkout?country=AE">Go to checkout</SiteLink>
          </p>
        )}
      </div>
    </article>
  );
}

