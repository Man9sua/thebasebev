"use client";

import { useSearchParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { StripeEmbeddedCheckoutAnalyticsEventUnion } from "@stripe/stripe-js";
import { useCart } from "@/components/cart/useCart";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { BrandMarkVertical } from "@/components/site/BrandMarkVertical";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { ChevronLeft, Lock, Plus, Trash } from "@/components/site/Icons";
import { getCheckoutProductId } from "@/data/catalog";
import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { wholeBoxes } from "@/lib/carton";
import { getShopProduct, SHOP_MAX_QUANTITY } from "@/data/shop";
import { addCartItem, removeCartItem, setCartItemQuantity } from "@/lib/cart-store";
import { lastRepeatableOrder, readOrdersRaw, rememberOrder } from "@/lib/last-order";
import { RepeatOrder } from "@/components/quick-order/RepeatOrder";
import { rememberPendingCheckout } from "@/lib/checkout-session";
import { submitShopQuoteRequest } from "@/lib/shop-lead";
import { formatShopMoney, withVat, lineInclVat, getShopQuote, getShopUnitAmount, getShopPackLabel, hasPayableVariants, SHOP_ORDER_PAYMENTS_READY, SHOP_PAYMENT_PRICING, uaeFreeDelivery } from "@/lib/shop-payment";
import { combineShopBaskets, shopBasketKey } from "@/lib/shop-basket";
import {
  BUSINESS_TYPES, EMIRATES, deliveryEstimate, lineTitle, whatsappOrderText, formatUaeMobile, isEmail, isTrn, isUaeMobile, loadRememberedDetails, normaliseTrn,
  saveRememberedDetails, suggestAddOns, uaeMobileE164, type RememberedDetails,
} from "@/lib/checkout-form";
import { CHECKOUT_TIMEOUT_MS, isTimeout, timeoutSignal } from "@/lib/fetch-timeout";
import { SITE_FACTS } from "@/content/site-facts";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { stripeSessionMode } from "@/lib/stripe-mode";
import { trackAddToCart, trackEvent } from "@/lib/tracking";
import { useShopPaymentConfig } from "./useShopPaymentConfig";
import { DeliveryPin, type Pin, type PinAddress } from "./DeliveryPin";
import { EmbeddedPayment } from "./EmbeddedPayment";
import styles from "./CheckoutPage.module.css";
import { UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";

type Fields = {
  phone: string; name: string; email: string; businessType: string;
  invoice: boolean; company: string; trn: string;
  emirate: string; city: string; street: string; unit: string; notes: string;
};
// Messages we wrote, which a customer may see. Anything else — "Failed to fetch"
// is the browser talking to itself — gets the written fallback below.
class CheckoutMessage extends Error {}

const PAYMENT_UNAVAILABLE = "We could not load the payment form. Your basket has been kept. Check your connection and try again, or finish the order with us on WhatsApp.";

type OrderDetails = { business_type: string; company: string; trn: string; notes: string };
type FieldKey = Exclude<keyof Fields, "invoice">;
type Errors = Partial<Record<FieldKey, string>>;
type PayWith = "card" | "invoice";
type EmbeddedSession = { sessionId: string; clientSecret: string; signature: string };

const INITIAL: Fields = { phone: "", name: "", email: "", businessType: "", invoice: false, company: "", trn: "", emirate: "", city: "", street: "", unit: "", notes: "" };
const COUNTRY_NAMES = new Map(DISTRIBUTOR_MARKETS.map(({ code, name }) => [code, name]));
const FREE_FROM = SHOP_PAYMENT_PRICING.uaeDelivery?.freeFromSubtotal ?? 0;
const KEY_STORE = "thebase:checkout-key:v2";

function stripeCheckoutUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com" && !url.username && !url.password && !url.port ? url.href : null;
  } catch { return null; }
}

// One idempotency key per basket, kept for the tab, so a reload resumes the same Stripe session.
function basketKey(signature: string, fresh = false) {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(KEY_STORE) ?? "null") as { signature?: string; key?: string } | null;
    if (!fresh && stored?.signature === signature && stored.key) return stored.key;
    const key = crypto.randomUUID();
    window.sessionStorage.setItem(KEY_STORE, JSON.stringify({ signature, key }));
    return key;
  } catch { return crypto.randomUUID(); }
}

function pinNote(pin: Pin | null) {
  return pin ? `Pin: https://maps.google.com/?q=${pin.lat.toFixed(6)},${pin.lng.toFixed(6)}` : "";
}

function driverNotes(notes: string, pin: Pin | null) {
  return [notes.trim() ? `Driver: ${notes.trim()}` : "", pinNote(pin)].filter(Boolean).join("\n").slice(0, 500);
}

