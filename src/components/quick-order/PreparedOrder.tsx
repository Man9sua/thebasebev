"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Money } from "@/components/shop/Money";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { getShopProduct } from "@/data/shop";
import { addCartItem, setCartItemQuantity, type CartItem } from "@/lib/cart-store";
import { lineTitle } from "@/lib/checkout-form";
import { ORDER_LINK_MAX_QUANTITY, orderLinkGaps, orderQuery, readOrderLink } from "@/lib/order-link";
import { getShopPackLabel, getShopQuote, getShopUnitAmount, lineInclVat } from "@/lib/shop-payment";
import { trackAddToCart } from "@/lib/tracking";
import card from "./RepeatOrder.module.css";
import styles from "./PreparedOrder.module.css";

const subscribe = (listener: () => void) => {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
};
export function useOrderLink() {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  return useMemo(() => readOrderLink(search), [search]);
}

const title = (item: CartItem) => lineTitle(getShopProduct(item.slug)?.name ?? item.slug, item.flavor);
const same = (a: CartItem, b: CartItem) => a.slug === b.slug && a.flavor === b.flavor;

/** An order somebody else put together: a manager for a café, or a barista for the owner who pays. */
export function PreparedOrder({ items, skipped, cart, ready }: { items: readonly CartItem[]; skipped: number; cart: readonly CartItem[]; ready: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (!items.length) {
    return <section className={card.card}><div><h2 className={card.title}>This order link does not work</h2><p className={card.lines}>The products in it are no longer available. Choose from the list below or ask for a new link.</p></div></section>;
  }
  const others = cart.filter((line) => !items.some((item) => same(item, line)));
  const quote = getShopQuote({ kind: "products", country: "AE", shippingMethod: "standard", items: [...items, ...others] });

  function open() {
    setBusy(true);
    for (const item of items) {
      const before = cart.find((line) => same(line, item))?.quantity ?? 0;
      if (before === 0) addCartItem(item.slug, item.flavor, item.quantity);
      else setCartItemQuantity(item.slug, item.flavor, item.quantity);
      if (item.quantity > before) trackAddToCart({ line: item.slug, flavour: item.flavor, name: title(item), quantity: item.quantity - before, unitAmount: getShopUnitAmount(item.slug, undefined, item.flavor), source: "order_link" });
    }
    router.push("/checkout?country=AE");
  }

  return (
    <section className={`${card.card} ${styles.prepared}`} aria-labelledby="prepared-title">
      <h2 id="prepared-title" className={card.title}>Your order is ready to pay</h2>
      <ul className={styles.items}>
        {items.map((item) => (
          <li key={`${item.slug}|${item.flavor}`}>
            <span className={styles.pack}><ShopPackImage product={{ slug: item.slug }} flavor={item.flavor} sizes="44px" thumb /></span>
            <span className={styles.words}><strong>{title(item)}</strong><span>{item.quantity} × {getShopPackLabel(item.slug, item.flavor)}</span></span>
            <Money minor={lineInclVat(getShopUnitAmount(item.slug, undefined, item.flavor) ?? 0, item.quantity)} />
          </li>
        ))}
      </ul>
      {skipped > 0 && <p className={card.missing}>{skipped} {skipped === 1 ? "product" : "products"} from the link {skipped === 1 ? "is" : "are"} no longer available.</p>}
      {others.length > 0 && <p className={card.missing}>Also in your cart: {others.map((item) => `${title(item)} × ${item.quantity}`).join(", ")}.</p>}
      <div className={styles.foot}>
        <p>{quote.total !== null && <strong><Money minor={quote.total} /></strong>}<span>incl. VAT and {quote.shipping === 0 ? "free delivery" : "delivery"}</span></p>
        <button type="button" className="ds-btn-primary" disabled={!ready || busy} onClick={open} data-fab-avoid>Go to checkout</button>
      </div>
    </section>
  );
}

/** Turns the cart into a link. A phone opens its share sheet, a computer copies. */
export function ShareOrder({ cart, className }: { cart: readonly CartItem[]; className?: string }) {
  const [note, setNote] = useState("");
  const query = orderQuery(cart);
  if (!query) return null;
  // The link is the order somebody will pay, so what it leaves out is said, not hidden.
  const gaps = orderLinkGaps(cart);
  const limit = gaps.trimmed > 0 ? ` The link holds up to ${ORDER_LINK_MAX_QUANTITY.toLocaleString("en-US")} packs of one product, so check the quantity after opening it.` : "";

  async function share() {
    const url = `${window.location.origin}/ae/quick-order?${query}`;
    if (limit) setNote(limit.trim());
    if (window.matchMedia("(pointer: coarse)").matches && typeof navigator.share === "function") {
      try { await navigator.share({ text: "Your order from The Base. Open the link to check and pay:", url }); return; }
      catch (reason) { if (reason instanceof DOMException && reason.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setNote(`Link copied. Paste it in WhatsApp.${limit}`); }
    catch { window.prompt("Copy this link", url); }
  }

  return (
    <div className={className}>
      <button type="button" className={styles.share} onClick={() => void share()}>Share<span> this order</span></button>
      <p className={styles.note} role="status">{note}</p>
    </div>
  );
}
