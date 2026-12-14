"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/useCart";
import { SiteLink } from "@/components/site/SiteLink";
import { ProductPackshot } from "@/components/product/ProductPackshot";
import { getShopProduct } from "@/data/shop";
import { formatShopMoney, getShopUnitAmount, withVat } from "@/lib/shop-payment";
import { CART_ADDED_EVENT, type CartAddedDetail } from "@/lib/cart-events";
import styles from "./CartAddedPanel.module.css";


// After "Add to cart" a side panel slides in with the item, the cart total and Checkout.
export function CartAddedPanel() {
  const cart = useCart();
  const [added, setAdded] = useState<CartAddedDetail | null>(null);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onAdded = (event: Event) => {
      setAdded((event as CustomEvent<CartAddedDetail>).detail);
      setOpen(true);
    };
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    return () => window.removeEventListener(CART_ADDED_EVENT, onAdded);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + withVat(getShopUnitAmount(item.slug, undefined, item.flavor) ?? 0) * item.quantity, 0);
  const unit = added ? getShopUnitAmount(added.slug, undefined, added.flavor) : null;
  const line = added ? getShopProduct(added.slug) : undefined;

  return (
    <div className={styles.root} data-open={open || undefined} aria-hidden={!open}>
      <button type="button" className={styles.scrim} tabIndex={-1} aria-label="Close" onClick={() => setOpen(false)} />
      <aside className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="cart-added-title" inert={!open}>
        <div className={styles.head}>
          <h2 id="cart-added-title" className={styles.title}>Added to cart</h2>
          <button ref={closeRef} type="button" className={styles.close} aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        {added && (
          <div className={styles.item}>
            <span className={styles.thumb} style={{ background: `var(--line-${added.slug}-tint, var(--ds-cream))` }}>
              <ProductPackshot slug={added.slug} sizes="72px" thumb alt="" />
            </span>
            <span className={styles.itemText}>
              <strong>{added.name}</strong>
              {line && <span>{line.name}</span>}
              {unit !== null && <span className={styles.price}>{formatShopMoney(withVat(unit))} incl. VAT</span>}
            </span>
          </div>
        )}
        <dl className={styles.total}>
          <dt>{count} {count === 1 ? "item" : "items"} in cart</dt>
          <dd>{formatShopMoney(subtotal)} <span>incl. VAT</span></dd>
        </dl>
        <SiteLink href="/checkout" className={`ds-btn-primary ${styles.checkout}`}>Checkout</SiteLink>
        <button type="button" className={styles.continue} onClick={() => setOpen(false)}>Continue shopping</button>
      </aside>
    </div>
  );
}
