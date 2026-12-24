"use client";

import { useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useCart } from "@/components/cart/useCart";
import { addCartItem } from "@/lib/cart-store";
import { formatInclVat, getShopUnitAmount } from "@/lib/shop-payment";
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

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };
function track(event: string, data: Record<string, unknown>) {
  const target = window as DataLayerWindow;
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, ...data });
}

// source "recipe" is used on recipe pages: the message names the recipe and clicks are tracked for GA4.
export function BlogProductCard({ product, article, source = "article", recipeSlug }: { product: BlogProductCardData; article: string; source?: "article" | "recipe"; recipeSlug?: string }) {
  const country = useCountryCode();
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const unitAmount = country === "AE" ? getShopUnitAmount(product.slug, undefined, product.flavor) : null;
  const inShop = unitAmount !== null;
  const ask = whatsAppHref(source === "recipe"
    ? `Hi, I'm interested in ${product.name}, ${product.pack} for the recipe ${article}`
    : `Hi, I'm interested in ${product.name}, ${product.pack} from your article ${article}`);
  const onProduct = () => { if (source === "recipe") track("recipe_product_click", { recipe_slug: recipeSlug, product_slug: product.route }); };
  const onWhatsApp = () => { if (source === "recipe") track("whatsapp_click", { source: "recipe", recipe_slug: recipeSlug, product_slug: product.route }); };

  return (
    <article className={styles.productCard} data-blog-product={`${product.slug}/${product.flavor}`}>
      <SiteLink href={product.route} className={styles.productImage} aria-label={product.name} onClick={onProduct}>
        {/* eslint-disable-next-line @next/next/no-img-element -- pack shots ship their own srcSet */}
        <img src={product.image.src} srcSet={product.image.srcSet} sizes="7rem" alt={product.image.alt} width={560} height={560} loading="lazy" />
      </SiteLink>
      <div className={styles.productCopy}>
        <h3 className={styles.productName}>
          <SiteLink href={product.route} onClick={onProduct}>{product.name}</SiteLink>
        </h3>
        <p className={styles.productPack}>{inShop ? <strong>{formatInclVat(unitAmount)}</strong> : product.pack}</p>
        <p className={styles.productLine}>{product.line}</p>
        <div className={styles.productActions}>
          {inShop ? (
            <button
              type="button"
              className={styles.productPrimary}
              disabled={!cart.ready}
              onClick={() => { onProduct(); setAdded(addCartItem(product.slug, product.flavor, 1)); }}
            >
              {added ? "Added to cart" : "Add to cart"}
            </button>
          ) : (
            <a className={styles.productPrimary} href={ask} target="_blank" rel="noreferrer noopener" onClick={onWhatsApp} data-track-self={source === "recipe" ? "1" : undefined}>
              Get price
            </a>
          )}
          <a className={styles.productSecondary} href={ask} target="_blank" rel="noreferrer noopener" onClick={onWhatsApp} data-track-self={source === "recipe" ? "1" : undefined}>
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

