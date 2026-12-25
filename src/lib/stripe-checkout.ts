import { isEmailAddress } from "./contact-format";
import type Stripe from "stripe";
import { getCheckoutProductId } from "@/data/catalog";
import { SAMPLE_PRODUCTS } from "@/data/sample-flavours";
import { isShopQuantity, SHOP_MAX_LINES } from "./shop-limits";
import {
  getShopQuote, isShopCountry,
  type ShopCheckoutKind, type ShopPaymentPricing, type ShopShippingMethod,
} from "@/lib/shop-payment";
import { prepareOrderSnapshot, type OrderSnapshot, type OrderStore } from "./shop-order";
import { parseFirstTouchAttribution, type FirstTouchAttribution } from "./leads";
import { isAllowedStripeHost, isStripeKey, isStripeSessionId, stripeIntegration, type StripePolicy } from "./stripe-mode";
import { getShopProduct } from "@/data/shop";
import { getShopPackLabel, getShopUnitAmount } from "./shop-payment";
import { CHECKOUT_PROTOCOL, CHECKOUT_SUBMIT_TEXT, SESSION_LIFETIME_SECONDS, shippingVat, stripeLineName } from "./checkout-stripe-shape";

const MAX_CHECKOUT_BODY_BYTES = 16 * 1024;

export const STRIPE_CATALOG = Object.freeze(Object.fromEntries(SAMPLE_PRODUCTS.map(product => [
  getCheckoutProductId(product.slug) ?? product.slug,
  { slug: product.slug, name: product.name, flavors: product.flavours },
])));

export type ShopCustomer = Readonly<{
  name: string; email: string; phone: string;
  businessType?: string; company?: string; website?: string; emirate?: string;
  city?: string; street?: string; postalCode?: string; unit?: string; trn?: string; notes?: string;
}>;
// "embedded": Stripe Embedded Checkout on /checkout collects contact, address and payment.
// "hosted": our form collects contact and address; Stripe's hosted page only takes payment.
export type CheckoutUiMode = "embedded" | "hosted";
export type ValidatedCheckout = Readonly<{
  kind: ShopCheckoutKind; country: string; shippingMethod: ShopShippingMethod;
  uiMode: CheckoutUiMode;
  customer: ShopCustomer;
  attribution?: FirstTouchAttribution & { currentPage: string };
  items: readonly Readonly<{ slug: string; name: string; flavor: string; quantity: number; kind: ShopCheckoutKind }>[];
  // Products without a price in the basket: quoted on WhatsApp, sent with the order as a lead.
  priceRequests?: readonly Readonly<{ slug: string; name: string; flavor: string; quantity: number }>[];
}>;
export type StripeCheckoutSessionResult = Readonly<{ id: string; url: string | null; livemode: boolean; client_secret?: string | null; ui_mode?: string | null }>;
export type StripeCheckoutClient = Readonly<{
  createSession: (params: Stripe.Checkout.SessionCreateParams, options: Stripe.RequestOptions) => Promise<StripeCheckoutSessionResult>;
  retrieveTaxRate?: (id: string) => Promise<Stripe.TaxRate>;
  retrieveSession?: (id: string) => Promise<StripeCheckoutSessionResult & { status: string | null; payment_status: string }>;
}>;
export type StripeCheckoutDependencies = StripePolicy & Readonly<{
  secretKey?: string;
  createClient: (secretKey: string) => StripeCheckoutClient;
  createRequestId?: () => string;
  pricing?: ShopPaymentPricing;
  orderReceiverReady?: boolean;
  orders?: OrderStore;
  taxRateId?: string;
  prepareSnapshot?: (data: ValidatedCheckout, taxRateId: string) => OrderSnapshot;
}>;

