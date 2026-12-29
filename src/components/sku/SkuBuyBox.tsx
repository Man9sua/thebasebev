"use client";

import { useEffect, useRef, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { AmountTotal, PackAmounts, palletMessage } from "@/components/product/PackAmounts";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { isPallet } from "@/lib/carton";
import { SHOP_MAX_QUANTITY } from "@/lib/shop-limits";
import { addCartItem } from "@/lib/cart-store";
import { CART_ADDED_EVENT } from "@/lib/cart-events";
import { trackAddToCart, trackEvent } from "@/lib/tracking";
import { marketContacts } from "@/lib/market-contacts";
import styles from "./SkuPage.module.css";

type Pack = { label: string; href: string; current: boolean };

type Props = {
  line: string;
  flavour: string;
  name: string;
  sku: string | null;
  price: string | null;
  priceExcl: string | null;
  /** One cup, e.g. "AED 1.78 a cup ex VAT, 25 cups in a pack"; the figure a café compares. */
  cup?: string | null;
  sellable: boolean;
  packs: Pack[];
  path: string;
};

// The WhatsApp message carries product, SKU, page and ad source, so sales sees where the lead came from.
function whatsAppText({ name, sku, path }: Props, quantity: number, country: string) {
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
  return `Hi, I'm interested in ${name}${code}${qty}. Page: https://thebasebev.com/${country.toLowerCase()}${path}${source}`;
}

export function SkuBuyBox(props: Props) {
  const country = useCountryCode();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const inShop = country === "AE" && props.price !== null && props.sellable;
  // The desk that answers this country: ours in Dubai, the export desk, or the local distributor.
  const desk = marketContacts(country);
  const pallet = isPallet(props.line, quantity);
  // Mobile First: once the buy buttons scroll away, the same action stays under the thumb.
  const actions = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const node = actions.current;
    if (!node) return;
    // A scroll check, not an IntersectionObserver: a fast fling from below the fold to above it never "intersects".
    let frame = 0;
    const check = () => { frame = 0; setAway(node.getBoundingClientRect().bottom < 0); };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(check); };
    window.addEventListener("scroll", onScroll, { passive: true });
    check();
    return () => { window.removeEventListener("scroll", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, []);
  const add = () => {
    const ok = addCartItem(props.line, props.flavour, quantity);
    setAdded(ok);
    if (ok) {
      trackAddToCart({ line: props.line, flavour: props.flavour, name: props.name, quantity, source: "sku_page" });
      window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: { slug: props.line, flavor: props.flavour, name: props.name } }));
    }
  };
  const ask = () => {
    trackEvent("whatsapp_click", { item_id: props.sku ?? `${props.line}/${props.flavour}`, page_path: props.path });
    window.open(`${desk.whatsapp.href}?text=${encodeURIComponent(pallet ? palletMessage(props.name, quantity, `/${country.toLowerCase()}${props.path}`) : whatsAppText(props, quantity, country))}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={styles.buy}>
      <p className={props.price ? styles.price : styles.priceOnRequest}>
        {/* "Price coming soon" in the largest type on the page read as a refusal.
            Without a price the line is a plain note and the button does the asking. */}
        <strong>{props.price ?? (desk.company ? "Price from our distributor" : "Get price on WhatsApp")}</strong>
        {props.priceExcl && <span className={styles.priceExcl}>{props.priceExcl}</span>}
      </p>
      {props.cup && <p className={styles.cupLine}>{props.cup}</p>}
      <p className={styles.stock}>{desk.company ? `Sold in ${desk.country} by our distributor in ${desk.city}` : props.sellable ? "Available to order in the UAE" : "Availability: on request"}</p>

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
        <PackAmounts line={props.line} quantity={quantity} onChange={setQuantity} />
        <div className={styles.qty} role="group" aria-labelledby="sku-qty">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
          <QuantityInput label="Number of packs" min={1} value={quantity} onChange={setQuantity} />
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(SHOP_MAX_QUANTITY, value + 1))}>+</button>
        </div>
        {inShop && <AmountTotal line={props.line} flavour={props.flavour} quantity={quantity} />}
      </div>

      <div className={styles.actions} ref={actions}>
        {inShop && !pallet ? (
          <button type="button" className={styles.primary} onClick={add}>
            {added ? "Added to cart" : "Add to cart"}
          </button>
        ) : (
          // One button, because "Get price" and "Ask on WhatsApp" both opened
          // WhatsApp with the same message and only made the choice look real.
          <button type="button" className={styles.primary} onClick={ask}>{pallet ? "Get a pallet price" : props.price ? "Order on WhatsApp" : "Get price on WhatsApp"}</button>
        )}
        {inShop && !pallet && <button type="button" className={styles.ask} onClick={ask}>Ask on WhatsApp</button>}
      </div>
      {added && (
        <p className={styles.added} role="status">
          <SiteLink href="/checkout?country=AE">Go to checkout</SiteLink>
        </p>
      )}
      <div className={styles.stickyBuy} data-visible={away || undefined} aria-hidden={!away}>
        <p><span>{props.name}{quantity > 1 ? ` × ${quantity}` : ""}</span>{props.price && <strong>{props.price}</strong>}</p>
        {inShop && !pallet
          ? (added ? <SiteLink className="ds-btn-primary" href="/checkout?country=AE" tabIndex={away ? 0 : -1}>Checkout</SiteLink>
            : <button type="button" className="ds-btn-primary" onClick={add} tabIndex={away ? 0 : -1}>Add to cart</button>)
          : <button type="button" className="ds-btn-primary" onClick={ask} tabIndex={away ? 0 : -1}>{pallet ? "Get a pallet price" : props.price ? "Order on WhatsApp" : "Get price on WhatsApp"}</button>}
      </div>
    </div>
  );
}