export function CheckoutPage() {
  const searchParams = useSearchParams();
  const routeCountry = useCountryCode();
  const requestedCountry = searchParams.get("country")?.toUpperCase();
  const country = requestedCountry && COUNTRY_NAMES.has(requestedCountry) ? requestedCountry : routeCountry;
  const uae = country === "AE";
  const paidCart = useCart();
  const paymentConfig = useShopPaymentConfig();
  const kind = "products";
  const items = useMemo(() => combineShopBaskets(country, paidCart.items, []), [country, paidCart.items]);
  const ready = paidCart.ready;

  const [fields, setFields] = useState<Fields>(INITIAL);
  const [pin, setPin] = useState<Pin | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [remember, setRemember] = useState(true);
  const [payWith, setPayWith] = useState<PayWith>("card");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  // Removing is one tap, so it can be taken back (Norman, The Design of Everyday Things: make actions reversible).
  const [removed, setRemoved] = useState<{ slug: string; flavor: string; quantity: number; title: string } | null>(null);
  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), 10000);
    return () => window.clearTimeout(timer);
  }, [removed]);
  const removeLine = (slug: string, flavor: string, quantity: number, title: string) => {
    setRemoved({ slug, flavor, quantity, title });
    removeCartItem(slug, flavor);
  };
  const undoLine = removed ? (
    <p className={styles.undo} role="status" data-not-a-button>
      {removed.title} removed.{" "}
      <button type="button" data-not-a-button onClick={() => { addCartItem(removed.slug, removed.flavor, removed.quantity); setRemoved(null); }}>Undo</button>
    </p>
  ) : null;
  const [completed, setCompleted] = useState<"quote" | "invoice" | null>(null);
  const [embedded, setEmbedded] = useState<EmbeddedSession | null>(null);
  const [embeddedError, setEmbeddedError] = useState("");
  const hostedAttempt = useRef<{ payload: string; key: string } | null>(null);

  // A returning customer's details, with their consent from last time.
  // Read after hydration: the page is prerendered without browser storage.
  useEffect(() => {
    queueMicrotask(() => {
      const saved = loadRememberedDetails();
      if (!saved) return;
      setFields(current => ({ ...current, ...Object.fromEntries(Object.entries(saved).filter(([key]) => key in INITIAL)) }));
      const lat = Number(saved.lat), lng = Number(saved.lng);
      if (saved.lat && saved.lng && Number.isFinite(lat) && Number.isFinite(lng)) setPin({ lat, lng });
    });
  }, []);

  const lines = useMemo(() => items.flatMap(item => {
    const product = getShopProduct(item.slug);
    return product ? [{ ...item, product, unitAmount: getShopUnitAmount(item.slug, undefined, item.flavor) }] : [];
  }), [items]);
  // Lines without a price (older baskets) are quoted on WhatsApp; the priced lines are paid as usual.
  const pricedItems = useMemo(() => items.filter(item => getShopUnitAmount(item.slug, undefined, item.flavor) !== null), [items]);
  const requestItems = useMemo(() => items.filter(item => getShopUnitAmount(item.slug, undefined, item.flavor) === null), [items]);
  const pricedLines = lines.filter(line => line.unitAmount !== null);
  const requestLines = lines.filter(line => line.unitAmount === null);
  const priceRequests = useMemo(() => requestItems.map(item => ({ productId: getCheckoutProductId(item.slug) ?? item.slug, flavor: item.flavor, quantity: item.quantity })), [requestItems]);
  const quote = useMemo(() => getShopQuote({ kind, country, shippingMethod: "standard", items: pricedItems.length ? pricedItems : items }), [country, pricedItems, items]);
  const freeDelivery = quote.subtotal === null ? null : uaeFreeDelivery(quote.subtotal);
  const quoteNeeded = !SHOP_ORDER_PAYMENTS_READY || !pricedItems.length || !quote.ready || !hasPayableVariants(kind, pricedItems)
    || pricedItems.length + (quote.shipping ? 1 : 0) > 100 || (quote.total ?? 0) > 99_999_999;
  const empty = ready && lines.length === 0;
  const invoiceMode = fields.invoice && payWith === "invoice" && !quoteNeeded;
  // Embedded Checkout once its publishable key is configured; otherwise our form plus Stripe's hosted page.
  const embeddedMode = !quoteNeeded && !invoiceMode && paymentConfig.ready && Boolean(paymentConfig.publishableKey) && uae;
  const hostedMode = !quoteNeeded && !invoiceMode && !embeddedMode;
  const needsContact = !embeddedMode;
  const shopHref = `/${country.toLowerCase()}/shop`;
  const cancelled = searchParams.get("stripe_checkout") === "cancelled";
  const estimate = useMemo(() => deliveryEstimate(), []);
  const suggestions = useMemo(() => suggestAddOns(items), [items]);
  const signature = useMemo(() => JSON.stringify(items.map(item => [item.slug, item.flavor, item.quantity])), [items]);
  const totalLabel = quote.total === null ? "Awaiting quote" : formatShopMoney(quote.total);
  const cta = quoteNeeded ? "Request order quote" : invoiceMode ? `Place order, ${totalLabel}` : `Pay ${totalLabel}`;

  // GA4 begin_checkout, once per visit with a filled basket.
  const ga = useRef({ begin: false, shipping: false, payment: false });
  const gaItems = useCallback(() => lines.map(line => ({ item_id: line.product.slug, item_name: line.product.name, item_variant: line.flavor,
    price: line.unitAmount === null ? undefined : withVat(line.unitAmount) / 100, quantity: line.quantity })), [lines]);
  useEffect(() => {
    if (ga.current.begin || !ready || lines.length === 0) return;
    ga.current.begin = true;
    trackEvent("begin_checkout", { currency: "AED", value: quote.total === null ? undefined : quote.total / 100, items: gaItems() });
  }, [ready, lines.length, quote.total, gaItems]);
  const trackShipping = useCallback(() => {
    if (ga.current.shipping || quote.total === null) return;
    ga.current.shipping = true;
    trackEvent("add_shipping_info", { currency: "AED", value: quote.total / 100, shipping_tier: quote.shipping ? "Standard" : "Standard, free", items: gaItems() });
  }, [quote.total, quote.shipping, gaItems]);
  const trackPayment = useCallback((type: string) => {
    if (ga.current.payment || quote.total === null) return;
    ga.current.payment = true;
    trackEvent("add_payment_info", { currency: "AED", value: quote.total / 100, payment_type: type, items: gaItems() });
  }, [quote.total, gaItems]);

  // ---- Embedded Checkout session: one per basket ----
  useEffect(() => {
    if (!embeddedMode || !ready || empty || embedded?.signature === signature) return;
    const controller = new AbortController();
    // Without this the payment form spins for as long as the network holds the
    // socket open. Aborting with our own reason keeps it apart from the unmount.
    const tooSlow = new DOMException("The payment form is taking too long to load. Check your connection and reload the page.", "TimeoutError");
    const giveUp = window.setTimeout(() => controller.abort(tooSlow), CHECKOUT_TIMEOUT_MS);
    (async () => {
      for (const fresh of [false, true]) {
        const response = await fetch("/api/checkout/stripe", {
          method: "POST", signal: controller.signal,
          headers: { "Content-Type": "application/json", "Idempotency-Key": basketKey(signature, fresh) },
          body: JSON.stringify({ kind, country, currency: "aed", shippingMethod: "standard", consent: true, uiMode: "embedded",
            attribution: { ...getFirstTouchAttribution(), currentPage: window.location.href },
            ...(priceRequests.length ? { priceRequests } : {}),
            items: pricedItems.map(item => ({ productId: getCheckoutProductId(item.slug) ?? item.slug, flavor: item.flavor, quantity: item.quantity, kind: item.kind })) }),
        });
        const body = await response.json().catch(() => null);
        if (!fresh && ["CHECKOUT_EXPIRED", "CHECKOUT_KEY_REUSED", "CHECKOUT_REVIEW_REQUIRED"].includes(body?.error?.code)) continue;
        const sessionId = body?.checkout?.sessionId;
        if (!response.ok || body?.ok !== true || typeof body.checkout?.clientSecret !== "string" || typeof sessionId !== "string"
          || stripeSessionMode(sessionId) !== paymentConfig.mode) throw new CheckoutMessage(body?.error?.message || "Secure payment is temporarily unavailable.");
        rememberPendingCheckout(sessionId, kind, pricedItems);
        setEmbeddedError("");
        setEmbedded({ sessionId, clientSecret: body.checkout.clientSecret, signature });
        return;
      }
    })().catch(reason => {
      if (controller.signal.reason === tooSlow) setEmbeddedError(tooSlow.message);
      else if (!controller.signal.aborted) setEmbeddedError(reason instanceof CheckoutMessage ? reason.message : PAYMENT_UNAVAILABLE);
    });
    return () => { window.clearTimeout(giveUp); controller.abort(); };
  }, [embeddedMode, ready, empty, signature, pricedItems, priceRequests, country, embedded?.signature, paymentConfig.mode]);

  // Our order details ride on the Stripe session, so they reach Odoo with the paid order.
  // The Pay button lives inside Stripe's iframe, so a wrong TRN cannot be stopped
  // the way the transfer path stops it. What we can do is refuse to carry it: a
  // bad number in the order means an invoice to reissue, and the customer is told
  // to fix it beside the payment form instead.
  const invoiceFault = fields.invoice
    ? !fields.company.trim() ? "company"
      : fields.trn.trim() && !isTrn(fields.trn) ? "trn" : null
    : null;
  const details: OrderDetails = useMemo(() => ({ business_type: fields.businessType, company: fields.invoice ? fields.company.trim() : "",
    trn: fields.invoice && isTrn(fields.trn) ? normaliseTrn(fields.trn) : "", notes: driverNotes(fields.notes, pin) }), [fields, pin]);
  // A silent failure here means a paid order that reaches Odoo with no company,
  // no TRN and no driver note, and nobody finds out. So the send is checked,
  // retried once, and logged when it still does not land.
  const sentDetails = useRef("");
  const sendDetails = useCallback(async (sessionId: string, value: OrderDetails) => {
    const payload = JSON.stringify({ sessionId, details: value });
    if (sentDetails.current === payload) return true;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch("/api/checkout/stripe/details",
          { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, signal: timeoutSignal(CHECKOUT_TIMEOUT_MS) });
        if (response.ok) { sentDetails.current = payload; return true; }
      } catch { /* fall through to the retry */ }
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 400));
    }
    console.warn("[checkout] order details did not reach the Stripe session", sessionId);
    return false;
  }, []);

  useEffect(() => {
    if (!embeddedMode || !embedded) return;
    const timer = setTimeout(() => { void sendDetails(embedded.sessionId, details); }, 600);
    return () => clearTimeout(timer);
  }, [embeddedMode, embedded, details, sendDetails]);

  function onEmbeddedEvent(event: StripeEmbeddedCheckoutAnalyticsEventUnion) {
    if (event.eventType !== "checkoutSubmitted") return;
    const method = event.details.paymentMethodType;
    if (["apple_pay", "google_pay", "link"].includes(method)) trackEvent("express_checkout_click", { payment_type: method, currency: "AED", value: (quote.total ?? 0) / 100 });
    trackShipping();
    trackPayment(method);
    persistDetails();
    // Paying inside the 600 ms debounce would otherwise leave the details behind.
    if (embedded) void sendDetails(embedded.sessionId, details);
  }

  // ---- Fields and validation (errors appear when a field is left) ----
  function validate(key: FieldKey, values: Fields = fields): string | undefined {
    const value = values[key].trim();
    switch (key) {
      case "phone": if (!needsContact) return; if (!value) return "Enter your mobile number.";
        return uae ? (isUaeMobile(value) ? undefined : "Enter a UAE mobile number: 5X XXX XXXX.")
          : (/^\+?[\d\s().-]{7,20}$/.test(value) ? undefined : "Enter a phone number with the country code.");
      case "name": return needsContact && !value ? "Enter your full name." : undefined;
      case "email": if (!needsContact) return; return !value ? "Enter your email." : isEmail(value) ? undefined : "Enter a valid email address.";
      // Was invoiceMode only, so a card payer who ticked "I need a tax invoice"
      // was never asked for the company at all: the invoice had nobody to bill.
      case "company": return values.invoice && !value ? "Enter the company name for the invoice." : undefined;
      case "trn": return values.invoice && value && !isTrn(value) ? "A TRN has 15 digits and starts with 100." : undefined;
      case "emirate": return needsContact && !value ? "Choose the emirate." : undefined;
      case "city": return needsContact && !value ? "Enter the area." : undefined;
      case "street": return needsContact && !value ? "Enter the street and building." : undefined;
      default: return undefined;
    }
  }
  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields(current => ({ ...current, [key]: value }));
    if (key !== "invoice") setErrors(current => (current[key as FieldKey] ? { ...current, [key]: validate(key as FieldKey, { ...fields, [key]: value }) } : current));
    setError("");
  }
  function blur(key: FieldKey) {
    setErrors(current => ({ ...current, [key]: validate(key) }));
    if (["street", "city", "emirate"].includes(key) && fields.street && fields.city && fields.emirate) trackShipping();
  }
  const fillFromPin = useCallback((address: PinAddress) => {
    setFields(current => ({ ...current,
      emirate: current.emirate || address.emirate || "", city: current.city || address.area || "", street: current.street || address.street || "" }));
  }, []);
  const onPin = useCallback((next: Pin | null) => { setPin(next); if (next) trackShipping(); }, [trackShipping]);

  function persistDetails() {
    if (!remember) { saveRememberedDetails(null); return; }
    const saved: RememberedDetails = { businessType: fields.businessType, invoice: fields.invoice, company: fields.company, trn: fields.trn, notes: fields.notes,
      ...(pin ? { lat: String(pin.lat), lng: String(pin.lng) } : {}),
      ...(needsContact ? { phone: fields.phone, name: fields.name, email: fields.email, emirate: fields.emirate, city: fields.city, street: fields.street, unit: fields.unit } : {}) };
    saveRememberedDetails(saved);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !ready) return;
    if (embeddedMode) { document.getElementById("checkout-payment")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const keys: FieldKey[] = ["phone", "name", "email", "company", "trn", "emirate", "city", "street"];
    const next: Errors = {};
    for (const key of keys) { const message = validate(key); if (message) next[key] = message; }
    setErrors(next);
    const first = keys.find(key => next[key]);
    if (first) { document.getElementById(`checkout-${first}`)?.focus(); setError("Please check the highlighted fields."); return; }
    if (empty) { setError("Add products before continuing."); return; }

    const phone = uae ? uaeMobileE164(fields.phone) : fields.phone.trim();
    const customer = { name: fields.name.trim(), phone, email: fields.email.trim(), businessType: fields.businessType || undefined,
      company: fields.invoice ? fields.company.trim() || undefined : undefined, trn: fields.invoice && isTrn(fields.trn) ? normaliseTrn(fields.trn) : undefined,
      emirate: fields.emirate, city: fields.city.trim(), street: fields.street.trim(), unit: fields.unit.trim() || undefined,
      notes: driverNotes(fields.notes, pin) || undefined };
    setPending(true);
    persistDetails();
    try {
      if (quoteNeeded || invoiceMode) {
        trackShipping();
        if (invoiceMode) trackPayment("bank_transfer");
        const result = await submitShopQuoteRequest({ country, items, customer, consent: true, shippingMethod: "standard", kind,
          ...(invoiceMode ? { paymentMethod: "bank_transfer" as const } : {}) });
        if (!result.ok) throw new Error(result.message || "Your order could not be sent. Please try again.");
        if (invoiceMode && kind === "products") rememberOrder(`invoice-${crypto.randomUUID()}`, pricedItems);
        setCompleted(invoiceMode ? "invoice" : "quote");
        window.scrollTo({ top: 0 });
        return;
      }
      if (!paymentConfig.ready) throw new Error("Card payment is temporarily unavailable. Your basket has been kept.");
      trackShipping();
      trackPayment("card");
      const payload = JSON.stringify({ kind, country, currency: "aed", shippingMethod: "standard", uiMode: "hosted", email: customer.email, customer, consent: true,
        attribution: { ...getFirstTouchAttribution(), currentPage: window.location.href },
        ...(priceRequests.length ? { priceRequests } : {}),
        items: pricedItems.map(item => ({ productId: getCheckoutProductId(item.slug) ?? item.slug, flavor: item.flavor, quantity: item.quantity, kind: item.kind })) });
      if (hostedAttempt.current?.payload !== payload) hostedAttempt.current = { payload, key: crypto.randomUUID() };
      const response = await fetch("/api/checkout/stripe", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": hostedAttempt.current.key }, body: payload, signal: timeoutSignal(CHECKOUT_TIMEOUT_MS) });
      const body = await response.json().catch(() => null);
      const url = stripeCheckoutUrl(body?.checkout?.url);
      const sessionId = body?.checkout?.sessionId;
      if (["CHECKOUT_KEY_REUSED", "CHECKOUT_EXPIRED"].includes(body?.error?.code)) hostedAttempt.current = null;
      if (!response.ok || body?.ok !== true || !url || typeof sessionId !== "string" || stripeSessionMode(sessionId) !== paymentConfig.mode)
        throw new CheckoutMessage(body?.error?.message || "Secure checkout is temporarily unavailable. Your basket has been kept.");
      rememberPendingCheckout(sessionId, kind, pricedItems);
      window.location.assign(url);
    } catch (reason) {
      // The idempotency key is kept for the same basket, so pressing the button
      // again reuses the session rather than charging twice.
      setError(isTimeout(reason) ? "The network is slow and we lost the connection. Your basket has been kept, so press Pay again."
        : reason instanceof CheckoutMessage ? reason.message : PAYMENT_UNAVAILABLE);
    } finally {
      setPending(false);
    }
  }

  // Mobile pay bar: hidden while the real pay button or the Stripe form is on screen.
  const payTarget = useRef<HTMLDivElement>(null);
  const [payVisible, setPayVisible] = useState(false);
  useEffect(() => {
    const node = embeddedMode ? document.getElementById("checkout-payment") : payTarget.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setPayVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [embeddedMode, ready, empty, completed]);

  // A summary taller than the window sticks by its bottom edge, so the pay button and add-ons stay reachable.
  const summaryRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = summaryRef.current;
    if (!node) return;
    const place = () => node.style.setProperty("--summary-top", `${Math.min(88, window.innerHeight - node.offsetHeight - 16)}px`);
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    window.addEventListener("resize", place);
    return () => { observer.disconnect(); window.removeEventListener("resize", place); };
  }, [ready, empty, completed]);

  const field = (key: FieldKey, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className={styles.field} htmlFor={`checkout-${key}`}>
      <span>{label}</span>
      <input id={`checkout-${key}`} name={key} value={fields[key]} disabled={pending} aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `checkout-${key}-error` : undefined} onChange={event => update(key, event.target.value)} onBlur={() => blur(key)}
        maxLength={160} {...props} />
      {errors[key] && <span id={`checkout-${key}-error`} className={styles.fieldError}>{errors[key]}</span>}
    </label>
  );

  if (completed) {
    return (
      <div className={`tbb ${styles.page}`}>
        <Header shopHref={shopHref} />
        <main id="main" className={styles.success} aria-live="polite">
          <span className={styles.successMark} aria-hidden="true">✓</span>
          <h1 className={styles.title}>{completed === "invoice" ? "Order received" : "Request received"}</h1>
          <p>{completed === "invoice"
            ? `Your order is registered as awaiting payment. We will email the tax invoice with our bank details to ${fields.email.trim()}. We deliver the next working day after the payment arrives.`
            : "A manager will confirm product prices and delivery for your address before payment. Your products remain in your basket."}</p>
          <SiteLink href={shopHref} className="ds-btn-secondary">Back to shop</SiteLink>
        </main>
      </div>
    );
  }

  return (
    <div className={`tbb ${styles.page}`}>
      <Header shopHref={shopHref} />
      <main id="main" className={styles.main}>
        <h1 className={styles.title}>Checkout</h1>
        {cancelled && <p className={styles.note} role="status">Payment was cancelled. Your basket has been kept.</p>}
        {!ready ? <p role="status">Preparing your basket…</p> : empty ? (
          <section className={styles.empty}>
            {undoLine}
            <h2>Your basket is empty</h2>
            <p>Choose products, flavours and quantities in the shop.</p>
            {country === "AE" && <RepeatOrder cart={paidCart.items} ready={ready} />}
            {/* One main button: when the last order can be repeated, that is the main action. */}
            <SiteLink href={shopHref} className={country === "AE" && ready && lastRepeatableOrder(readOrdersRaw()) ? "ds-btn-secondary" : "ds-btn-primary"}>Go to shop</SiteLink>
          </section>
        ) : (
          <form id="checkout-form" className={styles.grid} onSubmit={submit} noValidate aria-busy={pending}>
            <div className={styles.flow}>
              {needsContact && (
                <section className={styles.block} aria-labelledby="checkout-contact-title">
                  <h2 id="checkout-contact-title">Contact</h2>
                  <div className={styles.fields}>
                    <label className={`${styles.field} ${styles.wide}`} htmlFor="checkout-phone">
                      <span>Mobile</span>
                      <span className={uae ? styles.phone : undefined}>
                        {uae && <span className={styles.prefix} aria-hidden="true">+971</span>}
                        <input id="checkout-phone" name="phone" type="tel" inputMode="tel" autoComplete={uae ? "tel-national" : "tel"}
                          placeholder={uae ? "5X XXX XXXX" : "+"} value={fields.phone} disabled={pending} aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? "checkout-phone-error" : "checkout-phone-hint"} maxLength={uae ? undefined : 20}
                          onChange={event => update("phone", uae ? formatUaeMobile(event.target.value) : event.target.value)} onBlur={() => blur("phone")} />
                      </span>
                      {errors.phone ? <span id="checkout-phone-error" className={styles.fieldError}>{errors.phone}</span>
                        : <span id="checkout-phone-hint" className={styles.hint}>We confirm delivery on this number.</span>}
                    </label>
                    {field("name", "Full name", { autoComplete: "name", maxLength: 120 })}
                    {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email", maxLength: 254, placeholder: "name@cafe.com" })}
                  </div>
                </section>
              )}

              <section className={styles.block} aria-labelledby="checkout-details-title">
                <h2 id="checkout-details-title">{needsContact ? "Business" : "Order details"}</h2>
                <fieldset className={styles.chips}>
                  <legend>Business type <span className={styles.optional}>optional</span></legend>
                  <div className={`ds-chip-row ${styles.wrapChips}`}>
                    {BUSINESS_TYPES.map(type => (
                      <button key={type} type="button" aria-pressed={fields.businessType === type} disabled={pending}
                        onClick={() => update("businessType", fields.businessType === type ? "" : type)}>{type}</button>
                    ))}
                  </div>
                </fieldset>
                <label className={styles.toggle}>
                  <input name="checkoutpage-checkbox" type="checkbox" role="switch" checked={fields.invoice} disabled={pending}
                    onChange={event => { update("invoice", event.target.checked); if (!event.target.checked) setPayWith("card"); }} />
                  <span>I need a tax invoice</span>
                </label>
                {fields.invoice && (
                  <div className={styles.fields}>
                    {field("company", "Company name", { autoComplete: "organization", maxLength: 160 })}
                    {field("trn", "TRN", { inputMode: "numeric", autoComplete: "off", placeholder: "100XXXXXXXXXXXX", maxLength: 18 })}
                    {!quoteNeeded && (
                      <fieldset className={`${styles.payWith} ${styles.wide}`}>
                        <legend>Payment</legend>
                        <label><input type="radio" name="payWith" checked={payWith === "card"} disabled={pending} onChange={() => setPayWith("card")} />
                          <span><strong>Card, Apple Pay or Google Pay</strong><span>Pay now. The tax invoice comes by email.</span></span></label>
                        <label><input type="radio" name="payWith" checked={payWith === "invoice"} disabled={pending} onChange={() => setPayWith("invoice")} />
                          <span><strong>Bank transfer on invoice</strong><span>We email the invoice. Delivery after payment.</span></span></label>
                      </fieldset>
                    )}
                  </div>
                )}
              </section>

              <section className={styles.block} aria-labelledby="checkout-address-title">
                <h2 id="checkout-address-title">{needsContact ? "Delivery address" : "Delivery pin"}</h2>
                {needsContact && (
                  <div className={styles.fields}>
                    <label className={styles.field} htmlFor="checkout-emirate">
                      <span>Emirate</span>
                      <select id="checkout-emirate" name="emirate" autoComplete="address-level1" value={fields.emirate} disabled={pending}
                        aria-invalid={Boolean(errors.emirate)} aria-describedby={errors.emirate ? "checkout-emirate-error" : undefined}
                        onChange={event => update("emirate", event.target.value)} onBlur={() => blur("emirate")}>
                        <option value="" disabled>Choose</option>
                        {EMIRATES.map(name => <option key={name}>{name}</option>)}
                      </select>
                      {errors.emirate && <span id="checkout-emirate-error" className={styles.fieldError}>{errors.emirate}</span>}
                    </label>
                    {field("city", "Area", { autoComplete: "address-level2", placeholder: "Al Quoz", maxLength: 120 })}
                    {field("street", "Street and building", { autoComplete: "address-line1", maxLength: 240 })}
                    {field("unit", "Unit or shop no.", { autoComplete: "address-line2", maxLength: 120, placeholder: "Optional" })}
                  </div>
                )}
                <DeliveryPin value={pin} onChange={onPin} onAddress={needsContact ? fillFromPin : undefined} disabled={pending} />
                <label className={styles.field} htmlFor="checkout-notes">
                  <span>Notes for the driver <span className={styles.optional}>optional</span></span>
                  <textarea id="checkout-notes" name="notes" rows={2} maxLength={300} value={fields.notes} disabled={pending}
                    placeholder="Gate, floor, opening hours" onChange={event => update("notes", event.target.value)} />
                </label>
                <label className={styles.remember}>
                  <input name="checkoutpage-checkbox" type="checkbox" checked={remember} disabled={pending} onChange={event => setRemember(event.target.checked)} />
                  <span>Remember my details on this device</span>
                </label>
              </section>

              {embeddedMode && (
                <section id="checkout-payment" className={styles.block} aria-labelledby="checkout-payment-title">
                  <h2 id="checkout-payment-title"><Lock size={18} /> Payment and delivery</h2>
                  {invoiceFault && (
                    <p className={styles.error} role="alert">
                      {invoiceFault === "company"
                        ? "Enter the company name above before paying, or we cannot issue the tax invoice."
                        : "Correct the TRN above before paying: this one will not go on the invoice."}
                    </p>
                  )}
                  {embeddedError ? (
                    <div className={styles.errorBlock} role="alert">
                      <p className={styles.error}>{embeddedError}</p>
                      {/* A message with no way out is where the order ends. */}
                      <p className={styles.errorActions}>
                        <button type="button" className="ds-btn-primary" onClick={() => { setEmbeddedError(""); setEmbedded(null); }}>Try again</button>
                        <a className="ds-btn-secondary" href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, the payment form did not load and I would like to finish my order.")}`} target="_blank" rel="noopener noreferrer">Order on WhatsApp</a>
                      </p>
                    </div>
                  )
                    : embedded ? <EmbeddedPayment key={embedded.clientSecret} publishableKey={paymentConfig.publishableKey!} clientSecret={embedded.clientSecret}
                      onEvent={onEmbeddedEvent} onError={setEmbeddedError} />
                      : <p className={styles.embeddedLoading} role="status">Loading secure payment…</p>}
                  <p className={styles.terms}>By placing the order you agree to the <SiteLink href={`/${country.toLowerCase()}/terms`}>Terms</SiteLink> and <SiteLink href={`/${country.toLowerCase()}/privacy`}>Privacy Policy</SiteLink>. See <SiteLink href={`/${country.toLowerCase()}/delivery-returns`}>delivery and returns</SiteLink>.</p>
                </section>
              )}
            </div>

            <aside ref={summaryRef} className={styles.summary} aria-labelledby="order-summary-title">
              <section className={styles.items} aria-labelledby="order-summary-title">
                <h2 id="order-summary-title">Your order</h2>
                {undoLine}
                <ul className={styles.lines}>
                  {pricedLines.map(line => {
                    const label = lineTitle(line.product.name, line.flavor);
                    return (
                      <li key={shopBasketKey(line)} className={styles.line}>
                        <div className={styles.thumb}><ShopPackImage product={line.product} flavor={line.flavor} sizes="64px" /></div>
                        <div className={styles.lineCopy}>
                          <h3 className={styles.lineName}>{lineTitle(line.product.name, line.flavor)}</h3>
                          <p className={styles.lineMeta}>{[getShopPackLabel(line.slug, line.flavor) ?? line.product.format, wholeBoxes(line.slug, line.quantity)].filter(Boolean).join(", ")}</p>
                          <div className={styles.lineControls}>
                            <div className={styles.quantity} role="group" aria-label={`${label} quantity`}>
                              <button type="button" disabled={pending} aria-label={`Decrease ${label} quantity`} onClick={() => setCartItemQuantity(line.slug, line.flavor, line.quantity - 1)}>−</button>
                              <QuantityInput label={`${label} quantity`} value={line.quantity} disabled={pending} onChange={next => setCartItemQuantity(line.slug, line.flavor, next)} />
                              <button type="button" disabled={pending || line.quantity >= SHOP_MAX_QUANTITY} aria-label={`Increase ${label} quantity`} onClick={() => setCartItemQuantity(line.slug, line.flavor, line.quantity + 1)}>+</button>
                            </div>
                            <button type="button" className={styles.remove} disabled={pending} aria-label={`Remove ${label}`} onClick={() => removeLine(line.slug, line.flavor, line.quantity, label)}>
                              <Trash size={16} /> Remove
                            </button>
                          </div>
                        </div>
                        <strong className={styles.linePrice}>{line.unitAmount === null ? "" : <>{formatShopMoney(lineInclVat(line.unitAmount, line.quantity))}<small>incl. VAT</small></>}</strong>
                      </li>
                    );
                  })}
                </ul>
                {requestLines.length > 0 && (
                  <div className={styles.requests}>
                    <h3>Price on request: we&apos;ll send a quote on WhatsApp</h3>
                    <ul>
                      {requestLines.map(line => (
                        <li key={shopBasketKey(line)}>
                          <span>{lineTitle(line.product.name, line.flavor)} x {line.quantity}</span>
                          <button type="button" className={styles.remove} disabled={pending} aria-label={`Remove ${lineTitle(line.product.name, line.flavor)}`} onClick={() => removeLine(line.slug, line.flavor, line.quantity, lineTitle(line.product.name, line.flavor))}><Trash size={16} /> Remove</button>
                        </li>
                      ))}
                    </ul>
                    <p>{pricedLines.length ? "They are not in the total. The quote request goes to our team with your order." : "Send the request and our team will reply with prices."}</p>
                  </div>
                )}
              </section>

              <section className={styles.totalsBlock} aria-label="Order total">
                {uae && freeDelivery && FREE_FROM > 0 && (
                  <div className={styles.freeBar}>
                    <p>{freeDelivery.free ? "Free delivery on this order" : `${formatShopMoney(freeDelivery.left)} more for free delivery`}</p>
                    <div className={styles.track} role="progressbar" aria-label="Products towards free delivery" aria-valuemin={0} aria-valuemax={freeDelivery.target / 100}
                      aria-valuenow={freeDelivery.shown / 100}><span style={{ width: `${(freeDelivery.shown / freeDelivery.target) * 100}%` }} /></div>
                  </div>
                )}
                {uae && (
                  <div className={styles.delivery}>
                    <strong>Standard, next working day</strong>
                    <span>{quote.shippingIncl === null ? "To confirm" : quote.shippingIncl === 0 ? "Free" : formatShopMoney(quote.shippingIncl)}</span>
                    <small>Arrives {estimate.label}. Free from {UAE_FREE_DELIVERY_FROM_LABEL}.</small>
                  </div>
                )}
                <dl className={styles.totals}>
                  <div><dt>Products</dt><dd>{quote.subtotalIncl === null ? "To confirm" : formatShopMoney(quote.subtotalIncl)}</dd></div>
                  <div><dt>Delivery</dt><dd>{quote.shippingIncl === null ? "To confirm" : quote.shippingIncl === 0 ? "Free" : formatShopMoney(quote.shippingIncl)}</dd></div>
                  <div className={styles.totalLine}><dt>Total</dt><dd>{totalLabel}</dd></div>
                  <div className={styles.vatNote}><dt>Includes VAT 5%</dt><dd>{quote.vat === null ? "To confirm" : formatShopMoney(quote.vat)}</dd></div>
                </dl>
                {!embeddedMode && (
                  <div ref={payTarget} className={styles.payAction}>
                    {!quote.ready && <p className={styles.note}>{quote.reason || "Prices and delivery are confirmed before payment."}</p>}
                    {hostedMode && paymentConfig.loaded && !paymentConfig.ready && (
                      <div className={styles.errorBlock}>
                        <p className={styles.note} role="status">Card payment is temporarily unavailable. Your basket has been kept.</p>
                        {/* The button below is switched off, so this is the way to finish the order. */}
                        <p className={styles.errorActions}>
                          <a className="ds-btn-secondary" data-pay-fallback href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(whatsappOrderText(lines.map((line) => ({ name: lineTitle(line.product.name, line.flavor), quantity: line.quantity })), quote.total === null ? null : formatShopMoney(quote.total)))}`} target="_blank" rel="noopener noreferrer">Order on WhatsApp</a>
                        </p>
                      </div>
                    )}
                    {error && <p className={styles.error} role="alert">{error}</p>}
                    <button className="ds-btn-primary" type="submit" disabled={pending || (hostedMode && !paymentConfig.ready)}>{pending ? "Please wait…" : cta}</button>
                    <p className={styles.terms}>By placing the order you agree to the <SiteLink href={`/${country.toLowerCase()}/terms`}>Terms</SiteLink> and <SiteLink href={`/${country.toLowerCase()}/privacy`}>Privacy Policy</SiteLink>. See <SiteLink href={`/${country.toLowerCase()}/delivery-returns`}>delivery and returns</SiteLink>.</p>
                  </div>
                )}
              </section>

              {suggestions.length > 0 && (
                <section className={styles.upsell} aria-labelledby="checkout-upsell-title">
                  <h2 id="checkout-upsell-title">You can also add</h2>
                  <ul>
                    {suggestions.map(item => (
                      <li key={`${item.product.slug}-${item.flavor}`}>
                        <div className={styles.thumb}><ShopPackImage product={item.product} flavor={item.flavor} sizes="56px" /></div>
                        <div className={styles.upsellCopy}>
                          <span className={styles.lineName}>{lineTitle(item.product.name, item.flavor)}</span>
                          <span className={styles.lineMeta}>{formatShopMoney(withVat(item.unitAmount))} incl. VAT{item.pack ? `, ${item.pack.replace(/\s+pouch$/, "")}` : ""}</span>
                        </div>
                        <button type="button" className="ds-btn-secondary ds-btn-sm" disabled={pending}
                          aria-label={`Add ${lineTitle(item.product.name, item.flavor)}`}
                          onClick={() => { if (addCartItem(item.product.slug, item.flavor, 1)) trackAddToCart({ line: item.product.slug, flavour: item.flavor, name: item.product.name, unitAmount: withVat(item.unitAmount), source: "checkout_upsell" }); }}>
                          <Plus /> Add
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </aside>

            {!payVisible && (
              <div className={styles.payBar} role="region" aria-label="Order total">
                <span><small>Total</small><strong>{totalLabel}</strong></span>
                <button type="submit" className="ds-btn-primary" disabled={pending || (hostedMode && !paymentConfig.ready)}>
                  {embeddedMode ? "Pay" : quoteNeeded ? "Request quote" : invoiceMode ? "Place order" : "Pay"}
                </button>
              </div>
            )}
          </form>
        )}
      </main>
    </div>
  );
}

function Header({ shopHref }: { shopHref: string }) {
  return (
    <header className={styles.header}>
      <SiteLink href={shopHref} className={styles.logo} aria-label="The Base, shop"><BrandMarkVertical /></SiteLink>
      <span className={styles.secure}><Lock size={16} /> Secure checkout</span>
      <SiteLink href={shopHref} className={styles.back}><ChevronLeft className="ds-chevron" /> Back to shop</SiteLink>
    </header>
  );
}
