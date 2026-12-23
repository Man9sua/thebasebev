"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { useCart } from "@/components/cart/useCart";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { addCartItem, setCartItemQuantity } from "@/lib/cart-store";
import { CART_ADDED_EVENT } from "@/lib/cart-events";
import { trackAddToCart, trackEvent } from "@/lib/tracking";
import { SITE_FACTS } from "@/content/site-facts";
import styles from "./SkuPage.module.css";

type Pack = { label: string; href: string; current: boolean };

type Props = {
  line: string;
  flavour: string;
  name: string;
  sku: string | null;
  price: string | null;
  priceExcl: string | null;
  sellable: boolean;
  packs: Pack[];
  path: string;
};

// The WhatsApp message carries product, SKU, page and ad source, so sales sees where the lead came from.
function whatsAppText({ name, sku, path }: Props, quantity: number) {
  let source = "";
  try {
    const touch = getFirstTouchAttribution();
    const parts = [touch.utm_source, touch.utm_medium, touch.utm_campaign].filter(Boolean);
    if (parts.length) source = ` (source: ${parts.join(" / ")})`;
  } catch {
    source = "";
  }
  const code = sku ? `, SKU ${sku}` : "";
  const qty = quantity > 1 ? `, ${quantity} packs` : "";
  return `Hi, I'm interested in ${name}${code}${qty}. Page: https://thebasebev.com/ae${path}${source}`;
}

export function SkuBuyBox(props: Props) {
  const country = useCountryCode();
  const cart = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const inShop = country === "AE" && props.price !== null && props.sellable;
  // Straight to payment. A pack already in the cart is not bought twice, and
  // whatever else is there stays: the checkout lists the whole order.
  const buyNow = () => {
    const inCart = cart.items.find((item) => item.slug === props.line && item.flavor === props.flavour)?.quantity ?? 0;
    if (inCart < quantity) {
      if (inCart) setCartItemQuantity(props.line, props.flavour, quantity);
      else if (!addCartItem(props.line, props.flavour, quantity)) return;
      trackAddToCart({ line: props.line, flavour: props.flavour, name: props.name, quantity: quantity - inCart, source: "buy_now" });
    }
    router.push("/checkout?country=AE");
  };
  const ask = () => {
    trackEvent("whatsapp_click", { item_id: props.sku ?? `${props.line}/${props.flavour}`, page_path: props.path });
    window.open(`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(whatsAppText(props, quantity))}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={styles.buy}>
      <p className={props.price ? styles.price : styles.priceOnRequest}>
        {/* "Price coming soon" in the largest type on the page read as a refusal.
            Without a price the line is a plain note and the button does the asking. */}
        <strong>{props.price ?? "Price on request"}</strong>
        {props.priceExcl && <span className={styles.priceExcl}>{props.priceExcl}</span>}
      </p>
      <p className={styles.stock}>{props.sellable ? "Available to order in the UAE" : "Availability: on request"}</p>

      <div className={styles.field}>
        <span className={styles.fieldLabel}>Pack</span>
        <div className={styles.packs}>
          {props.packs.map((pack) => pack.current
            ? <span key={pack.href} className={`${styles.pack} ${styles.packCurrent}`} aria-current="true">{pack.label}</span>
            : <SiteLink key={pack.href} className={styles.pack} href={pack.href}>{pack.label}</SiteLink>)}
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.fieldLabel} id="sku-qty">Quantity</span>
        <div className={styles.qty} role="group" aria-labelledby="sku-qty">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
          <output aria-live="polite">{quantity}</output>
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(99, value + 1))}>+</button>
        </div>
      </div>

      <div className={styles.actions}>
        {inShop ? (
          <button
            type="button"
            className={styles.primary}
            disabled={!cart.ready}
            onClick={() => {
              const ok = addCartItem(props.line, props.flavour, quantity);
              setAdded(ok);
              if (ok) {
                trackAddToCart({ line: props.line, flavour: props.flavour, name: props.name, quantity, source: "sku_page" });
                window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug: props.line, flavor: props.flavour, name: props.name } }));
              }
            }}
          >
            {added ? "Added to cart" : "Add to cart"}
          </button>
        ) : (
          // One button, because "Get price" and "Ask on WhatsApp" both opened
          // WhatsApp with the same message and only made the choice look real.
          <button type="button" className={styles.primary} onClick={ask}>Get price on WhatsApp</button>
        )}
        {inShop && <button type="button" className={styles.secondary} disabled={!cart.ready} onClick={buyNow}>Buy now</button>}
        {inShop && <button type="button" className={styles.ask} onClick={ask}>Ask on WhatsApp</button>}
      </div>
      {added && (
        <p className={styles.added} role="status">
          <SiteLink href="/checkout?country=AE">Go to checkout</SiteLink>
        </p>
      )}
    </div>
  );
}
