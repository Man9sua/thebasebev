import { consentSnapshot } from "@/lib/consent";
import type { LeadFormType } from "@/lib/lead-forms";
import { pageMarket } from "@/lib/market-preference";
import skuCodeData from "@/data/sku-codes.json";

const SKU_CODES = skuCodeData as Record<string, string>;

// Stable analytics names for Google Ads conversions. Form IDs change with edits,
// so GTM triggers listen to these events instead.
type ContactMethod = "whatsapp" | "phone" | "email";

export type AnalyticsFormType =
  | "contact"
  | "sample"
  | "tasting"
  | "private_label"
  | "rnd"
  | "distributor"
  | "order";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

// ---- What each event carries -------------------------------------------------
// Google Ads cannot build a remarketing list or a conversion value out of events
// whose shape varies by call site, and a missing `items` or `value` is invisible
// until a campaign has been running for a week. So the payloads are declared
// here and the compiler refuses a call that does not match.

export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  item_variant?: string;
  item_category?: string;
  price?: number;
  quantity: number;
};

// Every event may also carry where it happened; it is spread in, not repeated below.
type PageContext = { page_path: string; market: string | null; language: string; page: string };

type Basket = { currency: "AED"; value?: number; items: AnalyticsItem[] };

export type AnalyticsEvents = {
  // Shop and checkout, in the order a buyer meets them.
  add_to_cart: Basket & { source?: string };
  begin_checkout: Basket;
  add_shipping_info: Basket & { value: number; shipping_tier: string };
  add_payment_info: Basket & { value: number; payment_type: string };
  express_checkout_click: { currency: "AED"; value: number; payment_type: string };
  purchase: { transaction_id: string; currency: "AED"; value: number; tax?: number; shipping?: number; order_kind?: string; items?: AnalyticsItem[] };
  // Leads. form_type is what the Ads conversion action counts.
  generate_lead: { form_type: AnalyticsFormType | null; inquiry_type?: string; product?: string; country?: string };
  tasting_booking: { inquiry_type?: string };
  existing_order: Partial<PageContext>;
  careers_apply: Partial<PageContext>;
  // Contact taps.
  contact_click: { method: ContactMethod };
  whatsapp_click: { sku?: string; item_id?: string; link_location?: string };
  phone_click: Partial<PageContext>;
  // Content and tools.
  recipe_view: { recipe_slug: string; recipe_line?: string };
  recipe_filter: { filter_name: string; filter_value: string };
  calculator_pdf: Partial<PageContext>;
  page_error: { page: string };
};

// The Base's own GA4 property. Events carry send_to, so this must name the
// property the container's Google tag configures, or they land nowhere.
const GA4_DESTINATION = process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-89J9ZDN1B1";

export function trackEvent<K extends keyof AnalyticsEvents>(
  event: K,
  parameters: AnalyticsEvents[K] & Partial<PageContext>,
  userData?: { email?: string; phone_number?: string },
) {
  const analytics = window as AnalyticsWindow;
  const layer = (analytics.dataLayer ??= []);
  if (!analytics.gtag) {
    layer.push({ event, ...parameters });
    return;
  }
  // Keep consented enhanced-conversion data separate from GA4 event parameters.
  if (userData) layer.push({ user_data: userData });
  analytics.gtag("event", event, { ...parameters, send_to: GA4_DESTINATION });
  if (userData) layer.push({ user_data: null });
  // gtag reaches GA4 directly, but Tag Manager's Custom Event triggers only see
  // pushes that carry an `event` key. Google Ads conversion tags hang off those.
  layer.push({ event, ...parameters });
}

// Request types of the single /contacts form, mapped to the stable names.
const CONTACT_REQUEST_TYPES: Readonly<Record<string, AnalyticsFormType>> = {
  order: "order",
  samples: "sample",
  "r&d": "rnd",
  "private label": "private_label",
  distribution: "distributor",
  showroom: "tasting",
};

