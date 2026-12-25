"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/useCart";
import { SiteLink } from "@/components/site/SiteLink";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { getShopProduct } from "@/data/shop";
import { formatShopMoney, getShopUnitAmount, lineInclVat, SHOP_PAYMENT_PRICING, withVat } from "@/lib/shop-payment";
import { CART_PANEL_TEXT } from "@/i18n/client-text";
import { CART_ADDED_EVENT, type CartAddedDetail } from "@/lib/cart-events";
import { useOverlay } from "@/components/site/useOverlay";
import { useDisplayCurrency } from "@/components/shop/useDisplayCurrency";
import styles from "./CartAddedPanel.module.css";


// After "Add to cart" a side panel slides in with the item, the cart total and Checkout.
const FREE_FROM = SHOP_PAYMENT_PRICING.uaeDelivery?.freeFromSubtotal ?? 0;

export function CartAddedPanel({ text = CART_PANEL_TEXT }: { text?: typeof CART_PANEL_TEXT }) {
  const currency = useDisplayCurrency();
  const cart = useCart();
  const [added, setAdded] = useState<CartAddedDetail | null>(null);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onAdded = (event: Event) => {
      setAdded((event as CustomEvent<CartAddedDetail>).detail);
      setOpen(true);
    };
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    return () => window.removeEventListener(CART_ADDED_EVENT, onAdded);
  }, []);

  // The same hook the other overlays use: it locks the page behind the panel,
  // keeps Tab inside it and hands focus back to the Add button on close.
  const close = useCallback(() => setOpen(false), []);
  useOverlay(open, close, panelRef, closeRef);

  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + lineInclVat(getShopUnitAmount(item.slug, undefined, item.flavor) ?? 0, item.quantity), 0);
  // Same rule as checkout: free delivery from the product subtotal excl. VAT.
  const net = cart.items.reduce((sum, item) => sum + (getShopUnitAmount(item.slug, undefined, item.flavor) ?? 0) * item.quantity, 0);
  const left = Math.max(0, FREE_FROM - net);
  const unit = added ? getShopUnitAmount(added.slug, undefined, added.flavor) : null;
  const line = added ? getShopProduct(added.slug) : undefined;

  return (
    <div className={styles.root} data-open={open || undefined} aria-hidden={!open}>
      <button type="button" className={styles.scrim} tabIndex={-1} aria-label={text.close} onClick={() => setOpen(false)} />
      {/* The title is written once something is in the panel: before that every page would carry the heading "Added to cart". */}
      <aside ref={panelRef} className={styles.panel} role="dialog" aria-modal="true" aria-labelledby={added ? "cart-added-title" : undefined} aria-label={added ? undefined : text.title} inert={!open}>
        <div className={styles.head}>
          {added ? <h2 id="cart-added-title" className={styles.title}>{text.title}</h2> : <span />}
          <button ref={closeRef} type="button" className={styles.close} aria-label={text.close} onClick={() => setOpen(false)}>×</button>
        </div>
        {added && (
          <div className={styles.item}>
            <span className={styles.thumb} style={{ background: `var(--line-${added.slug}-tint, var(--ds-cream))` }}>
              <ShopPackImage product={added} flavor={added.flavor} sizes="72px" thumb />
            </span>
            <span className={styles.itemText}>
              <strong>{added.name}</strong>
              {line && <span>{line.name}</span>}
              {unit !== null && <span className={styles.price}>{formatShopMoney(withVat(unit), currency)}<span className={styles.vat}> {text.vat}</span></span>}
            </span>
          </div>
        )}
        <dl className={styles.total}>
          <dt>{(count === 1 ? text.item : text.items).replace("{n}", String(count))}</dt>
          <dd>{formatShopMoney(subtotal, currency)} <span>{text.vat}</span></dd>
        </dl>
        {FREE_FROM > 0 && (
          <div className={styles.delivery}>
            <p>{left > 0 ? <>{text.left.split("{sum}")[0]}<strong>{formatShopMoney(left, currency)}</strong>{text.left.split("{sum}")[1]}</> : text.free}</p>
            <div className={styles.track} role="progressbar" aria-label={text.progress} aria-valuemin={0} aria-valuemax={FREE_FROM / 100} aria-valuenow={Math.min(net, FREE_FROM) / 100}>
              <span style={{ width: `${Math.min(100, (net / FREE_FROM) * 100)}%` }} />
            </div>
          </div>
        )}
        <SiteLink href="/checkout" className={`ds-btn-primary ${styles.checkout}`}>{text.checkout}</SiteLink>
        <button type="button" className={styles.continue} onClick={() => setOpen(false)}>{text.more}</button>
      </aside>
    </div>
  );
}
