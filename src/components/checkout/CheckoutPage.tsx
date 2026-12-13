"use client";

import { useSearchParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/components/cart/useCart";
import { ShopPackImage } from "@/components/shop/ShopPackImage";
import { DeliveryProgress } from "@/components/shop/DeliveryProgress";
import { FlavourPicker, ProductCard } from "@/components/shop/ShopPage";
import { QuantityInput } from "@/components/shop/QuantityInput";
import { BrandLogo } from "@/components/site/BrandLogo";
import { SiteLink } from "@/components/site/SiteLink";
import { useCountryCode } from "@/components/site/useCountryCode";
import { getCheckoutProductId } from "@/data/catalog";
import { DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { getShopProduct, SHOP_MAX_QUANTITY, SHOP_PRODUCTS, type ShopProduct } from "@/data/shop";
import {
  removeCartItem,
  setCartItemQuantity,
} from "@/lib/cart-store";
import { rememberPendingCheckout } from "@/lib/checkout-session";
import { submitShopQuoteRequest } from "@/lib/shop-lead";
import { formatShopMoney, withVat, getShopQuote, getShopUnitAmount, getShopPriceRange, getShopPackLabel, hasPayableVariants, SHOP_ORDER_PAYMENTS_READY, UAE_DELIVERY_TIMING } from "@/lib/shop-payment";
import { combineShopBaskets, shopBasketKey } from "@/lib/shop-basket";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { stripeSessionMode } from "@/lib/stripe-mode";
import { useShopPaymentConfig } from "./useShopPaymentConfig";
import styles from "./CheckoutPage.module.css";
import { trackEvent } from "@/lib/tracking";
import { ChevronLeft } from "@/components/site/Icons";

type Fields = {
  name: string;
  phone: string;
  email: string;
  company: string;
  emirate: string;
  city: string;
  street: string;
  unit: string;
};
type FieldDefinition = {
  key: keyof Fields;
  label: string;
  required?: boolean;
  type?: "email" | "tel";
  autoComplete?: string;
  placeholder?: string;
  options?: readonly string[];
  maxLength?: number;
};
type FieldErrors = Partial<Record<keyof Fields | "consent", string>>;

const INITIAL_FIELDS: Fields = {
  name: "", phone: "", email: "", company: "", emirate: "", city: "",
  street: "", unit: "",
};
const CONTACT_FIELDS: readonly FieldDefinition[] = [
  { key: "name", label: "Full name", required: true, autoComplete: "name", maxLength: 120 },
  { key: "phone", label: "Mobile", type: "tel", required: true, autoComplete: "tel", placeholder: "+971", maxLength: 40 },
  { key: "email", label: "Email", type: "email", required: true, autoComplete: "email", placeholder: "name@cafe.com", maxLength: 254 },
  { key: "company", label: "Company and TRN (optional)", autoComplete: "organization", placeholder: "For tax invoice" },
];
const ADDRESS_FIELDS: readonly FieldDefinition[] = [
  { key: "emirate", label: "Emirate", required: true, autoComplete: "address-level1", placeholder: "Select an Emirate",
    options: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"] },
  { key: "city", label: "Area", required: true, placeholder: "Al Quoz", autoComplete: "address-level2" },
  { key: "street", label: "Street, building", required: true, autoComplete: "address-line1", maxLength: 240 },
  { key: "unit", label: "Unit or shop no. (optional)", autoComplete: "address-line2", maxLength: 120 },
];
const COUNTRY_NAMES = new Map(DISTRIBUTOR_MARKETS.map(({ code, name }) => [code, name]));
const SUGGESTED_PRODUCTS = SHOP_PRODUCTS.filter(product =>
  product.image && product.flavors.length > 0 && getShopPriceRange(product.slug) !== null
);

function shuffleSuggestions() {
  const products = [...SUGGESTED_PRODUCTS];
  for (let index = products.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [products[index], products[other]] = [products[other], products[index]];
  }
  return products;
}
const SHIPPING_METHODS = [
  { id: "standard", name: "Standard", description: "Delivery time and cost confirmed before payment" },
  { id: "express", name: "Express", description: "Availability and cost confirmed for your address" },
] as const;
function validateFields(values: Fields, definitions: readonly FieldDefinition[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of definitions) {
    if (field.required && !values[field.key].trim()) errors[field.key] = "This field is required.";
  }
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  const phoneDigits = values.phone.replace(/\D/g, "");
  if (values.phone.trim() && (!/^\+?[\d\s().-]+$/.test(values.phone.trim()) ||
    phoneDigits.length < 7 || phoneDigits.length > 15)) {
    errors.phone = "Enter a valid phone number, including the country code.";
  }
  return errors;
}

function stripeCheckoutUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com" &&
      !url.username && !url.password && !url.port ? url.href : null;
  } catch {
    return null;
  }
}

function CheckoutField({ field, value, error, disabled, onChange }: {
  field: FieldDefinition;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (key: keyof Fields, value: string) => void;
}) {
  const id = `checkout-${field.key}`;
  const controlProps = {
    id, name: field.key, value, required: field.required, autoComplete: field.autoComplete, disabled,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  return (
    <label className={styles.field} htmlFor={id}>
      <span>{field.label}</span>
      {field.options ? <select {...controlProps} onChange={event => onChange(field.key, event.target.value)}>
        <option value="" disabled>{field.placeholder}</option>
        {field.options.map(option => <option key={option}>{option}</option>)}
      </select> : <input
        {...controlProps}
        type={field.type ?? "text"}
        placeholder={field.placeholder}
        maxLength={field.maxLength ?? 160}
        onChange={(event) => onChange(field.key, event.target.value)}
      />}
      {error && <span id={`${id}-error`} className={styles.fieldError}>{error}</span>}
    </label>
  );
}

export function CheckoutPage() {
  const searchParams = useSearchParams();
  const routeCountry = useCountryCode();
  const requestedCountry = searchParams.get("country")?.toUpperCase();
  const country = requestedCountry && COUNTRY_NAMES.has(requestedCountry) ? requestedCountry : routeCountry;
  const paidCart = useCart();
  const paymentConfig = useShopPaymentConfig();
  const kind = "products";
  const items = useMemo(() => combineShopBaskets(country, paidCart.items, []), [country, paidCart.items]);
  const cart = { ready: paidCart.ready, items };
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [consent, setConsent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(false);
  const [suggestedProducts] = useState(shuffleSuggestions);
  const [suggestion, setSuggestion] = useState<ShopProduct | null>(null);
  const closeSuggestion = useCallback(() => setSuggestion(null), []);
  const quantities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(item.slug, (counts.get(item.slug) ?? 0) + item.quantity);
    return counts;
  }, [items]);
  const checkoutAttempt = useRef<{ payload: string; key: string } | null>(null);

  const lines = useMemo(() => cart.items.flatMap((item) => {
    const product = getShopProduct(item.slug);
    return product ? [{ ...item, product, unitAmount: getShopUnitAmount(item.slug, undefined, item.flavor) }] : [];
  }), [cart.items]);
  const quote = useMemo(() => getShopQuote({ kind, country, shippingMethod, items: cart.items }),
    [kind, country, shippingMethod, cart.items]);
  const quoteNeeded = !SHOP_ORDER_PAYMENTS_READY || !quote.ready || !hasPayableVariants(kind, items)
    || items.length + (quote.shipping ? 1 : 0) > 100 || (quote.total ?? 0) > 99_999_999;
  const shopHref = `/${country.toLowerCase()}/shop`;
  const empty = cart.ready && lines.length === 0;
  const cancelled = searchParams.get("canceled") === "1" || searchParams.get("stripe_checkout") === "cancelled";
  const subtotalLabel = quote.subtotal === null ? "To be confirmed" : formatShopMoney(quote.subtotal);
  const shippingLabel = quote.shipping === null ? "To be confirmed" : quote.shipping === 0 ? "Free" : formatShopMoney(quote.shipping);
  const totalLabel = quote.total === null ? "Awaiting quote" : formatShopMoney(quote.total);
  const submitLabel = pending ? "Please wait…" : quoteNeeded ? "Request order quote" : "Continue to secure payment";
  const caption = quoteNeeded ? "Our team confirms your order before payment." : "You will continue to secure payment on Stripe.";

  // GA4 begin_checkout, once per visit to the checkout with a filled basket.
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !cart.ready || lines.length === 0) return;
    checkoutTracked.current = true;
    trackEvent("begin_checkout", {
      currency: "AED",
      value: quote.total === null ? undefined : quote.total / 100,
      items: lines.map((line) => ({ item_id: line.product.slug, item_name: line.product.name, item_variant: line.flavor, quantity: line.quantity })),
    });
  }, [cart.ready, lines, quote.total]);

  function updateField(key: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !cart.ready) return;
    const form = event.currentTarget;
    const errors = validateFields(fields, [...CONTACT_FIELDS, ...ADDRESS_FIELDS]);
    if (!consent) errors.consent = "Please agree to the Privacy Policy.";
    setFieldErrors(errors);
    setError("");
    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      const control = form.elements.namedItem(firstInvalid);
      if (control instanceof HTMLElement) control.focus();
      setError("Please check the highlighted fields.");
      return;
    }
    if (empty || lines.length !== cart.items.length) {
      setError(empty ? "Add products before continuing." : "Please review the products in your basket.");
      return;
    }

    const customer = {
      name: fields.name.trim(), phone: fields.phone.trim(), email: fields.email.trim(),
      company: fields.company.trim(), emirate: fields.emirate, city: fields.city.trim(), street: fields.street.trim(),
      unit: fields.unit.trim(),
    };
    setPending(true);
    try {
      if (quoteNeeded) {
        const result = await submitShopQuoteRequest({ country, items, customer, consent, shippingMethod, kind });
        if (!result.ok) throw new Error(result.message || "Your request could not be sent. Please try again.");
        setCompleted(true);
      } else {
        if (!paymentConfig.ready) throw new Error("Card payment is temporarily unavailable. Your basket has been kept.");
        const payload = JSON.stringify({
          kind, country, currency: "aed", shippingMethod, email: customer.email, customer, consent,
          attribution: { ...getFirstTouchAttribution(), currentPage: window.location.href },
          items: cart.items.map((item) => ({ productId: getCheckoutProductId(item.slug) ?? item.slug,
            flavor: item.flavor, quantity: item.quantity, kind: item.kind })),
        });
        if (checkoutAttempt.current?.payload !== payload) checkoutAttempt.current = { payload, key: crypto.randomUUID() };
        const response = await fetch("/api/checkout/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Idempotency-Key": checkoutAttempt.current.key },
          body: payload,
        });
        const body = await response.json().catch(() => null);
        const url = stripeCheckoutUrl(body?.checkout?.url);
        const sessionId = body?.checkout?.sessionId;
        if (["CHECKOUT_KEY_REUSED", "CHECKOUT_EXPIRED"].includes(body?.error?.code)) checkoutAttempt.current = null;
        if (!response.ok || body?.ok !== true || typeof body.checkout?.testMode !== "boolean" || !url || typeof sessionId !== "string" ||
          stripeSessionMode(sessionId) !== paymentConfig.mode || body.checkout.testMode !== (paymentConfig.mode === "test")) {
          throw new Error(body?.error?.message || "Secure checkout is temporarily unavailable. Your cart has been kept.");
        }
        rememberPendingCheckout(sessionId, kind, cart.items);
        window.location.assign(url);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your request could not be sent. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={`tbb ${styles.page}`}>
      <header className={styles.header}>
        <SiteLink href={shopHref} className={styles.logo} aria-label="The Base, shop"><BrandLogo /></SiteLink>
        <SiteLink href={shopHref} className={styles.back}><ChevronLeft className="ds-chevron" /> Back to shop</SiteLink>
      </header>
      {completed ? (
        <main className={styles.success} aria-live="polite">
          <span className={styles.successMark} aria-hidden="true">✓</span>
          <h1 className={styles.title}>Request received</h1>
          <p>A manager will confirm product prices and delivery for your address before payment. Your products remain in your cart.</p>
          <SiteLink href={shopHref} className={styles.backButton}>Back to shop</SiteLink>
        </main>
      ) : (
        <main className={styles.main}>
          <div className={styles.heading}>
            <h1 className={styles.title}>Checkout</h1>
          </div>
          {cancelled && <p className={styles.quoteNote} role="status">Checkout was cancelled. Your basket has been kept.</p>}
          {!cart.ready ? <p role="status">Preparing your cart…</p> : empty ? (
            <section className={styles.empty}>
              <h2>Your cart is empty</h2>
              <p>Choose products, flavours and quantities in the shop.</p>
              <SiteLink href={shopHref} className={styles.backButton}>Go to shop</SiteLink>
            </section>
          ) : (
            <form className={styles.grid} onSubmit={submit} noValidate aria-busy={pending}>
              <section className={styles.basket} aria-label="Items in your order">
                {country === "AE" && quote.subtotal !== null && <DeliveryProgress subtotal={quote.subtotal} />}
                <div className={styles.lines}>{lines.map((line) => {
                  const label = `${line.product.name} ${line.flavor}`;
                  return (
                  <article key={shopBasketKey(line)} className={styles.line} data-checkout-line-kind={line.kind}>
                    <div className={styles.thumb}>
                      <ShopPackImage product={line.product} sizes="(max-width: 559px) 72px, 104px" />
                    </div>
                    <div className={styles.lineCopy}>
                      <h3>{line.product.name}</h3><p><span>{line.flavor}</span><span>{` · ${getShopPackLabel(line.slug, line.flavor) ?? line.product.format}`}</span></p>
                      <div className={styles.quantity} role="group" aria-label={`${label} quantity`}>
                        <button type="button" disabled={pending} aria-label={`Decrease ${label} quantity`} onClick={() => setCartItemQuantity(line.slug, line.flavor, line.quantity - 1)}>−</button>
                        <QuantityInput label={`${label} quantity`} value={line.quantity} disabled={pending} onChange={(next) => setCartItemQuantity(line.slug, line.flavor, next)} />
                        <button type="button" disabled={pending || line.quantity >= SHOP_MAX_QUANTITY} aria-label={`Increase ${label} quantity`} onClick={() => setCartItemQuantity(line.slug, line.flavor, line.quantity + 1)}>+</button>
                      </div>
                      <button type="button" className={styles.remove} disabled={pending} aria-label={`Remove ${label}`} onClick={() => removeCartItem(line.slug, line.flavor)}>Remove</button>
                    </div>
                    <strong className={styles.linePrice}>{line.unitAmount === null ? "Price to confirm" : <>{formatShopMoney(withVat(line.unitAmount) * line.quantity)} incl. VAT<small style={{ display: "block", fontWeight: 400, fontSize: "0.8125rem", opacity: 0.7 }}>{formatShopMoney(line.unitAmount * line.quantity)} excl. VAT</small></>}</strong>
                  </article>
                ); })}</div>
                <section className={styles.suggestions} aria-labelledby="checkout-suggestions-title">
                  <h2 id="checkout-suggestions-title">You can also add:</h2>
                  <div className={styles.productRail} tabIndex={0} role="region" aria-label="Suggested products">
                    {suggestedProducts.map(product => <ProductCard key={product.slug} product={product}
                      count={quantities.get(product.slug) ?? 0} disabled={pending} onChoose={() => setSuggestion(product)} />)}
                  </div>
                </section>
              </section>
              <div className={styles.sections}>
                <section className={styles.section} aria-labelledby="checkout-contact-title">
                  <h2 id="checkout-contact-title">Contact</h2>
                  <div className={styles.fields}>{CONTACT_FIELDS.map((field) => <CheckoutField key={field.key} field={field} value={fields[field.key]} error={fieldErrors[field.key]} disabled={pending} onChange={updateField} />)}</div>
                </section>
                <section className={styles.section} aria-labelledby="checkout-address-title">
                  <h2 id="checkout-address-title">Delivery address</h2>
                  <div className={styles.fields}>{ADDRESS_FIELDS.map((field) => <CheckoutField key={field.key} field={field} value={fields[field.key]} error={fieldErrors[field.key]} disabled={pending} onChange={updateField} />)}</div>
                </section>
              </div>
              <section className={styles.section} aria-labelledby="checkout-delivery-title">
                <h2 id="checkout-delivery-title">Delivery</h2>
                <div className={styles.choices}>
                  {SHIPPING_METHODS.map((option) => (
                    <label className={styles.choice} key={option.id}>
                      <input type="radio" name="shippingMethod" value={option.id} checked={shippingMethod === option.id} disabled={pending} onChange={() => setShippingMethod(option.id)} />
                      <span><strong>{option.name}</strong><span>{option.description}</span></span>
                    </label>
                  ))}
                </div>
              </section>
              <aside className={styles.summary} aria-labelledby="order-summary-title">
                <div className={styles.summaryHead}><h2 id="order-summary-title">Your order</h2></div>
                <dl className={styles.totals}>
                  <div><dt>Subtotal, excl. VAT</dt><dd>{subtotalLabel}</dd></div>
                  <div><dt>Delivery, excl. VAT</dt><dd>{shippingLabel}</dd></div>
                  <div><dt>VAT (5%)</dt><dd>{quote.vat === null ? "To be confirmed" : formatShopMoney(quote.vat)}</dd></div>
                  <div className={styles.totalLine}><dt>Total</dt><dd>{totalLabel}</dd></div>
                </dl>
                <div className={styles.orderActions}>
                  {country === "AE" && <p className={styles.quoteNote}>{UAE_DELIVERY_TIMING}</p>}
                  {!quote.ready && <p className={styles.quoteNote}>{quote.reason || "Product prices and delivery must be confirmed before payment. Request an exact quote below."}</p>}
                  {!quoteNeeded && paymentConfig.loaded && !paymentConfig.ready && <p className={styles.quoteNote} role="status">Card payment is temporarily unavailable. Your basket has been kept.</p>}
                  <label className={styles.consent}>
                    <input type="checkbox" name="consent" checked={consent} disabled={pending} required aria-invalid={fieldErrors.consent ? true : undefined} aria-describedby={fieldErrors.consent ? "checkout-consent-error" : undefined} onChange={(event) => { setConsent(event.target.checked); setFieldErrors((current) => ({ ...current, consent: undefined })); }} />
                    <span>I agree to the <SiteLink href={`/${country.toLowerCase()}/privacy`}>Privacy Policy</SiteLink>.</span>
                  </label>
                  {fieldErrors.consent && <p id="checkout-consent-error" className={styles.fieldError}>{fieldErrors.consent}</p>}
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button className={styles.submit} type="submit" disabled={pending || (!quoteNeeded && !paymentConfig.ready)}>{submitLabel}</button>
                  <p className={styles.caption}>{caption}</p>
                </div>
              </aside>
            </form>
          )}
        </main>
      )}
      {suggestion && <FlavourPicker product={suggestion} items={paidCart.items} totalLines={items.length} onClose={closeSuggestion} />}
    </div>
  );
}
