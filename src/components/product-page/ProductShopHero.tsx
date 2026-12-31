"use client";

import type { CSSProperties, ReactNode } from "react";
import { ProductPackshot } from "@/components/product/ProductPackshot";
import { getProductPackshot } from "@/data/product-packshots";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { getShopProduct } from "@/data/shop";
import { getShopStartingPriceLabel } from "@/lib/shop-payment";
import { LINE_HERO } from "@/data/line-hero";
import { hasLocalDistributor, marketContacts } from "@/lib/market-contacts";
import { saudiLine } from "@/data/saudi-search";
import { Calendar, Mail, WhatsAppIcon } from "@/components/site/Icons";
import styles from "./ProductShopHero.module.css";
import { UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

export function ProductShopHero({ slug, title, lead, specification, scene }: {
  slug: string;
  title: ReactNode;
  lead: ReactNode;
  specification?: string;
  /** A campaign photo instead of the pack on a line colour. */
  scene?: { src: string; srcSet?: string; alt: string };
}) {
  const product = getShopProduct(slug);
  const country = useCountryCode();
  if (!product) return null;
  const hero = LINE_HERO[slug];
  // A line with no photo at all yet: the copy takes the full width instead of an empty grey box.
  const noPhoto = !scene && !hero?.photo && !getProductPackshot(slug);
  const startingPrice = getShopStartingPriceLabel(slug);
  const fromPrice = startingPrice === "-" || hasLocalDistributor(country) ? null : startingPrice;
  const saudi = saudiLine(country, slug);
  const whatsapp = `${marketContacts(country).whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I have a question about ${product.name}.\nhttps://thebasebev.com/${country.toLowerCase()}${product.route}?utm_source=whatsapp&utm_medium=line_hero`)}`;

  return (
    <section className={`${styles.hero} ${scene ? styles.sceneHero : ""} ${noPhoto ? styles.noPhoto : ""}`} aria-labelledby="product-title" data-product-shop-hero={slug}
      style={{ "--line": `var(--line-${slug})`, "--line-ink": `var(--line-${slug}-ink, var(--ds-ink))` } as CSSProperties}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <SiteLink href="/">Home</SiteLink><span aria-hidden="true">›</span>
        <SiteLink href="/shop">Products</SiteLink><span aria-hidden="true">›</span>
        <SiteLink href={product.route} aria-current="page">{product.name}</SiteLink>
      </nav>
      {!noPhoto && <div className={`${styles.mainPhoto} ${scene ? styles.scenePhoto : hero?.photo ? styles.drinkPhoto : ""}`}>
        {scene
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized campaign photo
          ? <img src={scene.src} srcSet={scene.srcSet} sizes="(max-width: 767px) 92vw, 46vw" alt={scene.alt} width={960} height={1200} fetchPriority="high" decoding="async" />
          : hero?.photo
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized drink cutout (unoptimized export)
          ? <img src={hero.photo} alt={`${product.name} drink`} fetchPriority="high" decoding="async" />
          : <ProductPackshot slug={slug} sizes="(max-width: 767px) min(76vw, 350px), (max-width: 1440px) 32vw, 500px" eager />}
      </div>}
      <div className={styles.copy}>
        <h1 className={`${styles.name} ${hero ? styles.keywordName : ""}`} id="product-title">{saudi?.h1 ?? hero?.h1 ?? title}</h1>
        <p className={styles.lead}>{saudi?.intro || lead}</p>
        {hero && <ul className={styles.heroBenefits}>{hero.benefits.map((item) => <li key={item}>{item}</li>)}</ul>}
        {fromPrice && <p className={styles.fromPrice}>{fromPrice}</p>}
        <div className={styles.actions}>
          {/* Flavours are chosen in the "All flavours" grid below; each opens its product page with Add to cart. */}
          <SiteLink href={`${product.route}#flavours`} className={`${styles.add} ds-btn-primary`}>Choose a flavour</SiteLink>
          <a href={whatsapp} className={`${styles.whatsappButton} ds-btn-secondary`} target="_blank" rel="noopener noreferrer" data-location="line_hero"><WhatsAppIcon /> Ask on WhatsApp</a>
          <nav className={styles.textLinks} aria-label="More options">
            {/* At Home has its own wholesale block with the shelf price and margin; other lines go to the order form. */}
            <SiteLink href={slug === "at-home" ? "#wholesale" : "/contacts?type=order"} className="ds-link" data-thumb><Mail size={18} /> Get wholesale quote</SiteLink>
            {country === "AE" && <SiteLink href="/showroom" className="ds-link" data-thumb><Calendar size={18} /> Book a tasting</SiteLink>}
          </nav>
        </div>
        {specification && <a className={styles.specification} href={specification} download>Download spec sheet (PDF)</a>}
        {country === "AE" && <ul className={styles.benefits}>
          <li>Weekday orders delivered the next day</li><li>Free delivery on product orders from {UAE_FREE_DELIVERY_FROM_LABEL}</li>
        </ul>}
      </div>
    </section>
  );
}
