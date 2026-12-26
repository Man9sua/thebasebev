"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BrandMarkVertical } from "@/components/site/BrandMarkVertical";
import { SiteLink } from "@/components/site/SiteLink";
import { WhatsAppIcon } from "@/components/site/Icons";
import { SITE_FACTS } from "@/content/site-facts";
import { readOrdersRaw } from "@/lib/last-order";
import { formatShopMoney } from "@/lib/shop-payment";
import { stripeSessionMode } from "@/lib/stripe-mode";
import type { TrackedOrder } from "@/lib/order-tracking";
import styles from "./OrderThanks.module.css";
import track from "./TrackOrder.module.css";

type Saved = { id: string; at: string };

function savedOrders(): Saved[] {
  try {
    const value: unknown = JSON.parse(readOrdersRaw() ?? "[]");
    return Array.isArray(value) ? value.filter((row): row is Saved => typeof row?.id === "string" && Boolean(stripeSessionMode(row.id)) && typeof row.at === "string") : [];
  } catch { return []; }
}

const day = (value: string | null) => value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

export function TrackOrder() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") ?? "";
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<Saved[]>([]);

  const show = useCallback(async (request: Promise<Response>) => {
    setBusy(true);
    setError("");
    try {
      const response = await request;
      const body = await response.json().catch(() => null);
      if (!response.ok || body?.ok !== true) throw new Error(body?.error?.message ?? "We could not load this order.");
      setOrder(body.order as TrackedOrder);
    } catch (reason) {
      setOrder(null);
      setError(reason instanceof Error ? reason.message : "We could not load this order.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setSaved(savedOrders());
      if (sessionId) await show(fetch(`/api/orders/track?session_id=${encodeURIComponent(sessionId)}`, { cache: "no-store" }));
    };
    void load();
  }, [sessionId, show]);

  function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void show(fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: data.get("order"), email: data.get("email") }) }));
  }

  const whatsappText = `Hello The Base, about my order ${order?.name ?? ""}.`;
  const current = order?.steps.findLastIndex(step => step.done) ?? -1;

  return (
    <div className={`tbb ${styles.page}`}>
      <header className={styles.header}>
        <SiteLink href="/ae/shop" aria-label="The Base, shop" className={styles.logo}><BrandMarkVertical /></SiteLink>
      </header>
      <main id="main" className={styles.main} aria-live="polite">
        {order ? (
          <section className={styles.card}>
            <p className={styles.eyebrow}>{order.testMode ? "Test order" : `Ordered ${day(order.placedAt)}`}</p>
            <h1 className={styles.title}>Order {order.name ?? "being registered"}</h1>
            {order.cancelled ? <p>This order was cancelled. Message us on WhatsApp if this is unexpected.</p> : (
              <ol className={track.steps}>
                {order.steps.map((step, index) => (
                  <li key={step.key} className={step.done ? track.done : index === current + 1 ? track.next : undefined} aria-current={index === current ? "step" : undefined}>
                    <span className={track.dot} aria-hidden="true" />
                    <span className={track.label}>{step.label}</span>
                    {step.at && <span className={track.when}>{day(step.at)}</span>}
                  </li>
                ))}
              </ol>
            )}
            <dl className={styles.facts}>
              <div><dt>Order number</dt><dd>{order.name ?? "Registering"}</dd></div>
              <div><dt>Delivery to</dt><dd>{order.city ?? "UAE"}</dd></div>
              <div><dt>Paid</dt><dd>{formatShopMoney(order.total)}</dd></div>
            </dl>
            <ul className={styles.items}>
              {order.items.map(item => <li key={item.name}><span>{item.name}</span><span>x {item.quantity}</span></li>)}
            </ul>
            {order.source === "site" && <p className={styles.note}>Live status is updating. Refresh in a few minutes.</p>}
            <div className={styles.actions}>
              <a className="ds-btn-primary" href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Ask about this order</a>
              <SiteLink href="/ae/order/track" className="ds-btn-secondary">Track another order</SiteLink>
            </div>
          </section>
        ) : (
          <section className={styles.card}>
            <h1 className={styles.title}>Track your order</h1>
            {busy ? <p role="status">Loading your order…</p> : error && <p role="alert">{error}</p>}
            {saved.length > 0 && (
              <div className={track.saved}>
                <h2 className={track.subtitle}>Orders from this device</h2>
                <ul className={styles.items}>
                  {saved.map(row => (
                    <li key={row.id}><span>Ordered {day(row.at)}</span><SiteLink href={`/ae/order/track?session_id=${encodeURIComponent(row.id)}`}>Track</SiteLink></li>
                  ))}
                </ul>
              </div>
            )}
            <form className={track.form} onSubmit={lookup}>
              <h2 className={track.subtitle}>Find an order</h2>
              <label>Order number<input name="order" required placeholder="S00123" autoComplete="off" inputMode="text" maxLength={12} /></label>
              <label>Email used at checkout<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
              <button type="submit" className="ds-btn-primary" disabled={busy}>Show my order</button>
            </form>
            <p className={styles.note}>The order number is in your payment email and on the thank-you page. <SiteLink href="/ae/delivery-returns">Delivery and returns</SiteLink></p>
          </section>
        )}
      </main>
    </div>
  );
}