const CUSTOMER_LIMITS = {
  name: 120, email: 254, phone: 40, businessType: 80, company: 160, website: 240,
  emirate: 80, city: 120, street: 240, postalCode: 32, unit: 120, trn: 64, notes: 500,
} as const;
const FORBIDDEN_PRICE_FIELDS = new Set([
  "amount", "amount_total", "price", "priceId", "price_id", "total", "subtotal", "unitAmount", "unit_amount",
  "shipping", "shippingAmount", "shippingFee", "shipping_fee", "tax", "vat", "discount", "discounts",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validEmail(value: unknown): value is string {
  return typeof value === "string" && value === value.trim() && isEmailAddress(value);
}

function validateCustomer(input: unknown): ShopCustomer | null {
  if (!isRecord(input)) return null;
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(CUSTOMER_LIMITS, key) || typeof value !== "string"
      || value.length > CUSTOMER_LIMITS[key as keyof typeof CUSTOMER_LIMITS] || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) return null;
  }
  if (typeof input.name !== "string" || !input.name.trim() || !validEmail(input.email)
    || typeof input.phone !== "string" || !/^\+?[\d\s().-]{7,40}$/.test(input.phone)) return null;
  const digits = input.phone.replace(/\D/g, "").length;
  if (digits < 7 || digits > 15) return null;
  return Object.fromEntries(Object.entries(input).map(([key, value]) => [key, (value as string).trim()])) as ShopCustomer;
}

const EXTRA_FIELDS = ["businessType", "company", "trn", "notes"] as const;

// Embedded Checkout: Stripe collects name, email, phone and address. Our form only adds these.
function validateExtras(input: unknown): ShopCustomer | null {
  if (input === undefined) return { name: "", email: "", phone: "" };
  if (!isRecord(input)) return null;
  const extras: Record<string, string> = { name: "", email: "", phone: "" };
  for (const [key, value] of Object.entries(input)) {
    if (!(EXTRA_FIELDS as readonly string[]).includes(key) || typeof value !== "string"
      || value.length > CUSTOMER_LIMITS[key as keyof typeof CUSTOMER_LIMITS] || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) return null;
    if (value.trim()) extras[key] = value.trim();
  }
  return extras as ShopCustomer;
}

