"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useCart, useSampleCart } from "@/components/cart/useCart";
import { BrandMarkVertical } from "@/components/site/BrandMarkVertical";
import { SiteLink } from "@/components/site/SiteLink";
import { WhatsAppIcon } from "@/components/site/Icons";
import { SITE_FACTS } from "@/content/site-facts";
import { clearCart } from "@/lib/cart-store";
import { consumePendingCheckout } from "@/lib/checkout-session";
import { rememberOrder } from "@/lib/last-order";
import { deliveryEstimate } from "@/lib/checkout-form";
import { formatShopMoney, withVat } from "@/lib/shop-payment";
import { combineShopBaskets } from "@/lib/shop-basket";
import { stripeSessionMode } from "@/lib/stripe-mode";
import { trackEvent } from "@/lib/tracking";
import { ReorderReminder } from "./ReorderReminder";
import styles from "./OrderThanks.module.css";

type Item = { slug: string; flavor: string; quantity: number; unitAmount: number; sku: string; name: string };
type Receipt = {
  sessionId: string; status: string; paymentStatus: string; confirmed: boolean; kind: "products" | "samples"; country: string;
  total: number | null; shipping: number; vat: number; discount: number; testMode: boolean; fulfilled: boolean; quotation: string | null; items: Item[];
};

export function OrderThanks() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") ?? "";
  const cart = useCart();
  const sampleCart = useSampleCart();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const confirmed = receipt?.confirmed === true;
  const estimate = useMemo(() => deliveryEstimate(), []);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    async function verify() {
      try {
        const mode = stripeSessionMode(sessionId);
        if (!mode) throw new Error("The order reference is invalid.");
        const response = await fetch(`/api/checkout/stripe/session?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store", signal: controller.signal });
        const body = await response.json().catch(() => null);
        if (!response.ok || body?.ok !== true || body.checkout?.sessionId !== sessionId || body.checkout?.testMode !== (mode === "test")) {
          throw new Error("We could not load this order. Please message us on WhatsApp with your payment reference.");
        }
        setReceipt(body.checkout as Receipt);
        // Wait for Stripe and Odoo: the order number appears once the quotation is registered.
        if ((!body.checkout.confirmed || !body.checkout.fulfilled) && attempts++ < 15) timer = setTimeout(verify, 2000);
      } catch (reason) {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "We could not load this order.");
      } finally {
        if (!controller.signal.aborted) setChecked(true);
      }
    }
    void verify();
    return () => { controller.abort(); if (timer) clearTimeout(timer); };
  }, [sessionId]);

  // GA4 purchase, once per Stripe session (a reload of this page does not count twice).
  useEffect(() => {
    if (!confirmed || !receipt || receipt.testMode || typeof receipt.total !== "number") return;
    const key = `tb_purchase_${sessionId}`;
    try {
      if (window.localStorage.getItem(key)) return;
      window.localStorage.setItem(key, "1");
    } catch { /* Storage blocked: report once for this render. */ }
    trackEvent("purchase", {
      transaction_id: sessionId, value: receipt.total / 100, currency: "AED", tax: receipt.vat / 100, shipping: receipt.shipping / 100,
      items: receipt.items.map(item => ({ item_id: item.slug, item_name: item.name, item_variant: item.flavor, price: withVat(item.unitAmount) / 100, quantity: item.quantity })),
    });
  }, [confirmed, receipt, sessionId]);

  // Paid: kept on this device so the café can repeat it from Quick order.
  useEffect(() => {
    if (confirmed && receipt?.kind === "products") rememberOrder(sessionId, receipt.items);
  }, [confirmed, receipt, sessionId]);

  // Paid: the basket that was checked out is emptied.
  useEffect(() => {
    if (!confirmed || !receipt || !cart.ready || !sampleCart.ready) return;
    if (consumePendingCheckout(sessionId, "products", combineShopBaskets(receipt.country, cart.items, []))) clearCart();
  }, [confirmed, receipt, sessionId, cart, sampleCart]);

  const orderName = receipt?.fulfilled && receipt.quotation ? receipt.quotation : null;
  const whatsappText = `Hello The Base, about my order ${orderName ?? sessionId.slice(-10)}.`;
  const country = (receipt?.country ?? "AE").toLowerCase();

  return (
    <div className={`tbb ${styles.page}`}>
      <header className={styles.header}>
        <SiteLink href={`/${country}/shop`} aria-label="The Base, shop" className={styles.logo}><BrandMarkVertical /></SiteLink>
      </header>
      <main id="main" className={styles.main} aria-live="polite">
        {!checked ? <p role="status">Checking your payment…</p> : !confirmed ? (
          <section className={styles.card}>
            <h1 className={styles.title}>Payment not confirmed</h1>
            <p>{error || "Your payment has not completed. The items remain in your basket."}</p>
            <div className={styles.actions}>
              <SiteLink href="/checkout" className="ds-btn-primary">Back to checkout</SiteLink>
              <a className="ds-btn-secondary" href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Message us</a>
            </div>
          </section>
        ) : (
          <section className={styles.card}>
            <p className={styles.eyebrow}>{receipt?.testMode ? "Test payment" : "Payment received"}</p>
            <h1 className={styles.title}>Thank you for your order</h1>
            <dl className={styles.facts}>
              <div><dt>Order number</dt><dd>{orderName ?? "Registering, a moment…"}</dd></div>
              <div><dt>Delivery</dt><dd>Arrives {estimate.label}</dd></div>
              <div><dt>Paid</dt><dd>{typeof receipt?.total === "number" ? formatShopMoney(receipt.total) : ""}</dd></div>
            </dl>
            <ul className={styles.items}>
              {receipt?.items.map(item => (
                <li key={`${item.slug}-${item.flavor}`}><span>{item.name}</span><span>x {item.quantity}</span></li>
              ))}
            </ul>
            {receipt?.kind === "products" && !receipt.testMode && <ReorderReminder sessionId={sessionId} />}
            {receipt?.kind === "products" && <p className={styles.note}>Need the same again? Open <SiteLink href={`/${country}/quick-order`}>Quick order</SiteLink> on this device and press Repeat last order.</p>}
            <p className={styles.note}>Questions about delivery or the invoice? Message us on WhatsApp with your order number. <SiteLink href={`/${country}/delivery-returns`}>Delivery and returns</SiteLink></p>
            <div className={styles.actions}>
              <a className="ds-btn-primary" href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> WhatsApp us about this order</a>
              <SiteLink href={`/${country}/order/track?session_id=${encodeURIComponent(sessionId)}`} className="ds-btn-secondary">Track this order</SiteLink>
            </div>
            <p className={styles.note}>Save this page or open <SiteLink href={`/${country}/order/track`}>Track order</SiteLink> any time to see the status.</p>
          </section>
        )}
      </main>
    </div>
  );
}
