"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Money } from "@/components/shop/Money";
import { SiteLink } from "@/components/site/SiteLink";
import { addCartItem, setCartItemQuantity, type CartItem } from "@/lib/cart-store";
import { lineTitle } from "@/lib/checkout-form";
import { getShopProduct } from "@/data/shop";
import { lastRepeatableOrder, readOrdersRaw, repeatQuantities } from "@/lib/last-order";
import { getShopUnitAmount, lineInclVat } from "@/lib/shop-payment";
import { trackAddToCart } from "@/lib/tracking";
import styles from "./RepeatOrder.module.css";

const SHOWN = 3;
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

const title = (item: CartItem) => lineTitle(getShopProduct(item.slug)?.name ?? item.slug, item.flavor);
const setLine = (slug: string, flavor: string, from: number, to: number) => (from === 0 ? addCartItem(slug, flavor, to) : setCartItemQuantity(slug, flavor, to));

export function RepeatOrder({ cart, ready, compact = false }: { cart: readonly CartItem[]; ready: boolean; compact?: boolean }) {
  const raw = useSyncExternalStore(subscribe, readOrdersRaw, () => null);
  const id = useId();
  const [undo, setUndo] = useState<ReturnType<typeof repeatQuantities> | null>(null);
  const last = lastRepeatableOrder(raw);
  if (!last) return null;

  const { order, items, missing } = last;
  const changes = repeatQuantities(items, cart);
  const total = items.reduce((sum, item) => sum + lineInclVat(getShopUnitAmount(item.slug, undefined, item.flavor) ?? 0, item.quantity), 0);
  const done = changes.length === 0;

  function repeat() {
    for (const line of changes) {
      setLine(line.slug, line.flavor, line.before, line.after);
      trackAddToCart({ line: line.slug, flavour: line.flavor, name: title({ ...line, quantity: line.after }), quantity: line.after - line.before,
        unitAmount: getShopUnitAmount(line.slug, undefined, line.flavor), source: "repeat_order" });
    }
    setUndo(changes);
  }
  function takeBack() {
    undo?.forEach((line) => setCartItemQuantity(line.slug, line.flavor, line.before));
    setUndo(null);
  }

  return (
    <section className={compact ? `${styles.card} ${styles.compact}` : styles.card} aria-labelledby={id}>
      <div>
        <h2 id={id} className={styles.title}>Your last order, {day.format(new Date(order.at))}</h2>
        <p className={styles.lines}>
          {items.slice(0, SHOWN).map((item) => `${title(item)} × ${item.quantity}`).join(", ")}
          {items.length > SHOWN && ` and ${items.length - SHOWN} more`}
        </p>
        <p className={styles.sum}><Money minor={total} /> at today&apos;s prices, before delivery</p>
        {missing.length > 0 && <p className={styles.missing}>Not available now: {missing.map(title).join(", ")}</p>}
      </div>
      <div className={styles.side} data-fab-avoid>
        {done && compact
          ? <SiteLink href="/checkout?country=AE" className="ds-btn-primary">Checkout</SiteLink>
          : <button type="button" className={done ? "ds-btn-secondary" : "ds-btn-primary"} disabled={!ready || done} onClick={repeat}>{done ? "In your order" : "Repeat last order"}</button>}
        {done && undo && <button type="button" className={styles.undo} onClick={takeBack}>Undo</button>}
      </div>
      <p className="tbb-visually-hidden" role="status">{done && undo ? "Your last order is in the cart" : ""}</p>
    </section>
  );
}
