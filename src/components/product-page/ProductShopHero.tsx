"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useCart } from "@/components/cart/useCart";
import { ProductPackshot } from "@/components/product/ProductPackshot";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { getShopProduct, SHOP_MAX_QUANTITY } from "@/data/shop";
import { addCartItem } from "@/lib/cart-store";
import { formatShopMoney, getShopPackLabel, getShopStartingPriceLabel, getShopUnitAmount, withVat } from "@/lib/shop-payment";
import { SITE_FACTS } from "@/content/site-facts";
import { LINE_HERO } from "@/data/line-hero";
import { WhatsAppIcon } from "@/components/site/Icons";
import styles from "./ProductShopHero.module.css";

// Open on the lowest-priced flavour, so the first price a visitor sees matches
// the "From" price on the home page and the AggregateOffer.lowPrice in JSON-LD.
function cheapestFlavor(slug: string, flavors: readonly string[]) {
  let best = flavors[0] ?? "";
  let bestAmount = Number.POSITIVE_INFINITY;
  for (const flavor of flavors) {
    const amount = getShopUnitAmount(slug, undefined, flavor);
    if (amount !== null && amount < bestAmount) {
      best = flavor;
      bestAmount = amount;
    }
  }
  return best;
}

export function ProductShopHero({ slug, title, lead, specification }: {
  slug: string;
  title: ReactNode;
  lead: ReactNode;
  specification?: string;
}) {
  const product = getShopProduct(slug);
  const country = useCountryCode();
  const cart = useCart();
  const [flavor, setFlavor] = useState(() => (product ? cheapestFlavor(slug, product.flavors) : ""));
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{ added: boolean } | null>(null);
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedbackVisible(false), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);
  if (!product) return null;
  const hero = LINE_HERO[slug];
  const startingPrice = getShopStartingPriceLabel(slug);
  const fromPrice = startingPrice === "-" ? null : startingPrice;
  const whatsapp = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I have a question about ${product.name}.\nhttps://thebasebev.com/ae${product.route}?utm_source=whatsapp&utm_medium=line_hero`)}`;
  const amount = getShopUnitAmount(slug, undefined, flavor);
  const purchasable = country === "AE" && amount !== null;
  const pack = getShopPackLabel(slug, flavor) ?? product.format;

  function add() {
    if (!cart.ready || !product) return;
    setFeedback({ added: addCartItem(slug, flavor, quantity) });
    setFeedbackVisible(true);
  }

  return (
    <section className={styles.hero} aria-labelledby="product-title" data-product-shop-hero={slug}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
        <SiteLink href="/">Home</SiteLink><span aria-hidden="true">/</span>
        <SiteLink href="/shop">Products</SiteLink><span aria-hidden="true">/</span>
        <SiteLink href={product.route} aria-current="page">{product.name}</SiteLink>
      </nav>
      <div className={`${styles.mainPhoto} ${hero?.photo ? styles.drinkPhoto : ""}`}>
        {hero?.photo
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized drink cutout (unoptimized export)
          ? <img src={hero.photo} alt={`${product.name} drink`} fetchPriority="high" decoding="async" />
          : <ProductPackshot slug={slug} sizes="(max-width: 767px) min(76vw, 350px), (max-width: 1440px) 32vw, 500px" eager />}
      </div>
      <div className={styles.copy}>
        <h1 className={`${styles.name} ${hero ? styles.keywordName : ""}`} id="product-title">{hero?.h1 ?? title}</h1>
        <p className={styles.lead}>{lead}</p>
        {hero && <ul className={styles.heroBenefits}>{hero.benefits.map((item) => <li key={item}>{item}</li>)}</ul>}
        {fromPrice && <p className={styles.fromPrice}>{fromPrice}</p>}
        {product.flavors.length > 0 && <label className={styles.flavorSelect}>
          <span>Flavour</span>
          <select value={flavor} onChange={(event) => { setFlavor(event.target.value); setFeedbackVisible(false); }}>
            {product.flavors.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>}
        <div className={styles.pack}><span>Pack</span><strong>{pack}</strong></div>
        <div className={styles.price}>{purchasable ? <>{formatShopMoney(withVat(amount))} incl. VAT<small style={{ display: "block", fontWeight: 400, fontSize: "0.875rem", opacity: 0.7 }}>{formatShopMoney(amount)} excl. VAT</small></> : "-"}</div>
        <div className={styles.actions}>
          {purchasable && <div className={styles.purchase}>
            <div className={styles.quantity} role="group" aria-label={`${product.name} quantity`}>
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
              <QuantityInput label={`${product.name} quantity`} value={quantity} min={1} onChange={setQuantity} />
              <button type="button" aria-label="Increase quantity" disabled={quantity >= SHOP_MAX_QUANTITY} onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button className={`${styles.add} ds-btn-primary`} type="button" data-cart-add disabled={!cart.ready} onClick={add}>Add to cart</button>
          </div>}
          <div className={styles.status} data-visible={feedbackVisible} role="status" aria-live="polite" aria-atomic="true">
            <div className={styles.statusClip} aria-hidden={!feedbackVisible}>
              <div className={`${styles.notice} ${feedback?.added ? styles.success : styles.error}`}>
                {feedback?.added && <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>}
                {feedback && (feedback.added ? "Doypack added to cart successfully" : "Your cart is full. Review it before adding another flavour.")}
              </div>
            </div>
          </div>
          <a href={whatsapp} className={`${styles.whatsappButton} ds-btn-secondary`} target="_blank" rel="noopener noreferrer" data-location="line_hero"><WhatsAppIcon /> Ask on WhatsApp</a>
          <nav className={styles.textLinks} aria-label="More options">
            <a href="#flavours" className="ds-link">All flavours</a>
            <SiteLink href="/rnd#rnd-form" className="ds-link">My own flavour</SiteLink>
            <SiteLink href="/contacts?type=order" className="ds-link">Get wholesale quote</SiteLink>
            {country === "AE" && <SiteLink href="/showroom" className="ds-link">Book a tasting</SiteLink>}
          </nav>
        </div>
        {specification && <a className={styles.specification} href={specification} download>Download spec sheet (PDF)</a>}
        {country === "AE" && <ul className={styles.benefits}>
          <li>Weekday orders delivered the next day</li><li>Free delivery on product orders from AED 500</li>
        </ul>}
      </div>
    </section>
  );
}