function analyticsFormType(form: HTMLFormElement, type: LeadFormType, product?: string): AnalyticsFormType | null {
  const override = form.dataset.analyticsFormType;
  if (override) return override as AnalyticsFormType;
  switch (type) {
    case "contact":
      return CONTACT_REQUEST_TYPES[product?.trim().toLowerCase() ?? ""] ?? "contact";
    case "sample":
      return "sample";
    case "custom-flavour":
      return "private_label";
    case "partner":
      return /\/rnd(?:\/|$)/.test(window.location.pathname) ? "rnd" : "distributor";
    case "order":
      return "order";
    case "careers":
    case "newsletter":
      return null;
  }
}

type LeadDetails = {
  formType: LeadFormType;
  product?: string;
  country?: string;
  email?: string;
  phone?: string;
};

export function trackLeadSuccess(form: HTMLFormElement, lead: LeadDetails) {
  const context = { page_path: window.location.pathname, ...pageMarket(window.location.pathname) };

  if (lead.formType === "careers") {
    trackEvent("careers_apply", context);
    return;
  }

  // "Existing order" on the contact form is support traffic, not a new lead.
  if (lead.formType === "contact" && lead.product?.toLowerCase() === "existing order") {
    trackEvent("existing_order", context);
    return;
  }

  const userData = consentSnapshot()?.marketing && (lead.email || lead.phone)
    ? { email: lead.email, phone_number: lead.phone }
    : undefined;

  const formType = analyticsFormType(form, lead.formType, lead.product);
  trackEvent("generate_lead", {
    form_type: formType,
    inquiry_type: lead.product,
    product: form.dataset.analyticsProduct,
    country: lead.country,
    ...context,
  }, userData);

  if (formType === "tasting") trackEvent("tasting_booking", { inquiry_type: lead.product, ...context });
}

function contactMethod(link: HTMLAnchorElement): ContactMethod | null {
  const declared = link.dataset.track;
  if (declared === "whatsapp" || declared === "phone" || declared === "email") return declared;
  const href = link.getAttribute("href")?.trim().toLowerCase() ?? "";
  if (/^https?:\/\/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href) || href.startsWith("whatsapp:")) return "whatsapp";
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  return null;
}

export function trackContactClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;
  const method = contactMethod(link);
  if (!method) return;
  const context = { page_path: window.location.pathname, ...pageMarket(window.location.pathname) };
  trackEvent("contact_click", { method, ...context });
  // Components that send their own whatsapp_click mark the link with data-track-self.
  if (link.dataset.trackSelf) return;
  const sku = link.dataset.sku || document.querySelector<HTMLElement>("[data-sku]")?.dataset.sku;
  if (method === "whatsapp") trackEvent("whatsapp_click", { sku, page: document.title, link_location: link.dataset.location, ...context });
  if (method === "phone") trackEvent("phone_click", { page: document.title, ...context });
}

// One shape for add_to_cart, because five call sites each had their own and
// Google Ads cannot build a remarketing list or a value out of mixed payloads.
// item_id is the code the Merchant Center feed publishes as g:id, so an item in
// analytics and the same item in Shopping are one product to Google.
export function trackAddToCart({ line, flavour, name, quantity = 1, unitAmount, source }: {
  line: string;
  flavour: string;
  name: string;
  quantity?: number;
  unitAmount?: number | null;
  source?: string;
}) {
  const item: AnalyticsItem = {
    item_id: SKU_CODES[`${line}|${flavour}`] ?? `${line}|${flavour}`,
    item_name: name,
    item_variant: flavour,
    item_category: line,
    quantity,
  };
  if (typeof unitAmount === "number") item.price = unitAmount / 100;
  trackEvent("add_to_cart", {
    currency: "AED",
    ...(typeof unitAmount === "number" ? { value: (unitAmount * quantity) / 100 } : {}),
    items: [item],
    ...(source ? { source } : {}),
  });
}
