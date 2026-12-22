"use client";

import { useEffect, useRef, useState } from "react";
// "pure" loads Stripe.js only when the embedded form mounts, not on every page that imports this file.
import { loadStripe } from "@stripe/stripe-js/pure";
import type { StripeEmbeddedCheckout, StripeEmbeddedCheckoutAnalyticsEventUnion } from "@stripe/stripe-js";
import styles from "./CheckoutPage.module.css";

// Stripe Embedded Checkout: Apple Pay, Google Pay, Link, card, contact and delivery address in one form.
export function EmbeddedPayment({ publishableKey, clientSecret, onEvent, onError }: {
  publishableKey: string;
  clientSecret: string;
  onEvent?: (event: StripeEmbeddedCheckoutAnalyticsEventUnion) => void;
  onError?: (message: string) => void;
}) {
  const node = useRef<HTMLDivElement>(null);
  const events = useRef(onEvent);
  const errors = useRef(onError);
  const [ready, setReady] = useState(false);
  useEffect(() => { events.current = onEvent; errors.current = onError; }, [onEvent, onError]);

  useEffect(() => {
    let checkout: StripeEmbeddedCheckout | null = null;
    let cancelled = false;
    (async () => {
      try {
        const stripe = await loadStripe(publishableKey);
        if (!stripe || cancelled) return;
        const instance = await stripe.createEmbeddedCheckoutPage({
          clientSecret,
          onAnalyticsEvent: event => {
            if (event.eventType === "checkoutRendered") setReady(true);
            events.current?.(event);
          },
        });
        if (cancelled) { instance.destroy(); return; }
        checkout = instance;
        if (node.current) instance.mount(node.current);
        setReady(true);
      } catch {
        if (!cancelled) errors.current?.("Secure payment could not load. Please refresh the page or contact us on WhatsApp.");
      }
    })();
    return () => { cancelled = true; checkout?.destroy(); };
  }, [publishableKey, clientSecret]);

  return (
    <div className={styles.embedded} aria-busy={!ready}>
      {!ready && <p className={styles.embeddedLoading} role="status">Loading secure payment…</p>}
      <div ref={node} />
    </div>
  );
}