function validateCheckoutPayload(input: unknown): { ok: true; data: ValidatedCheckout } | { ok: false; code: string } {
  if (!isRecord(input)) return { ok: false, code: "INVALID_CHECKOUT_PAYLOAD" };
  if (Object.keys(input).some(key => FORBIDDEN_PRICE_FIELDS.has(key))) return { ok: false, code: "CLIENT_PRICE_FORBIDDEN" };
  if (input.consent !== true) return { ok: false, code: "INVALID_CONSENT" };
  if (input.kind !== "products") return { ok: false, code: "INVALID_CHECKOUT_KIND" };
  if (typeof input.currency !== "string" || input.currency.toLowerCase() !== "aed") return { ok: false, code: "UNSUPPORTED_CURRENCY" };
  if (typeof input.country !== "string" || !isShopCountry(input.country)) return { ok: false, code: "INVALID_COUNTRY" };
  if (input.shippingMethod !== "standard" && input.shippingMethod !== "express") return { ok: false, code: "INVALID_SHIPPING_METHOD" };
  const uiMode: CheckoutUiMode = input.uiMode === "embedded" ? "embedded" : "hosted";
  if (input.uiMode !== undefined && input.uiMode !== "embedded" && input.uiMode !== "hosted") return { ok: false, code: "INVALID_UI_MODE" };
  const customer = uiMode === "embedded" ? validateExtras(input.extras) : validateCustomer(input.customer);
  if (!customer) return { ok: false, code: "INVALID_CUSTOMER" };
  if (uiMode === "embedded" && input.customer !== undefined) return { ok: false, code: "INVALID_CUSTOMER" };
  if (input.email !== undefined && (!validEmail(input.email) || input.email !== customer.email)) return { ok: false, code: "INVALID_EMAIL" };
  if (!Array.isArray(input.items) || !input.items.length || input.items.length > SHOP_MAX_LINES) return { ok: false, code: "INVALID_ITEMS" };

  const seen = new Set<string>();
  const items: ValidatedCheckout["items"][number][] = [];
  for (const item of input.items) {
    if (!isRecord(item)) return { ok: false, code: "INVALID_ITEM" };
    if (Object.keys(item).some(key => FORBIDDEN_PRICE_FIELDS.has(key))) return { ok: false, code: "CLIENT_PRICE_FORBIDDEN" };
    if (typeof item.productId !== "string") return { ok: false, code: "INVALID_PRODUCT" };
    const slug = Object.hasOwn(STRIPE_CATALOG, item.productId) ? STRIPE_CATALOG[item.productId].slug : item.productId;
    const product = SAMPLE_PRODUCTS.find(product => product.slug === slug);
    if (!product) return { ok: false, code: "INVALID_PRODUCT" };
    if (typeof item.flavor !== "string" || !product.flavours.includes(item.flavor)) return { ok: false, code: "INVALID_FLAVOR" };
    const kind = item.kind ?? input.kind;
    if (kind !== "products") return { ok: false, code: "INVALID_ITEM_KIND" };
    const key = JSON.stringify([kind, product.slug, item.flavor]);
    if (seen.has(key)) return { ok: false, code: "DUPLICATE_LINE" };
    if (!isShopQuantity(item.quantity)) return { ok: false, code: "INVALID_QUANTITY" };
    seen.add(key);
    items.push({ slug: product.slug, name: product.name, flavor: item.flavor, quantity: item.quantity, kind });
  }
  const priceRequests: NonNullable<ValidatedCheckout["priceRequests"]>[number][] = [];
  if (input.priceRequests !== undefined) {
    if (!Array.isArray(input.priceRequests) || input.priceRequests.length > 20) return { ok: false, code: "INVALID_PRICE_REQUESTS" };
    for (const item of input.priceRequests) {
      if (!isRecord(item) || typeof item.productId !== "string" || typeof item.flavor !== "string" || !isShopQuantity(item.quantity)) return { ok: false, code: "INVALID_PRICE_REQUESTS" };
      const slug = Object.hasOwn(STRIPE_CATALOG, item.productId) ? STRIPE_CATALOG[item.productId].slug : item.productId;
      const product = SAMPLE_PRODUCTS.find(entry => entry.slug === slug);
      if (!product || !product.flavours.includes(item.flavor) || getShopUnitAmount(slug, undefined, item.flavor) !== null) return { ok: false, code: "INVALID_PRICE_REQUESTS" };
      priceRequests.push({ slug, name: product.name, flavor: item.flavor, quantity: item.quantity });
    }
  }
  let attribution: ValidatedCheckout["attribution"];
  if (input.attribution !== undefined) {
    const parsed = parseFirstTouchAttribution(input.attribution);
    const currentPage = isRecord(input.attribution) ? input.attribution.currentPage : undefined;
    if (!parsed || typeof currentPage !== "string" || currentPage.length > 2048 || !/^https?:\/\//.test(currentPage)) return { ok: false, code: "INVALID_ATTRIBUTION" };
    attribution = { ...parsed, currentPage };
  }
  return { ok: true, data: { kind: input.kind, country: input.country, shippingMethod: input.shippingMethod, uiMode, customer, items,
    ...(priceRequests.length ? { priceRequests } : {}), ...(attribution ? { attribution } : {}) } };
}

export function stripeApiError(status: number, code: string, message: string) {
  return Response.json({ ok: false, error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

function validCheckoutUrl(value: string | null) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.host === "checkout.stripe.com" && !url.username && !url.password;
  } catch { return false; }
}

export async function handleStripeCheckout(request: Request, dependencies: StripeCheckoutDependencies) {
  const url = new URL(request.url);
  const mode = dependencies.mode ?? "test";
  const live = mode === "live";
  if (!isAllowedStripeHost(url, dependencies)) return stripeApiError(403, "STRIPE_HOST_REJECTED", "Secure checkout is unavailable on this hostname.");
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return stripeApiError(403, "CHECKOUT_ORIGIN_REJECTED", "The checkout request origin is invalid.");
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return stripeApiError(415, "INVALID_CONTENT_TYPE", "The checkout request must be JSON.");
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_CHECKOUT_BODY_BYTES) return stripeApiError(413, "PAYLOAD_TOO_LARGE", "The request body is too large.");
  let input: unknown;
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > MAX_CHECKOUT_BODY_BYTES) return stripeApiError(413, "PAYLOAD_TOO_LARGE", "The request body is too large.");
    input = JSON.parse(body);
  } catch { return stripeApiError(400, "INVALID_JSON", "The request body must be valid JSON."); }
  const validation = validateCheckoutPayload(input);
  if (!validation.ok) return stripeApiError(422, validation.code, "Please review the checkout details.");
  const data = validation.data;
  const quote = getShopQuote(data, dependencies.pricing);
  if (!quote.ready) return stripeApiError(503, "CHECKOUT_PRICING_NOT_CONFIGURED", quote.reason ?? "Prices and delivery need to be confirmed before payment.");
  const secretKey = dependencies.secretKey?.trim();
  if (!secretKey) return stripeApiError(503, "STRIPE_NOT_CONFIGURED", "Secure checkout is not configured.");
  if (!isStripeKey(secretKey, mode)) return stripeApiError(503, "STRIPE_MODE_KEY_REQUIRED", "The Stripe key does not match the configured payment mode.");
  if (!dependencies.orderReceiverReady || !dependencies.orders) return stripeApiError(503, "ORDER_RECEIVER_NOT_READY", "Please send your order request. Card checkout is not available yet.");
  const taxRateId = dependencies.taxRateId ?? "";
  if (quote.vat !== 0 && !/^txr_[A-Za-z0-9]+$/.test(taxRateId)) return stripeApiError(503, "STRIPE_VAT_NOT_CONFIGURED", "VAT must be configured for secure card checkout.");

  const checkoutKey = request.headers.get("Idempotency-Key") ?? dependencies.createRequestId?.() ?? crypto.randomUUID();
  if (!/^[A-Za-z0-9_-]{8,100}$/.test(checkoutKey)) return stripeApiError(422, "INVALID_CHECKOUT_KEY", "Please retry checkout.");
  const requestId = `tb_${mode}_${checkoutKey}`;
  try {
    const client = dependencies.createClient(secretKey);
    if (quote.vat !== 0) {
      const rate = await client.retrieveTaxRate?.(taxRateId);
      if (!rate || rate.livemode !== live || !rate.active || rate.percentage !== 5 || rate.inclusive || rate.country !== "AE") return stripeApiError(503, "STRIPE_VAT_NOT_CONFIGURED", "The approved VAT rate is unavailable.");
    }
    const snapshot = dependencies.prepareSnapshot?.(data, taxRateId) ?? prepareOrderSnapshot(data, taxRateId, dependencies.pricing, mode);
    if ((snapshot.mode ?? "test") !== mode) throw new Error("ORDER_MODE_MISMATCH");
    const order = await dependencies.orders.reserve(checkoutKey, snapshot);
    if (order.state !== "pending") return stripeApiError(409, "CHECKOUT_ALREADY_PAID", "This payment is already being processed. Please check your payment confirmation.");
    const embedded = data.uiMode === "embedded";
    const sessionUsable = (session: StripeCheckoutSessionResult) => embedded
      ? session.ui_mode === "embedded_page" && typeof session.client_secret === "string" && session.client_secret.length > 0
      : validCheckoutUrl(session.url);
    const checkoutResponse = (session: StripeCheckoutSessionResult) => Response.json({ ok: true, checkout: { sessionId: session.id,
      ...(embedded ? { clientSecret: session.client_secret, uiMode: "embedded" } : { url: session.url, uiMode: "hosted" }),
      requestId, currency: "AED", testMode: !live } },
      { status: 201, headers: { "Cache-Control": "no-store" } });
    if (order.sessionId) {
      const existing = await client.retrieveSession?.(order.sessionId);
      if (existing?.status === "expired") return stripeApiError(409, "CHECKOUT_EXPIRED", "This checkout expired. Please retry.");
      if (existing?.status === "complete" || existing?.payment_status === "paid") return stripeApiError(409, "CHECKOUT_ALREADY_PAID", "This payment is already being processed. Please check your payment confirmation.");
      if (!existing || existing.id !== order.sessionId || existing.livemode !== live || !isStripeSessionId(existing.id, mode)) throw new Error("CHECKOUT_SESSION_INVALID");
      // A session of the other kind, or one Stripe returns without a client secret, cannot be resumed: start a fresh attempt.
      if (!sessionUsable(existing)) return stripeApiError(409, "CHECKOUT_EXPIRED", "This checkout changed. Please retry.");
      return checkoutResponse(existing);
    }
    if (Date.now() - order.createdAt > 23 * 60 * 60 * 1000) return stripeApiError(409, "CHECKOUT_REVIEW_REQUIRED", "Please contact the team to check your previous checkout attempt.");
    const delivery = quote.shipping ?? 0;
    const deliveryVat = quote.vat !== 0 ? shippingVat(delivery) : 0;
    const metadata = { tb_request_id: requestId, integration: stripeIntegration(mode), tb_protocol: CHECKOUT_PROTOCOL, tb_order_id: order.id, tb_snapshot_hash: order.hash,
      kind: data.kind, country: data.country, shipping_method: data.shippingMethod, ui_mode: data.uiMode, utm_source: data.attribution?.utm_source ?? "",
      tb_subtotal: String(quote.subtotal), tb_shipping: String(quote.shipping), tb_shipping_vat: String(deliveryVat), tb_vat: String(quote.vat), tb_total: String(quote.total) };
    const { customer } = data;
    const returnUrl = `${url.origin}/${data.country.toLowerCase()}/order/thanks?session_id={CHECKOUT_SESSION_ID}`;
    const goods = snapshot.lines.flatMap((item, index) => item.kind === "delivery" ? [] : [{ item, index }]);
    const params: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      // payment_method_types is left out so Apple Pay, Google Pay and Link follow the Dashboard settings.
      adaptive_pricing: { enabled: false },
      invoice_creation: { enabled: false },
      locale: "auto",
      allow_promotion_codes: true,
      phone_number_collection: { enabled: true },
      tax_id_collection: { enabled: true },
      billing_address_collection: "auto",
      custom_text: { submit: { message: CHECKOUT_SUBMIT_TEXT } },
      expires_at: Math.floor(Date.now() / 1000) + SESSION_LIFETIME_SECONDS,
      line_items: goods.map(({ item, index }) => {
        const product = getShopProduct(item.slug);
        const image = product?.image ? new URL(product.image, url.origin).href : null;
        return { quantity: item.quantity, ...(quote.vat !== 0 && item.kind !== "samples" ? { tax_rates: [taxRateId] } : {}), price_data: {
          currency: "aed", unit_amount: item.unitAmount, tax_behavior: "exclusive" as const,
          product_data: { name: stripeLineName(product?.name ?? item.slug, item.flavor, getShopPackLabel(item.slug, item.flavor)),
            ...(image?.startsWith("https://") ? { images: [image] } : {}),
            metadata: { slug: item.slug, flavor: item.flavor, kind: item.kind, sku: item.sku, tb_index: String(index) } },
        } };
      }),
      shipping_options: [{ shipping_rate_data: {
        type: "fixed_amount", fixed_amount: { amount: delivery + deliveryVat, currency: "aed" },
        display_name: delivery ? "Standard delivery, next working day, incl. VAT" : "Free delivery, next working day",
        delivery_estimate: { minimum: { unit: "business_day", value: 1 }, maximum: { unit: "business_day", value: 2 } },
        metadata: { tb_shipping: String(delivery), tb_shipping_vat: String(deliveryVat) },
      } }],
      ...(embedded
        ? { ui_mode: "embedded_page" as Stripe.Checkout.SessionCreateParams.UiMode, return_url: returnUrl,
          shipping_address_collection: { allowed_countries: [data.country as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry] } }
        : { customer_email: customer.email, success_url: returnUrl,
          cancel_url: `${url.origin}/checkout?stripe_checkout=cancelled&country=${data.country}&kind=${data.kind}` }),
      metadata: { ...metadata, company: customer.company ?? "", trn: customer.trn ?? "", notes: customer.notes ?? "",
        business_type: customer.businessType ?? "", website: customer.website ?? "",
        price_requests: (data.priceRequests ?? []).map(item => `${item.name} ${item.flavor} x ${item.quantity}`).join("; ").slice(0, 500),
        ...(embedded ? {} : { delivery_address: [customer.street, customer.unit, customer.city, customer.emirate].filter(Boolean).join(", ").slice(0, 500) }) },
      payment_intent_data: { metadata },
    };
    const session = await client.createSession(params, { idempotencyKey: requestId });
    if (session.livemode !== live || !isStripeSessionId(session.id, mode) || !sessionUsable(session)) return stripeApiError(502, "STRIPE_SESSION_REJECTED", "Stripe did not return a checkout in the configured payment mode.");
    await dependencies.orders.attachSession(order.id, session.id);
    return checkoutResponse(session);
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (error && typeof error === "object" && "type" in error && error.type === "StripeIdempotencyError") return stripeApiError(409, "CHECKOUT_KEY_REUSED", "This checkout changed. Please retry.");
    if (["ORDER_NOT_PAYABLE", "ODOO_VARIANT_UNRESOLVED", "ORDER_NEEDS_QUOTE"].includes(code)) return stripeApiError(503, "ORDER_NEEDS_QUOTE", "Please request a quote for these items.");
    if (code === "CHECKOUT_KEY_REUSED") return stripeApiError(409, code, "Your order changed. Please retry checkout.");
    return stripeApiError(502, "STRIPE_UNAVAILABLE", "Secure checkout is temporarily unavailable. Your basket has been kept.");
  }
}
